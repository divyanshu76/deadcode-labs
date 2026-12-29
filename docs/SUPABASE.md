# Keeping the database available

## What Supabase does on the Free plan

A free project with little database activity over seven days can be paused. The
owner gets an email about a week before, and another when it happens. Supabase's
guidance is that a few real user requests a day are typically enough activity.
Only a paid plan rules pausing out.
[Official policy](https://supabase.com/docs/guides/platform/free-project-pausing)

## What the website does

`/api/health/database` reads one row of `project_inquiries` once a day (04:00
UTC, set in `vercel.json`). If the read fails twice in a row, it emails
`INQUIRY_NOTIFICATION_EMAIL`. It needs `CRON_SECRET` in Vercel (any long random
text) and stays closed without it.

This tells you when the database is unreachable. It is **not** a guarantee
against pausing: one read a day may count as too little activity, and the
decision is Supabase's. The Workroom doesn't guarantee it either.

Check these yourself, because the website can't:

- The project owner's email address is current and Supabase mail isn't in spam.
- Supabase → Organization → Billing shows the plan you expect.

## If the project is paused

1. Open the [Supabase dashboard](https://supabase.com/dashboard) and choose the project.
2. Select **Resume project** and wait a few minutes. Data is kept, and a project
   can be resumed for one year after it was paused.
3. Send a test brief, or call the check:

```powershell
Invoke-RestMethod https://deadcode.space/api/health/database -Headers @{ Authorization = "Bearer $env:CRON_SECRET" }
```

While it's paused, the brief form shows an error and nothing is saved. The
Workroom keeps answering from its built-in copy.

## Backups

The Free plan has no downloadable backups. Before any schema change, and once a
month, export `project_inquiries` from Table Editor → Export → CSV. It contains
clients' personal details, so keep the file private and out of this repository.

## If pausing becomes a problem

- Move this project to a paid plan (no pausing, daily backups).
- Host the same Postgres schema with another provider. The files in
  `supabase/migrations` recreate it.
