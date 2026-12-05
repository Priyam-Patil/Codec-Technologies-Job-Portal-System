# Frontend connectivity verification — 2 December 2026

## Exact root causes

1. The deployed frontend's actual public `AppContext-DJ0ojW0L.js` bundle contains API base `https://codec-technologies-job-portal-system.onrender.com`. It does not target the supplied `https://job-portal-working-server.vercel.app`. Real browser loading reproduced the15-second timeout and zero jobs/empty categories/locations. The local `.env.local` instead selects `http://localhost:5000`, appropriate for the existing local backend; no environment value was changed. These three environments must not be confused.
2. A read-only GET to the supplied Vercel `/api/jobs` returned200, `success:true`, and35 jobs with wildcard CORS. The frontend already consumes that envelope correctly. Raising the timeout or substituting fake jobs cannot fix a mismatched deployment target.
3. The supplied deployed backend is missing newer routes: `/health`, `/api/users/recommendations`, `/api/users/saved-jobs`, `/api/company/analytics` each returned404 with non-JSON responses. Anonymous responses alone cannot prove the whole deployed revision, but these routes are not usable in this deployment. Current local routes return database-aware health or protected-route401 as appropriate. A matching backend release is required for the newer features.

## Code changes

| File | Fix |
|---|---|
| `client/src/context/AppContext.jsx` | Retry sets loading and clears the old error; latest request controls state; duplicate in-flight reads share a request |
| `client/src/lib/jobs.js` | Validate the existing success/jobs envelope; reject HTML/nonarray responses explicitly; retryable shared read loader |
| `client/src/lib/api.js` | Reject loopback API URLs on HTTPS pages before network; preserve existing transport behavior and15-second timeout |
| `client/src/components/JobListing.jsx` | Failed loads no longer label an unavailable dataset as zero matching jobs; error and Retry remain visible |
| `client/tests/jobs.test.js` | Envelope compatibility, malformed payload, shared-request and failure/retry regressions |
| `client/tests/api.test.js` | HTTPS loopback-target configuration regression |
| `README.md` | Current verified connectivity evidence and hosted limitations |

No fallback silently sends credentials or writes to a second backend. API base URLs are not hardcoded into production application logic. The only in-memory override was a separate local read-only verification frontend on5177, leaving existing environment files intact.

## Actual executed verification

| Check | Outcome and boundary |
|---|---|
| Frontend `npm test` | PASS5/5 |
| Frontend `npm run lint` | PASS |
| Frontend `npm run build` | PASS915 modules |
| Backend `npm test` | PASS14/14 |
| Backend `npm run test:integration` | PASS18/18: real isolated MongoDB, explicitly mocked identity/Cloudinary/email seams |
| Backend `npm run check` | PASS54 JavaScript files |
| Real Chrome: public jobs through updated local frontend | PASS35 jobs; categories/locations populated |
| Real Chrome: live-record keyword/salary/Clear | PASS |
| Real Chrome: actual details and signed-out application gate | PASS; no production application submitted |
| Real Chrome: mobile390px | PASS, no page-wide overflow |
| Network-fault regression: Retry/loading/recovery | PASS, simulated connection refusal explicitly separated from live-service passes; recovery reads real API |
| Browser uncaught JavaScript errors |0 in the executed verification flows |
| Existing local backend startup and health | PASS,5000 health200 and database connected; frontend5175 |
| Existing local MongoDB inspection | Read-only counts12 users,25 companies,24 jobs,19 applications;0 duplicate application groups; no records/indexes changed |

The original138-case historical evidence is retained, not asserted as a new complete December live-service run. Integration tests verify actual CRUD persistence, duplicate races, profile isolation, JWT tamper/expiry/algorithm checks, application/interview ownership, matching arithmetic, status/analytics consistency and raw webhook signatures. They are not real Clerk/Cloudinary/email end-to-end evidence.

