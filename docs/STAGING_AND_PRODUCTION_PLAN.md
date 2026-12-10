# Staging verification and production plan — 5 December 2026

Status: **production release blocked pending verified staging isolation and hosted authenticated tests**. This is an operational plan, not permission to deploy production or change production data. No local environment file needs editing. The existing two Vercel projects and repository are retained.

## Mandatory requirements and evidence

This maps the six requirements supplied by the owner; an official internship rubric was not provided. It is not a claim of CodeC certification. Counts refer to the retained execution evidence in [PREVIEW_VERIFICATION_2026-12-05.md](PREVIEW_VERIFICATION_2026-12-05.md), not reruns today.

| Requirement | Implementation and local evidence | Hosted evidence / outstanding gate |
|---|---|---|
| Job listings and applications | React listings and protected Express/Mongoose application lifecycle; isolated local real-browser evidence |35 real jobs; public search/details/guards PASS; authenticated application persistence and duplicates BLOCKED |
| Resume parsing and matching | PDF.js worker, recognized skills, transparent overlap scoring, private Cloudinary PDF links; local real-service tests |Authenticated upload, worker packaging/limits, signed download and recommendation results BLOCKED |
| Candidate dashboard | Profile, bookmarks, applications/status/interviews; isolated local MongoDB/browser evidence |Signed-out guards PASS; hosted persistence and refresh BLOCKED |
| Employer dashboard | JWT/bcrypt, owned jobs/applicants, statuses/interviews and database-derived analytics; local tests |Required inputs/guards PASS; hosted ownership and lifecycle/count checks BLOCKED |
| Secure admin moderation | Fresh Clerk private-role check, fail-closed authorization, job blocks and report review; local allow/deny/revoke/persistence tests |Anonymous denial PASS; authenticated hosted moderation and revocation BLOCKED |
| MERN implementation | MongoDB/Mongoose, Express, React/Vite, Node.js in actual source |Matching backend health200/database connected; frontend consumes actual jobs; full authenticated deployment verification still pending |

Final-pair public browser evidence:27 PASS,0 executed FAIL, desktop/tablet/mobile. API contract gate:11/11 PASS. Local authenticated browser evidence:47 PASS. Unit/integration evidence: client6, backend16/24; integration identity/storage/email seams are explicitly mocked. Do not add these counts together as one live-service suite.

## Step 1 — isolate MongoDB before any hosted sign-in

1. In MongoDB Atlas, select the authorized existing cluster. Create a separate empty database named `insiderjobs_staging` using Data Explorer. Do not copy production candidate records, resumes or credentials. A separate database on an existing cluster is sufficient for logical isolation when privileges are restricted; a separate staging cluster provides stronger resource isolation if already available.
2. Create a **new staging-only database user** through Database Access. Grant `readWrite` only on `insiderjobs_staging` using specific database privileges. Do not grant Atlas admin, `readWriteAnyDatabase`, production access, or reuse the production credential. Keep its password in the owner's password manager/Atlas and Vercel only. Review network access for the chosen hosting arrangement without broadening unrelated access.
3. Privately construct the staging driver's URI with explicit `/insiderjobs_staging` database path and the staging-only user. Preserve provider connection options. This app passes `MONGODB_URI` directly to Mongoose, without a `dbName` override; the URI database path matters. Do not paste the URI in chat, terminal commands, documentation or screenshots.
4. Open **only** Vercel project `job-portal-working-server` → Settings → Environment Variables. Current CLI metadata shows `MONGODB_URI` shared between Production and Preview. Preserve its Production value/scope. Add a separate Preview staging override, scoped to `codex/insiderjobs-admin-preview-20261204` if Git branch context is reliably attached. Do not replace Production with staging. If the UI requires splitting the shared entry, preserve the existing Production value and remove only its Preview scope before creating the separate staging Preview entry. The owner performs these configuration changes.
5. Important: these previews were built through CLI source archives, and the backend project's Git connection still points at the older repository. A branch override must not be assumed effective for a CLI archive. Prefer a dedicated **Preview-only** staging value covering all previews of this InsiderJobs backend, leaving Production untouched; otherwise verify the new deployment's actual Git branch context before relying on a branch-specific override. No repository reconnection is performed automatically.
6. Match Preview Clerk development keys, a staging recruiter JWT secret, an authorized Cloudinary test folder/account, exact frontend CORS origins, and approved email recipients. Configure hosted secrets manually; do not pull them to local files. Existing immutable deployments retain their configuration: a new backend preview is required after changes.

