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
- Bounded public-job recovery: five attempts maximum with backoff, persistent loading feedback and honest errors after exhaustion. Mutations are not automatically retried.

These candidate/recruiter features are implemented in source; public browsing tests do not certify hosted authenticated workflows. **Admin moderation is implemented on the separate admin release branch and is not part of the current production branch.**

## Stack and architecture

React 19, Vite 8, Tailwind CSS 3, React Router and Axios; Node.js, Express 5 and Mongoose/MongoDB Atlas; Clerk, JWT/bcrypt, Cloudinary and PDF.js. See manifests/lockfiles for exact versions.

```text
Browser → React/Vite on Vercel → Express API on Render → MongoDB Atlas
                                   ├─ Clerk
                                   └─ Cloudinary
```

Production API: `https://codec-technologies-job-portal-system.onrender.com`. The recovery release retains this backend and its database configuration. The dedicated internship Vercel backend is not operational and has not replaced Render. Optional Resend notifications require separate configuration and delivery verification.

## Local development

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

Recovery evidence from **9 December 2026**, retained during release consolidation:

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

The saved browser regression config is `server/playwright.startup.config.js`; supply its public `STARTUP_TEST_API` process input explicitly. It runs a local UI with a labelled test-only CORS relay, not an authenticated production write suite.

## Deployment and limitations

Vercel hosts `client` with `npm run build` → `dist`; build-time `VITE_BACKEND_URL` selects Render. MongoDB stores application data; Cloudinary stores uploads. No backend migration or provider/authentication change is included.

**Render initialization latency remains.** After 16 minutes without test traffic, a real request exceeded the unchanged 15-second deadline. Automatic recovery displayed 14 jobs after 26.66 seconds; the next warm API request took 0.30 seconds. No manual Retry or false zero-job heading was observed. Other visitors could keep the service warm; Render startup versus MongoDB time was not separately measured. Bounded recovery does not guarantee always-on hosting.

Hosted authenticated staging checks, admin moderation deployment, Google OAuth, email delivery and Clerk webhook delivery remain separate completion gates. Persistent uniqueness indexes require approved review. Two development-only advisories remain: **critical cross-spawn** Windows command injection and **low minimatch** matcher-cache behavior. The production-only dependency audit reported zero findings at review time; dependencies were not upgraded and no universal security guarantee is claimed.

**Author:** [Priyam Patil](https://github.com/Priyam-Patil) · Full Stack Development Intern — Codec Technologies.
