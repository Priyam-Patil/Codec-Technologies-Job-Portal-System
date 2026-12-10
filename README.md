# InsiderJobs

A MERN recruitment platform built by **Priyam Patil** for the **Codec Technologies Full Stack Development Internship**. Candidates discover roles, maintain profiles and track applications; recruiters manage jobs, applicants and interviews.

**Live:** [insiderjobs-codec-technologies.vercel.app](https://insiderjobs-codec-technologies.vercel.app/) · **Source:** [GitHub](https://github.com/Priyam-Patil/Codec-Technologies-Job-Portal-System)

## Explore the application

Browse jobs without signing in. Search by title/location, filter by category, salary, experience, job type or work mode, then open job details. Candidate features use Clerk sign-in; employer tools use **Recruiter Login**. No public test passwords or automatically granted admin accounts are provided.

The latest verified public dataset contained **14 visible jobs**. Failed requests never substitute mock jobs.

## Features

- Responsive job cards, advanced filters, pagination and detailed descriptions.
- Candidate profiles, professional links, saved jobs and application history/status tracking.
- Cloudinary PDF uploads, PDF.js text extraction, recognized skills and resume improvement suggestions.
- Explainable skill-overlap job matching. Scores are heuristics, not hiring probabilities or a trained ML model; unreadable PDFs fall back to profile skills.
- Recruiter registration/login, owned job creation/editing/visibility and applicant review.
- Application status updates, interviews and database-derived recruitment analytics.
- Server-side authorization, ownership checks and input/file validation.
- Admin job/report moderation, candidate/recruiter suspension and restoration, confirmations and recent decision history, with server-verified Clerk private roles (pending hosted deployment).
- Bounded public-job recovery: five attempts maximum with backoff, persistent loading feedback and honest errors after exhaustion. Mutations are not automatically retried.

These candidate/recruiter features are implemented in source; public browsing tests do not certify hosted authenticated workflows. **This working branch integrates secure admin moderation and content reports. Admin moderation and the light teal/coral refinements are not deployed to production yet.**

## Stack and architecture

React 19, Vite 8, Tailwind CSS 3, React Router and Axios; Node.js, Express 5 and Mongoose/MongoDB Atlas; Clerk, JWT/bcrypt, Cloudinary and PDF.js. See manifests/lockfiles for exact versions.

```text
Browser → React/Vite on Vercel → Express API on Render → MongoDB Atlas
                                   ├─ Clerk
                                   └─ Cloudinary
```

Production API: `https://codec-technologies-job-portal-system.onrender.com`. The recovery release retains this backend and its database configuration. The dedicated internship Vercel backend is not operational and has not replaced Render. Optional Resend notifications require separate configuration and delivery verification.

## Local development

### Verification status (10 December 2026)

Fresh automated checks for the saved integration candidate: frontend unit tests 9/9; backend unit tests 17/17; backend integration tests 34/34 (including recruiter password recovery); backend syntax check 82 files; frontend lint and production build passed. Sample catalog and isolated seed tests passed (25 fictional jobs, dry-run, collision protection and idempotency). These results are local, not hosted acceptance.

The isolated public Playwright catalogue passed on desktop, tablet and mobile with 25 records from local MongoDB. Fresh authenticated browser acceptance, Cloudinary resume/logo delivery, and Resend email delivery remain unverified. Production uses the existing Render API. The publication branch’s admin moderation and password recovery await staging acceptance.

The current source registers 38 explicit API routes (19 GET, 9 POST, 9 PUT, 1 DELETE). See [the endpoint audit](docs/COMPLETE_API_ENDPOINT_AUDIT_2026-12-10.md) for local evidence and provider/hosted limits.

## Internship compliance

See the [final release readiness report](docs/FINAL_RELEASE_READINESS_2026-12-10.md) for the current Preview blocker, fresh local evidence and deployment sequence. For a restricted Vercel Preview, configure a separate MongoDB URI and Clerk application. `ALLOWED_ORIGINS` and `RECRUITER_RESET_ORIGIN` use the assigned frontend origin, and `VITE_BACKEND_URL` uses the verified backend origin. Live storage, mail and webhook checks depend on separate provider configuration.

The publication Preview checks its MongoDB database name, account and restricted role before serving application requests. Preview runtime logs emit sanitized `[insiderjobs-db]` categories for connection failures.

For a separate Render Free staging backend, set `INSIDERJOBS_STAGING=1`. Staging requires verified MongoDB TLS and the exact restricted staging account. It disables Cloudinary uploads and resume links. Compare the service's outbound CIDRs with the existing Atlas access list before supplying credentials. See the [staging setup](docs/FINAL_RELEASE_READINESS_2026-12-10.md#render-free-staging-setup).

| Requirement | Source status | Verification status |
|---|---|---|
| Job listings and applications | Implemented | Local API/unit evidence; new sample catalog browser run incomplete |
| Resume parsing and matching | Implemented | Local parser/matching tests; live Cloudinary upload not verified |
| Candidate dashboard | Implemented | Prior local browser evidence retained; fresh hosted acceptance incomplete |
| Recruiter dashboard | Implemented | Prior local browser evidence retained; fresh hosted acceptance incomplete |
| Admin moderation | Implemented on this integration branch | Local API security/integration tests pass; production deployment pending |
| MERN stack | React, Express, Node.js, MongoDB/Mongoose | Source and build verified |
| LinkedIn API profile import | Optional add-on, not implemented | No LinkedIn API integration claimed |

The original internship attachment was not available for exact wording; this matrix uses the supplied requirements.

Use Node.js 24+, npm and authorized MongoDB/Clerk/Cloudinary configuration, respecting manifest engine requirements. Preserve existing environment files; configure new installations privately and never copy another project's credentials.

```bash
git clone https://github.com/Priyam-Patil/Codec-Technologies-Job-Portal-System.git
cd Codec-Technologies-Job-Portal-System
npm ci --prefix server
npm ci --prefix client
cd server
npm run dev:local:all
```

Configured local mode starts the frontend at `http://127.0.0.1:5175` and API at `http://127.0.0.1:5000`. Frontend settings: `VITE_BACKEND_URL`, `VITE_CLERK_PUBLISHABLE_KEY`. Backend settings include `MONGODB_URI`, `JWT_SECRET`, Clerk keys and Cloudinary credentials. Keep secrets server-side and out of Git. This release changes no environment files or hosted variables.

## Verification

Production recovery evidence from **9 December 2026**, retained during release consolidation (separate from the current working-branch checks):

| Scope | Actual result |
|---|---|
| Production browser checks | **26 passed**: 24 desktop/mobile public cases, post-idle load and warm reload |
| Controlled checks on deployed UI | **4 passed** with browser-injected failures/delays and real upstream successes |
| Exact release-source frontend tests | **8 passed** |
| Lint and production build | **Passed**, 915 modules |

Public cases cover 14 actual jobs, search, filters, pagination, details and layout. Controlled tests are not provider cold-start passes. No production records were written. See [release consolidation and verification](docs/FINAL_RELEASE_CONSOLIDATION_2026-12-10.md) for verification scope, advisory review and remaining gates.

```bash
cd client
npm test
npm run lint
npm run build
```

**Current working-branch checks (10 December 2026):** 9 frontend unit tests, 17 backend unit tests and 33 isolated API integration tests passed; lint/build passed. Consolidated local browser evidence covers 59 passing cases: 52 real-service local and 7 controlled failure/startup cases, including corrected targeted reruns. Full and production-only dependency audits reported zero findings for both packages. These results do not certify hosted authenticated functionality.

Current-branch verification and staging gates are documented in [final integration review](docs/FINAL_POLISH_VERIFICATION_2026-12-10.md). Local browser screenshots use disposable demo data, not production vacancies.

The saved browser regression config is `server/playwright.startup.config.js`; supply its public `STARTUP_TEST_API` process input explicitly. It runs a local UI with a labelled test-only CORS relay, not an authenticated production write suite.

## Deployment and limitations

Vercel hosts `client` with `npm run build` → `dist`; build-time `VITE_BACKEND_URL` selects Render. MongoDB stores application data; Cloudinary stores uploads. No backend migration or provider/authentication change is included.

**Render initialization latency remains.** After 16 minutes without test traffic, a real request exceeded the unchanged 15-second deadline. Automatic recovery displayed 14 jobs after 26.66 seconds; the next warm API request took 0.30 seconds. No manual Retry or false zero-job heading was observed. Other visitors could keep the service warm; Render startup versus MongoDB time was not separately measured. Bounded recovery does not guarantee always-on hosting.

Hosted authenticated staging checks and admin deployment remain mandatory completion gates. Google OAuth, email delivery and Clerk webhook delivery remain unverified integrations; LinkedIn API import is an optional enhancement and is not implemented. Persistent uniqueness indexes require approved review. This working branch patches cross-spawn/minimatch development dependencies and pins the MongoDB driver to 7.8.0 without a major upgrade. Full and production-only audits of both packages reported zero findings on 10 December 2026; that is a point-in-time audit, not a security guarantee.

See [before/after visuals and release evidence](docs/FINAL_POLISH_VERIFICATION_2026-12-10.md) and [admin/configuration instructions](docs/ADMIN_AND_INTEGRATION_SETUP.md). No production promotion, backend migration or hosted configuration change has been performed. See the [complete API inventory](docs/COMPLETE_API_ENDPOINT_AUDIT_2026-12-10.md) and [resumable implementation progress](docs/IMPLEMENTATION_PROGRESS.md).

**Author:** [Priyam Patil](https://github.com/Priyam-Patil) · Full Stack Development Intern — Codec Technologies.