Official references: [Atlas database-user privileges](https://www.mongodb.com/docs/atlas/security-add-mongodb-users/), [Vercel environment scopes](https://vercel.com/docs/environment-variables), [branch-specific configuration](https://vercel.com/docs/environment-variables/manage-across-environments).

## Step 2 — verify isolation; health alone is insufficient

Before allowing hosted authentication/mutations, record all of the following without recording secret values:

- Vercel metadata shows a separate Preview staging entry and an unchanged Production entry; deployment target is Preview in the exact existing project.
- Owner verifies the staging database user's role is restricted to `insiderjobs_staging`, with no production grants; retain a redacted privilege record containing only database/role names.
- A private, read-only inspection of the new deployment's selected configuration confirms the explicit staging database name and staging user. Never log the URI, credentials, or full environment. Cross-check with owner-held Atlas configuration; deployment health only confirms connectivity, not isolation.
- The new preview uses the intended Preview configuration, not an old immutable deployment or Production environment. If actual credential/database selection cannot be independently confirmed, stop with BLOCKED. Do not prove isolation by attempting a write to production.
- Only after these checks, create isolated synthetic fixtures in staging. Confirm records appear in staging through Atlas and persist across refresh. Use dedicated candidate/recruiter/admin test identities, not real users. Do not enable testing emails for existing candidate addresses.

Even a candidate profile **GET** may create a MongoDB profile through `ensureCandidateProfile`. Sign-in is therefore outside the current read-only gate. Public jobs and unauthenticated401 probes remain safe independent checks. No public diagnostic endpoint exposing database names or credentials is needed.

## Step 3 — execute hosted authenticated acceptance

Build a matching frontend preview against the new staging backend URL. New immutable domains require explicit owner approval before adding public protection exceptions; never disable project-wide protection. Keep Clerk/JWT/admin guards enforced.

1. Candidate: actual Clerk login/session/logout → search/filter/details → profile/save/refresh → valid and invalid PDF upload → recognized skills/experience fallback → job comparison/scoring → bookmarks → apply/duplicate rejection → status/interview visibility. Inspect actual requests, MongoDB records, unauthorized resume access and signed-link expiration. Verify host request/body/worker limits with supported-size files.
2. Recruiter: authorized synthetic registration/login → create/edit/visibility and refresh → candidate applicants/resume → status and interview changes → analytics against staging counts → logout. A second recruiter must be denied cross-owner reads/writes.
3. Admin: explicit owner assignment of a staging user's Clerk private role → counts/reports/moderation → blocked jobs inaccessible to public discovery, direct details, recommendations/bookmarks and new applications → recruiter cannot clear the block → report resolution persists → revoke role and require403 on the next request. No production admin is automatically granted.
4. Run desktop/tablet/mobile checks with console/network capture. Successful builds, mocked transport responses and local live-service results are not substitutes for these hosted outcomes. Existing local mutation harnesses intentionally reject non-loopback origins; do not disable their safety checks to target hosted previews. Use a separately reviewed staging harness or authorized browser actions after isolation verification.
5. Review staging duplicate counts and index definitions. Runtime auto-index/create is disabled. Install application `(userId,jobId)` and report `(jobId,reporterId)` unique indexes only after separate target/impact approval; never delete duplicate records automatically. Before indexing, concurrent duplicate guarantees remain incomplete.

## Optional-service blockers and mandatory scope

| Blocker | Effect on the six supplied mandatory requirements |
|---|---|
| Google OAuth |Alternative Clerk sign-in method; core candidate authentication can work using a configured supported Clerk method. Mandatory only if the actual rubric explicitly requires Google. Live Google flow remains unverified. |
| Three email workflows |Application persistence/status/interview UI do not depend on successful email; notifications are best-effort. Missing Resend setup returns `not_configured`. Inbox delivery remains unverified; mandatory only if the rubric requires notifications. |
| Clerk webhook delivery |Not needed for first profile creation because the backend bootstraps verified Clerk identities. Required to verify later identity updates/deletions synchronize into MongoDB. Thus it does not establish a failure of basic job/application features, but remains a production identity-consistency gate. |

Follow [ADMIN_AND_INTEGRATION_SETUP.md](ADMIN_AND_INTEGRATION_SETUP.md) for exact Google connection, `RESEND_API_KEY`, `EMAIL_FROM`, and `/webhooks` / `CLERK_WEBHOOK_SECRET` steps. Email is not a durable queue and failures do not roll back application records. Never mark provider acceptance as inbox delivery. Scanned PDF OCR is not implemented; unreadable PDFs fall back to manual profile skills. Matching is a heuristic skill-overlap score, not a trained model or hiring probability.

## Security and documentation review

No new exploitable source defect was established in this review; existing tests cover admin role spoofing/revocation, ownership, input validation, sanitized descriptions and PDF validation. This is not an exhaustive penetration test. Remaining release risks: persistent unique indexes unverified; in-process throttling does not coordinate serverless instances; recruiter token/session hardening, legacy public-resume handling and hosted upload constraints need operational review. Admin moderation stores the latest decision, not an immutable history ledger; user bans/deletion/impersonation are not implemented and are not among the six supplied feature requirements.

Verified remote release head at start: `3f8bbb890ffafb7c83a7d3d5d2addc4360a941ca`; preserved default branch head: `9dc5a7920da001bb5473d6fb5afc9c367ab02ab9`. The default branch does not yet contain the new admin release. Use a reviewed PR into the intended default branch; do not overwrite unrelated history. Existing `origin` still names the older repository, so publication must explicitly target the intended repository URL. README and historical reports must distinguish local, hosted read-only, mocked and blocked evidence. Screenshots in `docs/screenshots` are historical local evidence, not proof of current hosted authentication. Private fresh captures remain ignored under `.qa`.

## Production deployment plan — requires separate explicit approval

1. Finish the staging acceptance checklist and resolve security release blockers. Review source SHA, dependency audits, tests/builds and secret scans. No production deployment is authorized by this plan.
2. Record the current production deployment IDs/aliases for **both** existing projects, their known limitations, production variable configuration versions and the candidate release SHA in a private release record. Verify an existing backup/PITR policy and restore procedure with the owner. The current frontend still targets Render and backend lacks new APIs; these are emergency rollback baselines with known defects, not healthy targets.
3. Review any required production index installation independently, including duplicate counts, backup and performance impact; obtain separate database-change approval. Code deployment does not install indexes or repair historical duplicates.
4. After explicit production approval, build a **new production-targeted backend** from the verified SHA using the intended existing Production configuration. Never promote a staging-database backend directly to production: promotion does not rebuild captured configuration. Verify health/read-only APIs before routing production traffic.
5. Build the production frontend from the same verified SHA with `VITE_BACKEND_URL=https://job-portal-working-server.vercel.app`, matching production Clerk public key and approved CORS. Never promote a staging frontend whose compiled API points to staging. Owner manually reviews hosted variables; local `.env*` stays unchanged.
6. Release backend first, then frontend, minimizing version skew. Verify both stable aliases,35-or-current actual jobs, deep links, CORS and expected private401s. Authenticated production smoke tests require separate permission for named synthetic records/recipients; current approval does not authorize production data mutations.
7. Monitor API error rate/latency, authentication, database connections and upload-worker failures. Keep production deployment under observation and record actual outcomes. No successful deployment claim until the live stable URLs are tested.

## Rollback instructions

Trigger rollback on persistent5xx, authentication/authorization regression, jobs failing to load, wrong API/database environment, or broken private resume access. Stop rollout and testing mutations; preserve sanitized logs.

1. In each exact Vercel project → Deployments, use **Instant Rollback** to the recorded previous production deployment. If the new frontend is affected, restore its prior deployment first, then restore the compatible backend; if backend is failing, restore it immediately and restore the matching frontend as needed. Recheck both aliases together. Do not delete projects/deployments or force-push Git.
2. Rollback restores an earlier built deployment; it does not rebuild project environment variables. Verify each restored artifact's captured API target/configuration. If a configured secret itself was changed, the owner must restore the reviewed configuration and build a replacement, without exposing values.
3. A deployment rollback does **not** reverse MongoDB writes, indexes, Cloudinary assets, Clerk users/roles, webhooks or sent emails. Do not automatically restore/drop databases, remove indexes or delete user data. Any data recovery is a separate approved operation using the verified backup procedure.
4. Verify health, real listings, private route denial, CORS and deep links; document restored IDs and remaining known limitations. The old Render-based frontend may reproduce the original timeout. A safe corrected roll-forward may be preferable, but still requires explicit release approval.

References: [Vercel Instant Rollback](https://vercel.com/docs/instant-rollback), [promotion and captured configuration](https://vercel.com/docs/deployments/promoting-a-deployment).

## Next owner action

Complete Step1 in Atlas and the existing backend project's Preview settings. Confirm only the staging database name, database-specific role and Preview scope, **never the connection string**. Then we can verify isolation and prepare the matching staging previews; until that verification succeeds, authenticated hosted tests stay BLOCKED. No paid service, new GitHub repository, new Vercel project or production deployment is required to take this next step.
