# InsiderJobs preview release verification — 5 December 2026

**Production promotion is not authorized. Public preview connectivity is verified; the complete hosted recruitment application is not fully verified.** The user explicitly chose read-only hosted checks while a separate staging database remains unavailable/unconfirmed in Vercel scopes. No production records were changed or deleted.

## GitHub and preservation

- Exact target: `https://github.com/Priyam-Patil/Codec-Technologies-Job-Portal-System`.
- Approved remote branch: `codex/insiderjobs-admin-preview-20261204`.
- Initial publication: `47e27762fe5d39dade54a9ed891fdf059d113611`; sanitizer startup repair: `5be25ee4460c73332d43847f507468d04d4c75bc`.
- GitHub initially rejected a push with GH007 email privacy protection. Protection was retained. The original local branch/commits remain intact; a separate local publication branch, `codex/insiderjobs-admin-publish-20261205`, was based on remote release `9dc5a79`, with the identical reviewed source tree and verified GitHub no-reply author/committer identity. The newer remote README is preserved; the previous detailed local README is retained as [PROJECT_GUIDE.md](PROJECT_GUIDE.md).
- Normal non-force pushes succeeded. Remote default branch and existing `origin` (the older repository) remain unchanged. No new repository/project was created.
- Existing environment fingerprints remain unchanged. Private uploads, environment files, credentials, local MongoDB, `.qa`, deployment metadata and generated artifacts remain ignored. Staged source and relevant history were scanned without exposing values.
- Read-only digest comparison after release testing: the original local database still has12 users,25 companies,24 jobs and19 applications, with identical record digests. All mutation tests used separate local audit databases and run-specific development identities/assets.

## Actual root causes and fixes

| Problem | Evidence | Fix |
|---|---|---|
| Live production frontend times out | Actual browser/network capture targets old Render `/api/jobs` | Correct matching HTTPS backend origin supplied during preview build; no timeout increase or fake jobs |
| Legacy production backend lacks new features | Health/recommendations/bookmarks/analytics404; older authorization envelopes differ | Current matching server source deployed to the existing backend project's preview |
| First updated backend preview starts with500 | Vercel runtime logs: `ERR_REQUIRE_ESM`, sanitize-html CommonJS entry requiring ESM htmlparser2 | Build a CommonJS sanitizer artifact with esbuild, retaining current namespace-aware security fixes; `prepare`/`vercel-build` generate it; startup regression disables CommonJS-to-ESM require |
| Preview browser cannot reach protected API | Anonymous compatibility requests hit Vercel protection; CLI authentication is different from normal browser requests | User explicitly approved exact-domain protection exceptions; Clerk/JWT/admin authorization stays enforced |
| Retry/response compatibility defects | Retained unit/browser evidence | Shared retryable loader, loading/error reset, stale-result protection, strict success/jobs shape, HTML/non-JSON diagnostics, HTTPS loopback guard |
| New admin tabs temporarily render stale listing shape | Real admin browser failure during development | Sequence-aware load handling and selected-view/data consistency; successful rerun |
| Ambiguous admin decision field label | Actual desktop selector/accessibility failure | Explicit accessible decision label; successful desktop/mobile rerun |
| Newly reported build-tool vulnerabilities | npm audit | Server esbuild0.28.2 and watcher minimatch11.0.10; client cross-spawn7.1.2 and minimatch11.0.10, all compatible changes; no sanitizer downgrade or audit force operation |

An attempted local-to-hosted artifact equality check matched3/10 JS/CSS assets, including after public build-setting alignment. **Byte equivalence was not established and is not used as release evidence.** A fresh Vercel frontend build from the patched lockfile is the verification target instead.

## Earlier working-pair evidence (retained)

The first working pair at server repair commit `5be25ee`:

