# InsiderJobs current status, repairs and verification — 4 December 2026

**Release gate: the production frontend is still failing. The project is not fully completed or production-verified.** No push, deployment, environment update, project creation, repository creation, production data write or index change was performed.

## 1. Current project and Git status

- Workspace: existing InsiderJobs checkout; current branch `codex/readme-refresh-20261121`.
- Local HEAD: `abbccd7e08b6921d97f3546aa6ac01b57290562c` (README refresh).
- Existing `origin`: `https://github.com/Priyam-Patil/job_portal_working.git`; preserved unchanged. It is a different repository from the intended publication repository.
- Intended publication target: `https://github.com/Priyam-Patil/Codec-Technologies-Job-Portal-System.git`.
- Remote default branch: `codex/insiderjobs-release-20261121`, head `9dc5a7920da001bb5473d6fb5afc9c367ab02ab9`, message `Update README with new formatting and content`. Fetch/compare shows only README differs from local HEAD; client/server source matches the published release baseline. Neither divergent README history was overwritten or merged.
- Remote README-refresh branch remains at local HEAD. The December connectivity changes remain uncommitted/unpushed. This is why the saved local fixes are not live.
- Local5000/5175 and separate verification5177 were stopped initially, then started using existing scripts. The persistent local database was preserved; the audit harness uses a separate disposable MongoDB process and fresh development identities.

## 2. Actual deployed versions and root cause

| Component | Current observed production deployment | Source |
|---|---|---|
| Frontend project `codec-technologies-job-portal-system-client` | `codec-technologies-job-portal-system-client-mxii74ddp.vercel.app`, dashboard deployment `92P9S2CmFNbogENTwXdmXFhYWPxv`, created Nov22 | `Codec-Technologies-Job-Portal-System`, release branch, commit `9dc5a79` |
| Backend project `job-portal-working-server` | `job-portal-working-server-3asjig95k.vercel.app`, dashboard deployment `EEtdFFLEy3pXfhEjdRKZe73Zo17m`, created Jul2 | `job_portal_working`, main, commit `3c8c92fde981c27c103da24fdb05e1361bc327ed` |

These are the existing production assignments observed in Vercel, not proof that an arbitrary later preview is promoted. No alias, Git link or hosted setting was changed.

The deployed frontend's actual `/assets/AppContext-DJ0ojW0L.js` still embeds `https://codec-technologies-job-portal-system.onrender.com`. Chrome reproduced “The API did not respond in time. Try again.” with empty filters and zero jobs. A final actual network capture recorded `https://codec-technologies-job-portal-system.onrender.com/api/jobs` followed by `net::ERR_ABORTED` at the Axios deadline, with0 uncaught JavaScript errors (`.qa/dec04-production-network.json`). This is the wrong target for the expected Vercel API. The current frontend is serving a published historical source/configuration combination, not the uncommitted December fixes.

A read-only request to `https://job-portal-working-server.vercel.app/api/jobs` returned HTTP200, JSON `success:true`,35 jobs and `Access-Control-Allow-Origin:*`. An OPTIONS preflight from the frontend origin returned204 and allowed the authorization header; CORS does not explain the reproduced Render timeout. The existing success/jobs envelope is compatible with job browsing. The15-second Axios deadline was not increased. A separate local frontend with a process-memory API define loads all35 actual jobs without environment edits or fake data.

The frontend Vercel settings view shows a `VITE_BACKEND_URL` entry scoped to Production, and `VITE_CLERK_PUBLISHABLE_KEY` scoped to Production and Preview. Values were left masked. The **effective compiled public API origin** above was independently verified from the bundle and browser requests; no secret reveal was needed. A preview-specific API value must be checked manually before staging. No Render origin is hardcoded in current application source; it comes from build configuration. The normal local frontend retains its existing `http://localhost:5000` setting, appropriate for the local backend.

Vercel backend Runtime Logs was opened read-only. No matching Render-origin failure can be attributed to the Vercel backend from this view; the timed-out request targets a different host. This review does not claim a clean runtime error history or access to Render logs. Server/database internals and production database persistence cannot be certified from public jobs alone.

## 3. API compatibility and database evidence

New read-only gate: `node server/scripts/verify-api-compatibility.js <origin>`.

| Scope | Result | Interpretation |
|---|---|---|
| Current local API |11/11 contract checks PASS | Health connected;24 preserved local jobs; private routes reject anonymous access with JSON401 |
| Supplied hosted legacy API |1/11 PASS;10 FAIL current contracts | Jobs works; health/new routes404; older protected handlers use HTTP200 error envelopes instead of401 |
| Hosted anonymous legacy profile/history/company/applicants/list-jobs |200, `success:false`, message-only error envelopes | No anonymous application data was observed. Status-contract failures do not establish a data leak. |
| Explicit endpoints discovered from local source |28 total,24 business API routes | Discovery is not proof that all exist in the hosted legacy build. |

