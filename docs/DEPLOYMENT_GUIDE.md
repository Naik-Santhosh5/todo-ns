# Todo NS deployment guide

## Recommended hosting

- **Web app:** Vercel, connected to a private GitHub repository.
- **Database and authentication:** a separate hosted Supabase project for production. Keep the existing local Docker Supabase project for development.
- **Runtime:** Node.js 22, matching the verified local setup.

This guide prepares the deployment. No hosted project or public deployment has been created yet.

## Required environment variables

Set these in Vercel for Preview and Production. Use the matching Supabase project in each environment.

| Variable | Value source | Exposure |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project API URL | Public app configuration |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable/anon key | Public app configuration; database access remains protected by RLS |

Do not add a Supabase service-role/secret key. The application does not require one. Never commit `.env.local` or production credentials; `.env*` is ignored by Git and `.env.example` contains blank placeholders.

## Supabase production setup

1. Create a new Supabase project dedicated to production. Do not point production at the local Docker database or reuse development data.
2. Configure the project's Auth **Site URL** to the final production origin.
3. Add the production origin and these exact callback URLs to the Auth redirect allow-list:
   - `<production-origin>/auth/callback`
   - `<production-origin>/auth/recovery-callback`
4. Configure email verification and password recovery URLs/templates so links resolve to those callbacks. Configure a verified sender/SMTP provider before inviting real users.
5. Set Vercel Production variables to this project's URL and publishable key. Configure Preview variables separately to a non-production Supabase project.
6. Before applying migrations, verify the Supabase CLI is linked to the intended production project. Review all files in `todo-ns/supabase/migrations/` and back up any existing data. Then apply pending migrations with `supabase db push`.
7. Run database lint and verify RLS in the hosted project before enabling public traffic.

## Staging CLI link

For the staging project, run `scripts/link-staging.ps1` from the app root. It prompts for a scoped access token with hidden input, uses it only for the `supabase link` command, and clears it when finished. The script is pinned to the staging project reference and does not apply migrations. Never put the token in chat, source files, or `.env.local`.

To apply reviewed migrations after linking, the scoped token must also grant **Database — Read and write** for the staging project. Retain **Project settings**, **API keys**, and **API key secrets — Read only** so linking continues to work. Supabase CLI uses the database-write permission to initialize its temporary login role. Run `scripts/push-staging-migrations.ps1`; it prompts for the token again, pins the command to the staging project reference, and leaves Supabase's migration confirmation prompt enabled. Verify the target and migration list before entering `y`.

## Vercel setup

1. Done: the private `Naik-Santhosh5/todo-ns` repository contains the app, migrations, and product documents on `main`. `.env.local`, `node_modules`, `.next`, and Supabase transient state are excluded.
2. Import that repository into Vercel. Framework detection should select Next.js. Use `npm install`/`npm run build` and Node.js 22.
3. Add the Preview and Production variables above, then deploy a Preview first.
4. Verify sign-up, email verification, login, password recovery, task lifecycle, owner isolation, and sign-out against the non-production Supabase project.
5. Promote to Production only after the production Supabase project, redirect allow-list, email sender, migrations, and backup/recovery settings have been reviewed.

## Smoke checklist after preview deployment

- `/`, `/signup`, `/login`, and `/forgot-password` load.
- Anonymous `/app` redirects to `/login`.
- Verification and recovery email links return to the matching deployment origin.
- Create, edit, complete, search, trash, restore, and permanently delete a task.
- Confirm two test accounts cannot read or alter each other's records.
- Check desktop/mobile layout, keyboard focus, reduced motion, and browser console/errors.
- Confirm the Vercel deployment uses the intended Supabase project and no secret key is exposed.

## Current readiness

- Local production build, lint, unit tests, and local Supabase schema lint pass.
- Source is backed up locally and in the private GitHub repository `Naik-Santhosh5/todo-ns` (branch `main`, initial commit `f301cec`). No Vercel or hosted Supabase project is configured yet.
- No preview or production deployment has been created. Creating a hosted database or public URL requires the user's account access and final confirmation of the target accounts/domain.
- Remaining Phase 9 checks should be performed against Preview before production: real recovery email, full keyboard/mobile/accessibility review, failure scenarios, and performance measurements.
- Local source and database recovery steps are documented in `BACKUP_AND_RECOVERY.md`. The local source snapshot and private GitHub repository provide source recovery; configure and test hosted database backups before inviting real users.