- Backend: `https://job-portal-working-server-pr2aivg23.vercel.app` — deployment `dpl_6q19Jo6iGJ69SwzypPUDByVvhze6`.
- Frontend: `https://codec-technologies-job-portal-system-client-5elyhi80p.vercel.app`.
- Actual backend `/health`: HTTP200, `success:true`, `database:connected`.
- Public `/api/jobs`: HTTP200,35 actual records. The built-in browser rendered35 opportunities, real cards, categories and locations.
- **11/11 normal public HTTPS compatibility checks PASS**, with no CLI authentication/bypass token. Private candidate/recruiter routes return the expected JSON401.
- **27/27 final read-only browser cases PASS** across desktop1440×1000, tablet820×1180 and mobile390×844. The initial run had26 passes and1 Chrome launch timeout before that page test executed; the exact desktop case then passed on targeted rerun. No failure is hidden as a pass of the initial run.
- **3/3 additional console/network rechecks PASS** for real listings/refresh, details/signed-out application gating and actual cross-origin authorization. Expected asserted HTTP401/404 probes are distinguished from unexpected console failures.
- Successful responses are real Vercel/MongoDB responses. The test safety interlock blocks any non-GET/HEAD/OPTIONS application request and requires zero such attempts for a pass; it does not synthesize successful data. No mock/fault-injection scenario is counted in these hosted passes.

The9 case categories, repeated at each viewport, are: listings/categories/locations/refresh/layout; title/location/no-result/clear; category/location checks; salary/experience; schema-backed filter availability and signed-out applied filter; pagination/details/signed-out apply gate; candidate/admin/recruiter protected routes and missing-page navigation; recruiter required validation and Clerk sign-in modal rendering without submitting credentials; actual cross-origin preflight and private admin GET denial.

All35 current hosted records omit `jobType` and `workMode`. The selectors correctly contain only All. Nonempty selection of those fields is **not exercised on this hosted data**, rather than fabricated with mock options or database edits. Isolated local browser tests cover populated fields.

Private raw evidence stays ignored under `.qa`: `backend-preview-compatibility-final.jsonl`, `hosted-readonly-results.json`, `hosted-desktop-rerun-results.json`, `hosted-console-rerun-results.json`, screenshots and build/runtime logs. The saved browser sources are `server/e2e/hosted-readonly.spec.js` and `server/playwright.preview.config.js`. Final refreshed-pair results appear below; these earlier runs are not added to the final pair's case count.

## Mandatory feature checklist

The user identifies secure admin moderation as mandatory. This maps the supplied requirements; it does not claim official CodeC assessment/certification.

| Feature | Implementation/local evidence | Hosted verification | Remaining gate |
|---|---|---|---|
| MERN job browsing/details | Existing features retained | PASS,35 actual jobs | Production alias still old until separately approved |
| Search/categories/locations/salary/experience | Real UI/data checks | PASS | None for the executed public scope |
| Job type/work mode | Implemented, populated-data local browser PASS | Availability checked; current records omit fields | New isolated staging records for nonempty choices |
| Clerk registration/login/logout | Real Clerk local audit PASS | Modal/redirects checked; authenticated journey BLOCKED | Isolated staging database and matched Clerk instance |
| Recruiter registration/login | Actual JWT/bcrypt/local UI PASS | Form/guard checks only | Authorized staging account/workflow |
| Candidate profile/bookmarks | Actual isolated MongoDB/local browser PASS | Protected route/JSON401 checked | Hosted persistence/mutation test |
| PDF upload/extraction/private download | Real Clerk/Cloudinary/local worker browser PASS | BLOCKED | Safe hosted upload and retrieval with staging identities |
| Resume matching/scores | Explainable skill overlap, local browser/unit PASS | Endpoint exists and denies anonymous access | Hosted authenticated resume/job comparisons |
| Applications/duplicates/status tracking | Real isolated API/MongoDB/browser PASS | Protected routes/anonymous gate checked | Staging writes, uniqueness-index review |
| Job posting/edit/visibility/applicants | Real isolated recruiter browser PASS | Guards checked | Staging recruiter mutations/ownership |
| Interviews/analytics | Local browser/database comparisons PASS | Analytics endpoint exists, anonymous401 | Authorized staging lifecycle/count comparison |
| Admin authorization | Fresh Clerk server-side private-role check; local allow/deny/revoke tests PASS | Anonymous admin GET denial PASS | Authorized hosted admin role/allow/revoke tests |
| Admin dashboard/moderation/reports | Implemented;2 real Clerk browser cases and6 isolated integration cases PASS | Authenticated actions BLOCKED | Staging admin/report/moderation journey |
| OAuth, emails, public Clerk webhook delivery | Existing optional code/manual configuration documented | Five external checks BLOCKED | Google test account, verified sender/recipients, staging webhook ingress |
| Responsive design | Executed desktop/tablet/mobile checks | PASS for read-only pages | Authenticated hosted layouts remain unverified |
| GitHub/preview deployment | Safe branch/current source published; existing projects reused | Final matching pair verified below | Authenticated staging gates |