Final frontend build was rerun after the unavailable-count UI correction and passed915 modules again. Final source whitespace check passed. Existing two environment files match their pre-task SHA256 fingerprints; a scoped scan of Git-eligible source found0 credential-signature matches. Nothing is staged or committed.

Ignored evidence: `.qa/dec02-browser-results.json`, public bundle captures, `.qa/dec02-mobile-live-jobs.png`. The browser check script is `.qa/dec02-browser-check.mjs`. It uses actual public data for four cases; only the fifth explicitly injects a transport failure. No sensitive records or signed resume URLs were captured in report output.

An additional actual Chrome run recorded the deployed request URL as `https://codec-technologies-job-portal-system.onrender.com/api/jobs` and reproduced the timeout. The same run loaded24 preserved local jobs from `http://localhost:5000/api/jobs`; local recommendations, saved jobs and company analytics each rejected anonymous requests401. This is read-only proof, not mocked authentication. Evidence: `.qa/dec02-network-target-proof.json`.

## Not fully verified / blocked

- Live authenticated candidate and recruiter mutation workflows were not rerun against production: no authorized isolated hosted test database/account pair was established. No production data was changed. Full profile, resume, application/status/interview and analytics browser completion therefore remains NOT TESTED for this December release, despite passing isolated backend regression coverage.
- Live Clerk signup/login, real Cloudinary upload/private retrieval, Google OAuth, email delivery, and public webhook ingress were not freshly executed. Previous local evidence remains historical. Credentials and approved nonproduction accounts/recipient addresses must be available before these live checks.
- Hosted health/new-feature routes currently fail404; hosted readiness is not established. Job availability alone cannot certify authentication, private data safety or matching.
- No push, commit, deployment, hosted setting change, production promotion, database mutation, record deletion or index installation was performed during this task.
- OCR, recruiter recovery/revocation, shared production throttling, legacy public-asset migration, backups/retention and cross-browser operational QA remain limitations documented in earlier reports.

## Manual action / deployment sequence

1. Review the local diff. Supply explicit approval before any GitHub push or frontend/backend redeployment.
2. In the intended frontend Vercel project's appropriate environment, manually set `VITE_BACKEND_URL` to the approved compatible HTTPS backend (the supplied jobs service is `https://job-portal-working-server.vercel.app`). Do not include `/api/jobs` or `/api` in this root service URL. Check environment-specific overrides and rebuild; Vite embeds this value at build time. This is a user action because existing values must not be changed automatically.
3. Deploy the matching existing server source to the approved backend project with authorized staging MongoDB and the same Clerk instance. Keep all secret settings server-side. Verify exact `ALLOWED_ORIGINS`, authenticated Cloudinary capabilities and environment names already listed in README. No value is disclosed here.
4. Obtain health200 with database connected; confirm recommendations/bookmarks/analytics are routed and reject anonymous access401 instead of404. Use isolated staging accounts/data for complete candidate/recruiter mutation workflows and persistence checks.
5. Recheck actual built frontend network target, job counts, filters/details, Retry, authentication, profiles, uploads, matching, applications, interviews, analytics and private access in the deployed browser. Do not certify deployment success until executed.

## Exact safe local commands

Existing persistent local application:

```powershell
Set-Location -LiteralPath 'E:/job_portal - Copy/server'
npm run dev:local:all
```

Frontend http://127.0.0.1:5175 ; backend http://127.0.0.1:5000 ; health http://127.0.0.1:5000/health . Reuse the running process rather than starting a duplicate. This launcher uses preserved local MongoDB and disables outbound email; no accounts/jobs are seeded.

Regression commands (each directory is explicit):

```powershell
Set-Location -LiteralPath 'E:/job_portal - Copy/server'
npm test
npm run test:integration
npm run check
Set-Location -LiteralPath 'E:/job_portal - Copy/client'
npm test
npm run lint
npm run build
```

The temporary5177 verification launcher is `.qa/dec02-live-ui.mjs`; it changes only Vite's process-memory define to the public jobs backend and must be used read-only. It is not production configuration or a permanent environment override.
