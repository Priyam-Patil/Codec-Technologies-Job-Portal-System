# Admin release and preview verification — 4 December 2026

This report tracks the authorized release branch `codex/insiderjobs-admin-preview-20261204` for `Priyam-Patil/Codec-Technologies-Job-Portal-System`. Production promotion is not authorized. It supersedes the earlier report's statement that admin moderation is missing; historical results remain preserved.

## Implemented changes

- Added the Clerk-protected `/admin` dashboard, actual platform counts, paginated job moderation and report review.
- Admin authorization requires a fresh server-side lookup of the verified Clerk user's `privateMetadata.role === 'admin'`. No existing user is granted privileges. Public/unsafe metadata, recruiter JWTs, profile payloads and client UI cannot grant access. Role-service failures deny access.
- Added authenticated candidate reporting, report resolution and reason/timestamp/actor storage. Reporter/reviewer identities are not returned to the dashboard. No user directory, resume export, user deletion, impersonation or privilege-assignment UI is added.
- Added independent job moderation fields. Blocking excludes a job from public listings/details, recommendations/comparison, bookmark reads/writes and new applications. Recruiter edits cannot remove the block. Recruiter analytics and management notices reflect moderation. Historical applications remain available to authorized owners.
- Retained and tested the earlier jobs loader, Retry/loading/stale-request protection, response-envelope validation and HTTPS loopback guard. Added explicit HTML/non-JSON/API-version diagnostics without increasing the timeout or adding a hardcoded fallback backend.
- Added isolated integration tests, actual Clerk admin browser tests, guarded local E2E origin overrides, read-only API compatibility and report-index review commands.
- Preserved the latest remote README presentation and both Git histories; preserved the previous local technical README as [PROJECT_GUIDE.md](PROJECT_GUIDE.md). Added current status and [exact manual integration/admin setup](ADMIN_AND_INTEGRATION_SETUP.md).

## Executed verification so far

| Check | Outcome | Scope |
|---|---|---|
| Frontend unit tests |6 PASS | Real local HTTP response/error regressions; no live OAuth claim |
| Frontend lint/build |PASS | Production bundle916 modules |
| Backend unit tests |15 PASS | Includes network/database diagnostics, PDF/matching, validation |
| Backend isolated integration |24 PASS | Real temporary MongoDB; Clerk/Cloudinary/email seams explicitly mocked |
| New admin real-browser scenarios |2 PASS | Desktop/mobile, real Clerk test identity, actual API and isolated MongoDB |
| Admin initial browser attempts |Defects found and corrected | Tab-switch stale-data crash; decision selector accessible-name ambiguity; successful full rerun retained |
| Current local release compatibility |11/11 PASS | Read-only GET checks against5103 |
| Fresh candidate/recruiter regression |45/45 PASS,0 failed/skipped/flaky |Desktop/tablet/mobile;10.4 minutes, actual Clerk/Cloudinary/local API/MongoDB |
| Current/previous production |Still not complete | Previous browser capture proved compiled Render origin; public expected jobs API returns35; old hosted API fails10/11 current contracts |
| Google OAuth/email/public Clerk webhooks |BLOCKED | Explicit manual configuration/test prerequisites; not fabricated |

Admin real-browser flow: candidate reports a fresh fixture, ordinary user receives403, administrator signs in, blocks listing, verifies direct404 and stored decision, refreshes, resolves report, restores listing, verifies200 and loses admin access after role removal. Test accounts belong only to the local audit's Clerk development run. Original role metadata is restored in `finally`. No production role is granted. Uncaught JavaScript errors must be empty for a pass.

The first fresh regression harness start failed module resolution before readiness; the runner was stopped and repaired. That startup attempt is not application pass evidence. A terminal-network-restricted local compatibility invocation could not reach the service; the permitted network invocation then executed all11 checks successfully. These setup failures are retained rather than reported as successful execution.

## Internship requirement mapping

The user states admin moderation is mandatory; it is treated as required in this release. No separate official assessment rubric or organizational acceptance is available.