Admin scope is platform counts, owned decision attribution on listings, report review and independent job blocks. It does not include user deletion, impersonation, a role-granting UI or an immutable audit-history ledger. No production admin was automatically assigned.

## Test/build results

| Command/suite | Actual result |
|---|---|
| Client `npm test` |6 PASS |
| Client `npm run lint` |PASS |
| Client `npm run build` |PASS,916 modules |
| Server `npm run build` |PASS; Vercel build log also confirms sanitizer bundle creation |
| Server `npm test` after hosted repair |16 PASS |
| Server `npm run test:integration` after hosted repair |24 PASS; real temporary MongoDB, explicitly mocked identity/storage/email seams |
| Server `npm run check` after repair |69 JS files PASS, including saved hosted test files |
| Fresh authenticated local release browser run |45 +2 admin =47 PASS; actual Clerk/JWT/Cloudinary/isolated MongoDB |
| Final security-patched hosted read-only suite |27 PASS,0 executed failures:9 retained desktop +18 resumed tablet/mobile |
| Earlier pair's additional hosted console/network checks |3 PASS; historical, not additional final-pair cases |
| Hosted API compatibility |11/11 PASS |
| Dependency audits after compatible fixes |0 findings in client/server at execution time; not a universal security guarantee |

The old138-case checklist remains historical evidence; it was not recounted as138 fresh hosted passes. Local live-service browser results are kept separate from hosted and mocked integration results.

## Manual actions and production gate

1. Keep production MongoDB/variables unchanged. Configure a **separate Preview-only** `MONGODB_URI` in the existing backend project; deselect Production when creating a staging override. Current metadata showed a shared Production/Preview entry and no branch-specific override. The user then explicitly chose read-only hosted checks. No hosted mutation/index installation or production variable edit was performed by this work.
2. After safe staging is confirmed, deploy a staging-targeted backend preview and build the frontend against that URL. Match Clerk instances and exact allowed origins. Execute actual hosted registration/login, profile/bookmark persistence, private PDF upload/extraction, matching, applications/statuses, recruiter ownership, interviews/analytics and admin moderation/revocation.
3. Review/install application and report uniqueness indexes only after target/duplicate/impact approval. Runtime auto-index/create stays disabled; no automatic deletion/migration occurs.
4. Assign a staging admin explicitly through Clerk **Private metadata**, never browser/public metadata. Follow [ADMIN_AND_INTEGRATION_SETUP.md](ADMIN_AND_INTEGRATION_SETUP.md) for exact existing variable names and Google/Resend/webhook setup. No new paid service was added.
5. Preview frontend API configuration was supplied as a deployment-only build override; existing project variable values/local environment files were not changed. For future Git previews, manually configure Preview `VITE_BACKEND_URL` to the matching HTTPS backend root. For any later production frontend build, it must target the approved production backend root, replacing the historical Render value manually. Vite requires rebuilding.
6. Production promotion is **not ready** while the above authenticated hosted/service gates remain blocked. After preview gates pass, request separate explicit promotion approval. No production alias or unrelated Vercel project was redeployed/modified.

## Reproduce the read-only preview audit

From `server`, provide test-process-only public preview origins (no secrets, no `.env` edits), then run:

```powershell
$env:JOB_PORTAL_PREVIEW_UI = 'https://codec-technologies-job-portal-system-client-fkkmogf9f.vercel.app'
$env:JOB_PORTAL_PREVIEW_API = 'https://job-portal-working-server-dri3e2mvx.vercel.app'
npx playwright test --config playwright.preview.config.js
node scripts/verify-api-compatibility.js $env:JOB_PORTAL_PREVIEW_API
```

These test-only settings are optional harness inputs, not new application secrets. Normal local startup, from `server`, remains `npm run dev:local:all`. Existing local servers are preserved. No push/deploy success is inferred solely from a build badge.

