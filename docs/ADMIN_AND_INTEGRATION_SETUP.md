# Admin and external integration setup

These are manual owner configuration steps. No existing environment file or hosted secret was changed by implementation. No new service is mandatory for admin access: it reuses Clerk, Express and MongoDB.

## Administrator access

1. Choose a separate, authorized administrator account in the **same Clerk instance** used by the API. Use a development/test identity for staging. Enable suitable MFA in Clerk for actual privileged accounts.
2. As the platform owner, open that user in Clerk Dashboard and edit **Private metadata**, preserving all other fields:

```json
{ "role": "admin" }
```

3. Sign in through the existing candidate Clerk login, then open `/admin` or the Admin navigation link. The link is visible to signed-in users; visibility does not grant authority. Ordinary candidates receive HTTP403; anonymous and recruiter-only sessions receive401. Every admin request reads the verified user's private metadata from Clerk Backend API. Revoking/removing this private role takes effect on the next request; Clerk outages fail closed with503.
4. Only the owner/trusted backend may grant roles. There is deliberately no public self-registration, candidate profile field, recruiter token claim, browser metadata, email suffix or automatic first-user rule that grants admin.

[Clerk metadata reference](https://clerk.com/docs/reference/backend/user/update-user-metadata) explains server-only private metadata and merging/removing keys. This app does not rely on the public metadata RBAC example or session-role caching.

## Moderation and data boundaries

- `/api/admin/statistics`: actual platform counts, no user directory or applicant/resume export.
- `/api/admin/jobs`: 20 records per page; optional Approved/Blocked filter; no recruiter passwords/email or private applicant details.
- `PUT /api/admin/jobs/:id/moderation`: Approved or Blocked plus a required reason. Stores the latest reason, moderator ID and timestamp atomically on the job. It does not delete the listing or change recruiter visibility. Legacy jobs without moderation fields remain approved by default/query behavior.
- `POST /api/jobs/:id/report`: authenticated candidates can report visible, unblocked jobs with a reason, bounded to1000 characters and10 requests/minute per candidate/process. Do not put private resume/identity information in reasons.
- `/api/admin/reports`: paginated report review; reporter IDs and reviewer IDs are excluded from returned documents. A resolution and Resolved/Dismissed status are required. Review does not automatically approve/block the related job; make the job decision explicitly.
- Admin blocks affect browsing, direct details, recommendations, comparison, bookmark reads/writes and new applications. Recruiter edits/visibility cannot override the independent moderation field. Historical applications remain available to their owners; no records are deleted.
- Recruiters see a moderation-block notice and analytics counts reflect blocks. Resume access and application status/interview authorization retain their existing ownership checks.
- Integrated scope includes job/report moderation, paginated candidate/recruiter access review, confirmed suspension/restoration and platform application totals. Account restrictions take effect on subsequent protected requests, including existing JWTs. Records are preserved; listing moderation remains separate. Administrator self-moderation and moderation of other Clerk administrators are denied. Recent job/account decisions retain actor, reason and time atomically, bounded to the latest 50 entries. This is not an immutable compliance ledger. User deletion, impersonation, arbitrary role assignment and destructive bulk actions are not implemented.

## Database index review

The runtime keeps `autoIndex:false` and `autoCreate:false`; deployment does not install indexes. Run the following **read-only** commands against an explicitly authorized staging connection, from `server`:

```bash
node scripts/application-index.js
node scripts/report-index.js
```

Applications require unique `(userId,jobId)` and reports unique `(jobId,reporterId)` indexes for concurrent duplicate prevention. The report handler uses idempotent upserts; concurrency guarantees require the index. After reviewing duplicate counts, backups, target database and index impact, the owner may separately approve/install using the existing scripts' `--apply` flag. No duplicate is automatically deleted. No persistent index installation was performed by this release. New `jobreports` records contain report reason, job/reporter association, review status/resolution and timestamps. Existing collections require no destructive migration.

## Google OAuth — manual configuration

Use the same Clerk instance as the preview API. In Clerk Dashboard, add/enable Google under SSO/social connections for signup/signin. Development instances may use Clerk's development flow. For production, configure your own Google OAuth web client in Google Cloud: consent configuration, authorized test users while in testing, authorized origins and the **exact Authorized Redirect URI shown by Clerk**. Put the Google client ID/secret in Clerk's connection configuration, never in the React bundle. Check the appropriate publishing/verification status before public use. No new Google secret variable is consumed by this repository.

Validate with an authorized Google test identity in the actual preview, then verify its authenticated API access. A password/test-code Clerk login does not prove Google OAuth. [Official Google connection setup](https://clerk.com/docs/guides/configure/auth-strategies/social-connections/google).

## Email delivery — manual configuration

The existing transport uses Resend's HTTPS API, not SMTP. Manually configure server-side `RESEND_API_KEY` and `EMAIL_FROM` for the intended **staging** environment only, with an authorized recipient strategy. Verify a domain you control and Resend's requested DNS records; choose a sender on that verified domain. Do not configure secrets under `VITE_*`. No paid subscription is added or assumed. [Resend verified domains](https://resend.com/docs/dashboard/domains/introduction).

Use explicitly approved test-recipient candidate accounts to execute three workflows: application submitted, application accepted/rejected, interview scheduled/updated. Confirm provider delivery/event records and recipient inboxes; `notification:sent` alone is not inbox-delivery evidence. Missing configuration produces `not_configured`, failures `failed`; application persistence does not depend on email success. Never enable/send to real candidate addresses for QA without approval. Current transport is best-effort; it has no durable queue/retry/idempotency ledger.

## Clerk webhook delivery — manual configuration

1. In the matching Clerk instance, register the approved **staging backend** HTTPS endpoint ending in **`/webhooks`** (not `/api/webhooks`). Subscribe to `user.created`, `user.updated`, `user.deleted`.
2. Manually set that endpoint's signing secret in the backend preview environment using this project's exact existing name **`CLERK_WEBHOOK_SECRET`**. Do not rename it to the different name used in some Clerk examples. Keep `CLERK_SECRET_KEY`/publishable-key instances aligned.
3. Ensure the endpoint is reachable by Clerk/Svix. A Vercel-auth-protected preview may block webhook ingress; arrange an approved staging ingress policy. Do not disable protection globally or publish bypass secrets in links.
4. Use only staging users/database to verify create/update/delete events and delivery logs, plus rejection of forged signatures. Raw body verification is already wired before JSON parsing. Do not send deletion events for actual users or point QA webhooks at production MongoDB.

[Official webhook syncing guide](https://clerk.com/docs/guides/development/webhooks/syncing). Local signature tests do not prove public delivery. Current handler syncs identity fields, not admin role; authorization still consults Clerk private metadata independently.

## Hosted preview prerequisites

The frontend must be built with the matching HTTPS backend preview origin using `VITE_BACKEND_URL`, plus the matching `VITE_CLERK_PUBLISHABLE_KEY`. Use build-only preview overrides or manually scoped Vercel values; never edit local environment files. The backend preview needs an authorized staging MongoDB connection and server-side JWT/Clerk/Cloudinary configuration. Confirm exact frontend origins in `ALLOWED_ORIGINS`, worker packaging and private PDF retrieval. Existing production database writes are prohibited. Do not promote a preview until hosted compatibility, authorized isolated E2E and remaining integration gates pass.

## Repeatable admin browser test

The checked-in real-service configuration is `server/playwright.admin.config.js`. From `server`, start a fresh isolated demo using `npm run demo -- --audit`, then run `npm run test:e2e:admin`. It uses the demo manifest, actual Clerk development credentials, actual API authorization and temporary local MongoDB; no admin authentication mock is used. It temporarily changes only the run-specific test user's private role, then restores its original value in `finally`. Desktop and mobile run serially. The fixture manifest stays ignored; traces/video are disabled. Existing active audit runs must match their manifest; do not reuse an unrelated or stale manifest.

`JOB_PORTAL_AUDIT_API` and `JOB_PORTAL_AUDIT_UI` are optional test-process-only overrides for separate local runs; non-loopback/HTTPS production mutation origins are rejected. These are test harness settings, not application environment requirements. No `.env` edit is required.

## Server build for Vercel

Run `npm ci` in `server`; its `prepare` lifecycle builds `dist/sanitize-html.cjs`. `npm run build` repeats that build, and `vercel-build` runs it during Vercel packaging. If installing with lifecycle scripts disabled, explicitly run `npm run build` before starting the backend or its tests. The generated artifact remains ignored and is recreated from the lockfile. It bundles the maintained `sanitize-html` and its ESM parser without downgrading their security fixes; no environment file is read or changed by this build step. `server/vercel.json` already includes `dist/**` in the function package. A startup test disables CommonJS-to-ESM require to reproduce the hosted loader boundary.
