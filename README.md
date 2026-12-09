# Todo NS

Todo NS is a personal task manager built with JavaScript, Next.js App Router, Tailwind CSS, and Supabase.

## Local setup

1. Use Node.js 22. In Windows PowerShell, use `npm.cmd` for npm commands.
2. Install dependencies with `npm.cmd install`.
3. Configure `.env.local` with the Supabase project URL and publishable key; never put secret keys in a `NEXT_PUBLIC_` variable or commit them.
4. Run `npm.cmd run dev` and open `http://localhost:3000`.

## Current phase

Phases 1–8 implement the product foundation and feature set. Phase 9 review fixed a password-recovery guard mismatch, added redirect-safety tests, and bounded task-board queries. Phase 10 deployment preparation is underway; see the deployment guide and backup/recovery runbook before connecting hosted services.

The Next.js build uses a single worker and the Tailwind worker-thread runtime to avoid local Windows worker-process restrictions. Revisit this build tuning if the deployment environment supports normal parallel workers.

## Backup and recovery

- From PowerShell in the project folder, create a timestamped source snapshot:

  ```powershell
  .\scripts\backup-source.ps1
  ```

  It writes to the sibling `todo-ns-backups` folder and excludes `.env.local`, dependencies, build output, and local database contents.
- Keep an offsite copy of the source in a private GitHub repository after it is created.
- Database migrations rebuild the schema; they do not restore user accounts or task records. Production database backups must be configured and restore-tested separately.
- Follow [BACKUP_AND_RECOVERY.md](./BACKUP_AND_RECOVERY.md) before resetting a database or recovering a deployment.

## Project structure

- `src/app/` — App Router pages and shared route states
- `src/components/` — shared UI components
- `src/lib/` — shared client/server utilities
- `supabase/migrations/` — database migrations added in Phase 2
- `docs/` — product specifications, phase plan, deployment guide, and handoff

## Supabase local development

The Supabase CLI is installed as a project dependency. Run `npm.cmd run db:start` to start the local stack, `npm.cmd run db:status` to view local URLs and keys, `npm.cmd run db:reset` to apply migrations from scratch, and `npm.cmd run db:stop` to stop the stack. Docker Desktop must be running. Local Auth email requires confirmation; messages are captured at `http://127.0.0.1:54324` rather than sent externally. The initial migration is applied and the local stack is running. The app's ignored `.env.local` uses the local URL and publishable key. Local development keys must never be reused in production.