## Refreshed security-patched snapshot

Release source: `dec661a948456bdb3c65cacd8c219454a623d889`, verified on the approved remote branch. This snapshot includes the compatible frontend development-tool lockfile fixes, saved hosted tests and this report. Both refreshed previews were created from the same clean Git archive:

| Existing project | Refreshed preview | Deployment ID | Current observed state |
|---|---|---|---|
| `job-portal-working-server` | https://job-portal-working-server-dri3e2mvx.vercel.app | `dpl_FJA4nVexTnQQVNigMbA3JUEjfjcu` | READY; anonymous health200/database connected; jobs200/35 records;11/11 compatibility checks PASS |
| `codec-technologies-job-portal-system-client` | https://codec-technologies-job-portal-system-client-fkkmogf9f.vercel.app | `dpl_HLn6v5JCrrc1otQx7Qw9CFqUJDjg` | READY; matching backend build override;27/27 real read-only browser cases PASS |

The owner explicitly approved replacement exceptions for this exact refreshed pair. Both new exceptions are saved and verified. Both old exceptions (`pr2aivg23` backend and `5elyhi80p` frontend) were removed through Restore Protection and verified absent from each project's exception table. Only the final pair remains listed; project-wide Standard Protection remains enabled. Application Clerk/JWT/admin protection is unchanged. No production promotion occurred.

### Final-pair browser evidence

The initial final-pair run completed nine desktop cases before the session was interrupted. Its saved stdout proves those nine passes. Only the unfinished tablet/mobile projects were resumed; the resumed JSON report records18 expected,0 unexpected,0 skipped,0 flaky, with no runner errors. Aggregate: **27 PASS,0 executed FAIL**. The five external integration checks and authenticated hosted mutation workflows remain **BLOCKED** and are outside this read-only case count.

| Case category | Desktop | Tablet | Mobile |
|---|---|---|---|
| Real listings, categories, locations, refresh and layout | PASS | PASS | PASS |
| Title/location search, no results and clear | PASS | PASS | PASS |
| Category/location checkbox filtering | PASS | PASS | PASS |
| Salary/experience filters against real fields | PASS | PASS | PASS |
| Legacy schema filter availability and signed-out hide-applied | PASS | PASS | PASS |
| Pagination, details and signed-out application gate | PASS | PASS | PASS |
| Candidate/admin/recruiter guards and missing-page navigation | PASS | PASS | PASS |
| Required recruiter inputs and Clerk modal rendering | PASS | PASS | PASS |
| Real cross-origin preflight and anonymous admin denial | PASS | PASS | PASS |

Final evidence: `.qa/hosted-final-run.log` (nine desktop passes), `.qa/hosted-final-resumed-results.json` and `.qa/hosted-final-resumed-run.log` (18 resumed passes), `.qa/backend-release-compatibility.jsonl` (11 checks), and `.qa/hosted-preview-final-2026-12-05.jpg` (actual35-job homepage). Raw runtime evidence/screenshots remain private ignored artifacts. Each browser pass asserts zero attempted application writes, zero uncaught page errors, no unexpected console/API transport errors, and the expected backend origin. No mocked successful response is counted.

Actual resumed command from the repository root (the ignored wrapper imports the saved preview config and sets the final public origins):

```powershell
node server/node_modules/@playwright/test/cli.js test --config .qa/hosted-final-resumed.config.mjs --project tablet --project mobile
```

The full repeatable command above uses the committed preview config. The built-in browser is left on the final frontend with35 real jobs rendered. Historical screenshots are not fabricated and no private candidate data is published.

Final local syntax check includes69 JavaScript files. Client security fix changed only cross-spawn7.0.6→7.1.2 and minimatch11.0.9→11.0.10, both development-only lock entries. Frontend lint,6 unit tests and916-module build passed again afterward. Generated environment/build/runtime files are ignored and untracked; local environment fingerprints still match.

Read-only production-alias checks after preview deployment: the frontend bundle still embeds Render, production backend `/health` remains404 and production jobs still return35. This confirms the previews were not silently promoted. Hosted mutation tests remain blocked by the user's explicit read-only choice, independently of domain-access approval.