| Requirement | Current evidence | Remaining gate |
|---|---|---|
| Candidate/recruiter MERN workflows | Existing code and dated real-browser/integration evidence | 45-case fresh regression PASS; actual hosted authenticated staging run pending |
| Resume analysis/matching | Actual PDF.js extraction, recognized-skill overlap; explainable, no trained-model claim | Hosted private upload/download and recommendations on staging |
| Profiles/bookmarks/applications | MongoDB persistence/ownership tests | Hosted staging persistence |
| Interviews/analytics | Existing real browser/API/database comparisons | Hosted staging verification |
| Secure admin dashboard/moderation | Implemented;6 new isolated API integration tests and2 real Clerk browser scenarios PASS | Hosted admin deny/allow/revoke verification on isolated staging |
| Security/preservation | No environment edits, no automatic privileges/index changes, no production writes | Staged39-file scan PASS; deployed security verification pending |
| GitHub publication | Exact approved target checked | Safe branch publication and remote SHA verification |
| Vercel deployment | Existing projects confirmed, preview scope only | Matching previews and compatibility/browser verification; separate production approval |
| OAuth/email/webhook delivery | Code and configuration guide | Authorized external service setup and actual delivery tests |

## Database and secret boundaries

No existing production records are written/deleted by this release work. Normal local MongoDB records are preserved. Fresh isolated audit databases/run-specific Clerk development identities and Cloudinary namespaces are used for mutations; old audit manifests are archived, not destroyed. Environment fingerprints are checked against the December4 baseline. The read-only release export scan found no known secret values/signatures or protected paths among253 candidate files at that point; later files are rescanned before staging/push. Relevant Git history signature/path scan found no protected files or credential signatures. These are bounded checks, not a guarantee against every possible secret format.

Deployment uses a clean source-only export, not the live workspace with local MongoDB files. A workspace dry-run encountered a locked runtime artifact; no upload/deployment occurred during that dry run. The clean export dry-run succeeded. No real environment file is copied into the export.

Application/report uniqueness indexes require separate persistent-database review. Runtime auto-index/create remains disabled. The new `report-index.js` defaults to counts/index inspection, with an explicit owner-only `--apply` path; no persistent migration was run. See setup instructions. There is no automatic duplicate deletion.

## External/manual gates

- The user approved team-wide Vercel CLI access after automatic approval review rejected its broader initial scope. Actual deployments remain restricted to the two existing InsiderJobs projects; no new project is created. CLI access may be revoked afterward in Vercel settings.
- The user will configure a branch-specific Preview `MONGODB_URI` for a dedicated staging database. This is **pending confirmation**, not completed configuration. No connection string is requested in chat. Until ready, hosted checks are read-only. Existing hosted preview secrets are not revealed, pulled to environment files, or changed by this work.
- Frontend preview needs a deployment-specific build-only `VITE_BACKEND_URL` pointing at the matching backend preview. This does not edit local files or existing project variable values. `VITE_CLERK_PUBLISHABLE_KEY` must match the backend Clerk instance.
- Google OAuth custom client/redirect/consent configuration; verified Resend sender and approved test recipients; public Clerk `/webhooks` ingress and exact existing `CLERK_WEBHOOK_SECRET` are specified in [the manual setup guide](ADMIN_AND_INTEGRATION_SETUP.md). Five external delivery/OAuth checks remain blocked until executed.
- Admin role assignment to an actual platform owner is a deliberate manual Clerk private-metadata operation, never automatic. Production index installation, role grants and promotion require their own scope review.

## Commands

```powershell
# From client
npm test
npm run lint
npm run build
# From server
npm test
npm run test:integration
npm run check
node scripts/verify-api-compatibility.js <approved-backend-origin>
node scripts/report-index.js
# Existing local app launcher, if stopped
npm run dev:local:all
```

The private run configs, fixture manifests, screenshots and raw results stay ignored under `.qa`. Checked-in test sources remain available under `server/e2e` and `server/tests/integration`; no mocked test is counted as a real browser pass. Final hosted URLs, commits, regression outcomes and release gates will be recorded below once executed. No production success is claimed by this interim report.

## Release-local verification update

The fresh45-case browser run completed successfully with zero failed, skipped or flaky cases. Final backend unit command passed15 tests (including guarded-router endpoint discovery); syntax check passed64 JavaScript files before the added saved admin config. Explicit inventory:34 routes,30 business API routes. The saved `npm run test:e2e:admin` configuration also passed2/2 scenarios on the same fresh release services (desktop/mobile,1.8 minutes,0 failures/skips/flaky). Total final release-local real-browser scenario executions:47, with no mocks counted. Historical screenshots were restored byte-for-byte after copying fresh captures to ignored `.qa/release-screenshots`.

Git local implementation commit: `5da2b63`; merge commit: `c97154f97ce863cf12962caf1917baad0a5c94cc`, with the published `9dc5a79` preserved as an ancestor. No force-push or origin change occurred. Current source/config/export checks do not establish hosted readiness.
