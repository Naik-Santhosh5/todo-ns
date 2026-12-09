# Todo NS backup and recovery

Keep the application's source backup and its user data backup separate. They solve different problems.

## Source backup

- `scripts/backup-source.ps1` creates a timestamped ZIP in `../todo-ns-backups/`.
- The ZIP contains the application source, migrations, configuration, lockfile, tests, and product/deployment documents.
- It intentionally excludes `.env.local`, `node_modules`, `.next`, Docker volumes, and database contents.
- This local ZIP protects against accidental changes on this computer. The source is also backed up offsite in the private GitHub repository `Naik-Santhosh5/todo-ns`, branch `main`. Push each reviewed change to keep the offsite copy current.

Create a fresh local source snapshot from PowerShell:

```powershell
cd "C:\path\to\todo-ns"
.\scripts\backup-source.ps1
```

## Recreate the local app from source

1. Restore or clone the source into a new `todo-ns` folder.
2. Install Node.js 22 and Docker Desktop; start Docker Desktop.
3. From the app folder, run `npm.cmd ci`.
4. Run `npm.cmd run db:start` to create/start the local Supabase stack and apply committed migrations.
5. Run `npm.cmd run db:status` and put the local API URL and publishable key into a new, ignored `.env.local` using the names from `.env.example`.
6. Run `npm.cmd run dev` and open `http://localhost:3000`.
7. Create a local test account again. Local user accounts and task records are not contained in the source ZIP.

`npm.cmd run db:reset` is for rebuilding a local database from migrations. It deletes local database contents before rebuilding, so do not run it if you need local records that have not been separately backed up. Supabase confirms that local reset recreates the database and discards other local data changes: [CLI reset reference](https://supabase.com/docs/reference/cli/supabase-db-reset).

## Hosted user-data backup

- Apply schema changes through reviewed files in `supabase/migrations/`, not manual production-only edits.
- Keep production in a separate hosted Supabase project from local development and preview/staging.
- Configure Supabase's available database backup/PITR plan for production and regularly test restoration into a separate project.
- Keep an offsite, access-controlled export where the selected Supabase plan requires manual backups. Supabase database backups do not include Storage objects; those need their own backup plan if Storage is added later. See [Supabase database backups](https://supabase.com/docs/guides/platform/backups).
- Never commit production credentials or user exports to GitHub or put them in the source ZIP.

The source ZIP and local migrations can recreate the code and schema, but they do not restore hosted user accounts, passwords, or task data. For a real outage, recover hosted data from Supabase backups into the intended hosted project, then redeploy the source from GitHub/Vercel. Running locally is useful for development and emergency inspection; it does not automatically become a public production failover.

## Restore practice

Before real users rely on the app, perform one recovery drill: clone/extract the source backup to a clean folder, install dependencies, start Supabase, recreate the local environment file, and confirm the app builds. Separately, restore a hosted database backup into a non-production project and verify representative accounts/data before considering the backup procedure complete.