The11 GET checks cover `/health`, `/api/jobs`, candidate user/recommendations/saved-jobs/applications/resume, company/company/applicants/list-jobs/analytics. Mutation endpoints were not probed against production because creating or changing records is prohibited. Source, isolated integration and local browser evidence cover these separately.

Local preserved MongoDB baseline:12 users,25 companies,24 jobs,19 applications;0 duplicate application groups. A post-audit digest comparison confirmed all four preserved local collections are byte-for-byte equivalent at the serialized-record level. No existing local records are intentionally mutated by this run. All candidate/recruiter mutation tests use fresh audit data in a separate MongoDB process. Production MongoDB was accessed only indirectly by public read endpoints; no direct production connection, duplicate cleanup or index installation occurred.

## 4. Fixes retained and added

| File | Change |
|---|---|
| `client/src/context/AppContext.jsx` | Retained December2 fix: Retry sets loading, clears errors, shares in-flight job reads, and suppresses stale request state |
| `client/src/lib/jobs.js` | Retained envelope validation and retryable shared GET loader |
| `client/src/components/JobListing.jsx` | Retained accurate unavailable-count/error/loading display |
| `client/src/lib/api.js` | Retained HTTPS loopback guard; newly reject non-JSON2xx API responses and identify HTML404 as a backend URL/version mismatch |
| `client/tests/jobs.test.js` | Retained response/concurrency/retry tests |
| `client/tests/api.test.js` | Retained loopback regression; added actual local HTTP HTML200/HTML404 response regression |
| `server/scripts/verify-api-compatibility.js` | New repeatable read-only release compatibility gate; no dotenv import, credentials, writes or deployment |
| `README.md` | Updated current deployment status and release-gate usage; historical reports preserved |
| `docs/CURRENT_STATUS_2026-12-04.md` | This dated report |

`docs/CONNECTIVITY_VERIFICATION_2026-12-02.md` remains preserved as earlier evidence. Test screenshots were backed up before browser execution; earlier evidence is not silently substituted with today's run.

No new application feature is being invented in this connectivity repair. Existing matching, profile/bookmark, job/applicant, analytics and interview features remain intact. No silent backend fallback routes authenticated data to another service.

## 5. Executed tests and feature inventory

Fresh frontend unit tests: **6/6 PASS** (includes real HTTP HTML200/404 regressions). Backend unit/network tests: **14/14 PASS**; isolated API integration tests: **18/18 PASS**. Frontend lint and production build: **PASS**,915 modules. Backend syntax: **PASS**,55 JavaScript files. Current production-only dependency audits: **0 findings** for client and server; no packages/lockfiles were changed by the audit.

Read-only actual35-job frontend browser checks: **4/4 PASS** (jobs/categories/locations, keyword/salary/Clear, real details/signed-out apply gate, mobile390 layout). A separate **1/1 simulated transport-fault regression PASS** verifies Retry loading and recovery through the real API; it is not counted as a live-service pass. Browser pageerror array was empty. The built-in browser independently reproduced production failure and showed35 real jobs through the local5177 verification UI. Screenshots `.qa/dec04-live-timeout.jpg` and `.qa/dec04-corrected-public-jobs.jpg` distinguish the two environments.

**Fresh authenticated browser audit:45/45 PASS** across desktop1440x1000, tablet820x1180 and mobile390x844; zero failures, skips or flaky cases,10.1 minutes. **Supplemental real-browser audit:12/12 PASS**, zero failures/skips/flaky,3.5 minutes. This yields57 isolated real browser scenario/viewport executions plus4 public-data real-browser scenarios:61 successful browser scenarios in distinct stated environments. The separate simulated Retry case is excluded from that total. Production timeout reproduction and10 failed hosted compatibility contracts remain failures; they are not erased by local passes.

The45-case run includes actual Clerk UI registration/login/logout, real session verification, profiles/bookmarks, invalid PDF/nonrecognized skills, real Cloudinary upload/private PDF download, owned job posting/edit/visibility, applications/duplicate rejection, statuses/interview lifecycle, analytics, ownership denial, guarded routes, invalid credentials/forms, keyboard modal handling and responsive UI. The12-case supplemental run adds actual recruiter UI registration/logo validation, salary+description persistence, hidden-job application rejection, two-candidate privacy, allowlisted applicant information, actual native window-focus refresh, real30-second polling, updated interview time/timezone and all status counts against MongoDB. Only the controls/assertions actually exercised are claimed.

