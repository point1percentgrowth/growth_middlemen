# Supabase to PostgreSQL

The app schema is in `001_core.sql` and `002_domain_tables.sql`. Apply both to an empty destination PostgreSQL database before copying data. Supabase Storage objects are not included; resume files and images need to stay available at their existing URLs or be copied separately to the configured storage provider.

Set these variables in the local `.env` file:

- `SUPABASE_DATABASE_URL`: Supabase direct PostgreSQL connection string (source).
- `DATABASE_URL`: destination PostgreSQL connection string.

Then run `npm run migrate:supabase`. The script copies public application tables in foreign-key order and skips rows that already exist in the destination. Supabase Auth bcrypt hashes are retained for password login; OAuth-only accounts without a password hash will need password recovery before they can use password login.

Do not point both variables at the same database. Keep `.env` out of source control. After copying, verify row counts and application behavior before changing production traffic.
