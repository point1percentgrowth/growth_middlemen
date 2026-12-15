const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

function loadEnvFile() {
  const file = path.join(process.cwd(), '.env');
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
    }
  }
}

const tables = [
  'users',
  'companies',
  'recruiter_profiles',
  'job_seeker_profiles',
  'candidate_skills',
  'jobs',
  'applications',
  'saved_jobs',
  'notifications',
  'interviews',
  'reports',
];

function quoteIdentifier(value) {
  return `"${value.replace(/"/g, '""')}"`;
}

async function columns(pool, table) {
  const result = await pool.query(
    `SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name=$1 ORDER BY ordinal_position`,
    [table]
  );
  return result.rows.map((row) => row.column_name);
}

async function main() {
  loadEnvFile();
  const sourceUrl = process.env.SUPABASE_DATABASE_URL;
  const targetUrl = process.env.DATABASE_URL;
  if (!sourceUrl || !targetUrl) {
    throw new Error('Set SUPABASE_DATABASE_URL and DATABASE_URL before running this script.');
  }
  if (sourceUrl === targetUrl) throw new Error('Source and destination URLs must be different.');

  const source = new Pool({ connectionString: sourceUrl, max: 2 });
  const target = new Pool({ connectionString: targetUrl, max: 2 });
  try {
    await target.query('SELECT 1');
    const targetUsers = await target.query("SELECT to_regclass('public.users') AS table_name");
    if (!targetUsers.rows[0].table_name) {
      throw new Error('Destination schema is missing. Apply database/001_core.sql and database/002_domain_tables.sql first.');
    }

    const sourceHasAuth = (await source.query("SELECT to_regclass('auth.users') AS table_name")).rows[0].table_name;
    let copied = 0;
    for (const table of tables) {
      const sourceColumns = await columns(source, table);
      const targetColumns = await columns(target, table);
      if (!sourceColumns.length || !targetColumns.length) {
        if (table === 'users' || table === 'companies' || table === 'jobs') {
          throw new Error(`Required table ${table} is missing from the source or destination.`);
        }
        console.log(`Skipped ${table}: table is absent on one side.`);
        continue;
      }

      let rows;
      if (table === 'users') {
        const select = sourceHasAuth
          ? `SELECT p.*, a.encrypted_password AS _encrypted_password FROM public.users p LEFT JOIN auth.users a ON a.id=p.id ORDER BY p.created_at`
          : `SELECT p.*, NULL::text AS _encrypted_password FROM public.users p ORDER BY p.created_at`;
        rows = (await source.query(select)).rows.map((row) => {
          const converted = { ...row };
          converted.password_hash = row.password_hash || (row._encrypted_password ? `bcrypt:${row._encrypted_password}` : '!RESET_REQUIRED!');
          delete converted._encrypted_password;
          return converted;
        });
      } else {
        rows = (await source.query(`SELECT * FROM public.${quoteIdentifier(table)}`)).rows;
      }

      const names = [...new Set([...sourceColumns, ...(table === 'users' ? ['password_hash'] : [])])]
        .filter((name) => targetColumns.includes(name));
      if (!names.length) continue;
      await target.query('BEGIN');
      try {
        const insertSql = `INSERT INTO public.${quoteIdentifier(table)} (${names.map(quoteIdentifier).join(',')}) VALUES (${names.map((_, i) => `$${i + 1}`).join(',')}) ON CONFLICT DO NOTHING`;
        let inserted = 0;
        for (const row of rows) {
          const result = await target.query(insertSql, names.map((name) => row[name] ?? null));
          inserted += result.rowCount;
        }
        await target.query('COMMIT');
        copied += inserted;
        console.log(`${table}: copied ${inserted} row(s).`);
      } catch (error) {
        await target.query('ROLLBACK');
        throw new Error(`Copy failed for ${table}: ${error.message}`);
      }
    }
    console.log(`Migration finished. ${copied} new row(s) copied; existing destination rows were left intact.`);
  } finally {
    await Promise.all([source.end(), target.end()]);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
