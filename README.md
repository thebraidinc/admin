# The Braid — System Admin

Separate app from the client/staff intake app. This one is **super_admin only**
and has real database/account control: creating and deactivating staff and
applicant logins, resetting passwords, and reading the full audit log.

It connects to the **same Supabase project** as the intake app
(`hirzianjesbvtzzxgfmg`), but uses the **service role key** to bypass RLS for
legitimate admin operations — so this key must never be exposed to the
browser and this app must never be given to anyone below `super_admin`.

## 1. Environment variables

```bash
cp .env.local.example .env.local
```

Fill in:
- `NEXT_PUBLIC_SUPABASE_URL` — already set to the Braid project
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — same one used in the intake app
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase dashboard → Project Settings → API
  → `service_role` key (**not** the anon key — this one is secret)

Add the same three to Vercel's Environment Variables when you deploy this
as its own project. Do **not** add `SUPABASE_SERVICE_ROLE_KEY` to the
intake app's Vercel project — it doesn't need it and shouldn't have it.

## 2. Run locally

```bash
npm install
npm run dev
```

Runs on port 3001 by default (so it can run alongside the intake app locally
without a port conflict). Visit `http://localhost:3001`.

## 3. Deploy

- Push this to its own GitHub repo (e.g. `thebraidinc/admin`)
- Import as a **separate Vercel project** from the intake app
- Point `admin.thebraidinc.org` at this Vercel project (Project Settings →
  Domains), the same way `app.thebraidinc.org` points at the intake app

## Who can log in

Only accounts with a `staff` row where `role = 'super_admin'`. Anyone else
gets signed back out immediately with an error, even if their credentials
are correct — this checks the role on every login, not just on account
creation, so demoting someone here takes effect the next time they try to
sign in.

## What's here

- **Overview** — application counts by status/category, staff/applicant
  account counts
- **Staff Accounts** — create staff logins (generates a temp password shown
  once — hand it off securely), change roles, reset passwords, deactivate
  (revokes access and bans the login, doesn't delete the account or its
  audit trail)
- **Applicant Accounts** — search, view someone's applications, send a
  password reset, or permanently delete the account (typed confirmation
  required — this cascades and deletes their applications too, unlike
  staff deactivation)
- **Audit Log** — last 200 actions system-wide: every staff view of an
  application, every role change, every account created/deleted

## Not built yet

- CSV export for grant reporting
- Editing the intake questions themselves (still hardcoded in
  `lib/questions.ts` in the intake app)
- Pagination on the audit log / applicant list past the first 100–200
  rows