Evidence: `.qa/dec04-live-e2e-results.json` and `.qa/dec04-gap-results.json` (normalized copies of original reporter output under `.qa/.qa/`), `.qa/dec04-browser-results.json`. Fresh screenshots are retained in `.qa/dec04-screenshots/`; earlier `docs/screenshots` files were restored byte-for-byte from pre-run copies to preserve historical evidence.

| Feature group | Current implementation and execution scope | Hosted status |
|---|---|---|
| Listings/details/search/categories/locations/advanced filters | Public actual35-job browser checks and local journey tests | Jobs API works; frontend wrong target FAIL |
| Candidate signup/login/logout | Real Clerk development UI/test-code verification in isolated browser audit | Hosted authentication not executed |
| Recruiter registration/login | Actual Clerk-independent JWT/bcrypt flow; supplemental signup/primary login checks | Legacy hosted version; mutation E2E not executed |
| Resume upload, extraction, private download, matching/score | Actual Cloudinary authenticated QA PDF and local worker/scoring through browser; coverage arithmetic unit tests | Missing recommendation route; hosted upload/private access not executed |
| Candidate profile, saved jobs, status tracking | Browser save/reload and real local MongoDB persistence with privacy checks | Saved-jobs endpoint404; hosted mutations not executed |
| Job posting/edit/visibility/applicants | Real audit recruiter controls and owner isolation | Hosted current-version endpoints not established |
| Interviews/analytics | Real audit scheduling/details/status and MongoDB count/chart comparisons | Analytics404; production interview mutations not executed |
| Validation, buttons/forms/navigation | Executed controls in recorded browser scenarios, invalid inputs, protected/missing routes, mobile/tablet layouts | Not every possible arbitrary interaction/device is certified |
| Email notifications | Optional transport logic tested with stubbed transport; local audit disables outbound email | BLOCKED, no authorized live sender/recipient setup tested |
| Google OAuth / real email delivery / public Clerk webhooks | Test-code Clerk auth and local signature tests do not establish these integrations | Five external checks remain BLOCKED |
| Admin panel/moderation | Not implemented in existing project | MISSING, optional original scope |

Backend18-case integration uses a real isolated MongoDB process. Clerk identity and Cloudinary/email transports are explicit test seams in that suite; they are not counted as live external verification. The browser audit instead uses real Clerk/JWT, actual Cloudinary assets, actual local API/Mongoose and separate real MongoDB, with no mocked API success responses.

Commands actually run:

```powershell
# From client:
npm test
npm run lint
npm run build
# From server:
npm test
npm run test:integration
npm run check
node scripts/discover-api-endpoints.js
node scripts/verify-api-compatibility.js http://127.0.0.1:5000
node scripts/verify-api-compatibility.js https://job-portal-working-server.vercel.app
# From repository root, using the already installed project CLI:
node server/node_modules/@playwright/test/cli.js test --config .qa/dec04.playwright.config.mjs
node server/node_modules/@playwright/test/cli.js test --config .qa/dec04.gap.config.mjs
```

The isolated run configuration reuses existing test source and services on5176/5102, excludes the normal-application scenario that would mutate retained local demo profiles, and records today's results separately. Prior audit manifests were reversibly archived under `.qa/dec04-prior-audit`; no old MongoDB/profile records were deleted. Initial invocation through root `npx` resolved a different Playwright version and failed test collection; it was corrected to the project's installed CLI before counting any scenario result. That harness error is not represented as an application pass or failure.

The old138-case table is historical criterion coverage, not a fresh December4 production certification. Deliberately injected transport failures and mocked integration seams are separated from live browser passes.

## 6. CodeC Technologies internship requirement checklist

No separate official internship rubric or acceptance document was found in the repository. This table maps only the requirements supplied in this conversation; it is not a claim of organizational approval, certification or internship completion.

| Requirement | Implementation / evidence | Completion boundary |
|---|---|---|
| Existing MERN project preserved | Source, integrations, routes/models and Git history retained | PASS locally |
| Candidate/recruiter workflows | Existing pages and APIs; fresh browser audit results above | Local results above; production not complete |
| Resume analysis and job matching | Local PDF.js worker, fixed skill vocabulary and transparent coverage | Explainable rule-based system; no trained ML/LLM or OCR claim |
| Profiles, bookmarks, application tracking | MongoDB records and ownership checks | Isolated persistence tested; hosted new endpoints unavailable |
| Interviews and recruiter analytics | Existing API/UI with recruiter ownership | Local verification above; old hosted build incompatible |
| Security and secret protection | JWT/Clerk guards, bcrypt, validation, sanitization, raw webhook signature tests, ignored secrets | Local tests; hosted authenticated flows need staging verification |
| Responsive interface | Desktop/tablet/mobile workflows | Browser evidence above; no physical-device/Safari certification |
| Documentation and portfolio source | README and dated QA reports | Remote README has a separate change to preserve before publication |
| Working deployed demonstration | Live frontend still times out; deployed versions mismatch | FAIL/BLOCKED until approved configuration/deployment and real hosted retest |
| Email/OAuth/live webhook delivery | Optional transport/code exists | BLOCKED by approved service/test prerequisites; not fabricated |
| Admin and moderation | No admin routes/dashboard found | MISSING; optional original feature, no privileges automatically granted |

