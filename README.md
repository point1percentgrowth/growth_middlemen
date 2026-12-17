# Growth Middlemen

## Database

This project uses PostgreSQL directly through the `pg` package.

Apply the SQL files in order to the database specified by `DATABASE_URL`:

```bash
psql "$DATABASE_URL" -f database/001_core.sql
psql "$DATABASE_URL" -f database/002_domain_tables.sql
psql "$DATABASE_URL" -f database/003_platform_features.sql
psql "$DATABASE_URL" -f database/004_postgresql_auth_equivalent.sql
```

Set `DATABASE_URL` and a random `SESSION_SECRET` of at least 32 characters in
the application environment before starting Next.js.