## 7. Manual actions and approval gate

1. Review the local diff. Approve publication to the exact intended repository and **preview** deployment of the existing frontend/backend projects. Do not blindly run `git push origin`, since origin is the old repository. Preserve the newer remote README when preparing a release branch; no force-push or history rewrite is needed.
2. Manually set the frontend project's intended environment-specific `VITE_BACKEND_URL` to the approved HTTPS backend root, without `/api` or `/api/jobs`. For the supplied service use `https://job-portal-working-server.vercel.app`. Check Production and Preview scopes. Values have not been modified by this work.
3. The backend project is still linked to the old repository. Approve a source strategy for updating that **existing** project with the matching server release (for example an explicitly targeted preview from reviewed local source). Do not create another project or silently relink Git/production. Ensure server root/configuration and Node/PDF worker packaging are correct.
4. Verify existing staging MongoDB, JWT, Clerk and Cloudinary variables manually and match Clerk instances. Set exact approved frontend origins in `ALLOWED_ORIGINS`. Use a dedicated staging database/test identities; do not test mutations on production records.
5. Run the new compatibility gate, then actual hosted candidate/recruiter E2E, upload/private download, profile/bookmark, matching, application/status/interview, analytics, CORS, refresh and private-access checks. Verify deployed bundle API origin and source SHA, not just a READY badge.
6. Supply authorized Google test-account access, verified email transport/sender/test recipients and approved public Clerk webhook ingress for the five historical external checks. Leave these BLOCKED until actually executed.
7. Production promotion requires separate explicit approval after preview passes. Existing live URLs below are observed endpoints, not a claim that the full application is working.

## 8. URLs and exact local commands

- Live frontend: https://insiderjobs-codec-technologies.vercel.app/ — **FAIL: API timeout reproduced**.
- Supplied jobs API: https://job-portal-working-server.vercel.app/api/jobs — **PASS:35 public jobs**.
- Supplied backend: https://job-portal-working-server.vercel.app/ — legacy API; current health/new-feature contracts fail.
- Normal local frontend: http://127.0.0.1:5175/ ; local health: http://127.0.0.1:5000/health .
- Separate read-only public-data UI: http://127.0.0.1:5177/ — in-memory API override only; not deployed.
- Isolated authenticated audit UI/API:5176/5102, separate temporary MongoDB, real Clerk development and Cloudinary; email disabled.

If the normal local app is stopped, reuse the existing launcher:

```powershell
Set-Location -LiteralPath 'E:/job_portal - Copy/server'
npm run dev:local:all
```

Checks (paths explicit; no environment write):

```powershell
Set-Location -LiteralPath 'E:/job_portal - Copy/client'
npm test
npm run lint
npm run build
Set-Location -LiteralPath 'E:/job_portal - Copy/server'
npm test
npm run test:integration
npm run check
node scripts/verify-api-compatibility.js http://127.0.0.1:5000
node scripts/verify-api-compatibility.js https://job-portal-working-server.vercel.app
```

The hosted compatibility command is expected to exit1 while the legacy deployment remains active. This is a failing release gate, not a hidden success.

## 9. Preservation and publication status

Both existing environment files (`server/.env`, `client/.env.local`) match their pre-task SHA256 fingerprints. Enumeration found no other project environment variants outside ignored dependencies/runtime data. Exact-known-confidential-value and signature scans found0 credential matches in publishable text files. Environment files, `.qa` manifests/MongoDB, private uploads, `.vercel`, node_modules, dist, logs and browser artifacts are ignored. No sensitive paths were tracked or staged; no commit was made.

Read-only digests confirm all four existing local MongoDB collections retained identical records after the isolated audit:12 users,25 companies,24 jobs,19 applications. Duplicate application groups:0. A fresh disposable audit database and run-scoped Clerk/Cloudinary fixtures were used for writes. No existing production data was modified or deleted.

Local branch and Git origin are unchanged. No unreviewed remote merge, force-push, history rewrite, new repository/project, GitHub push, Vercel deployment, production promotion or hosted environment update occurred. Source/publication approval remains pending. Root README and the December2 report remain uncommitted alongside the code/test fixes; the newer remote README will need to be preserved when preparing a release branch.

Evidence remains in ignored `.qa/dec04-*` artifacts. No credentials, personal candidate records, raw request headers, signed resume URLs or connection strings are included in this report. Existing records and environment files are preserved. **No deployment success is claimed.**
