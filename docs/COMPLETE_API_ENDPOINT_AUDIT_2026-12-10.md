# Complete API endpoint audit — 10 December 2026

Render staging follow-up: the existing 38 routes and acceptance totals are unchanged. With `INSIDERJOBS_STAGING=1`, resume upload and company logo registration return `503 STORAGE_UNAVAILABLE`, and resume links are unavailable. A targeted regression verifies that uploads cannot reach Cloudinary in this mode, even if credential variables exist. Hosted Render acceptance awaits network and database verification.

**Scope:** source and runtime registry, frontend consumers, isolated positive/negative integration evidence and separate hosted limitations. Historical November audit is preserved.

**36 explicit endpoints; 36 exercised locally; 31 pass local core acceptance; 5 partial external acceptance; 0 remaining executed failures; 0 unexecuted endpoints.**

This is **not 100% production or provider verification**. Identity/selected storage transports are substituted in API integration tests; real Clerk/Cloudinary browser evidence is separate. An anonymous 401/403 proves protection only. No production mutation tests were run.

The runtime Express router stack (including nested router layers) matches source method counts. All five existing router files and app mounts were inspected; there are no additional nested source routers in this release. Automatic HEAD behavior and CORS OPTIONS are middleware/Express behavior, not additional declared business routes. No PATCH route is implemented; unexpected PATCH returns 404 in local regression testing.

## Coverage summary

| Method/path | Local HTTP statuses | Core result | Remaining external issue |
|---|---|---|---|
| `PUT /api/admin/accounts/:kind/:id/moderation` | 200, 400, 401, 403, 404 | PASS (local) | Hosted authentication acceptance separate |
| `GET /api/admin/accounts/:kind` | 200, 400, 401, 403 | PASS (local) | Hosted authentication acceptance separate |
| `PUT /api/admin/jobs/:id/moderation` | 200, 400, 401, 403, 404 | PASS (local) | Hosted authentication acceptance separate |
| `GET /api/admin/jobs` | 200, 400, 401, 403, 503 | PASS (local) | Hosted authentication acceptance separate |
| `PUT /api/admin/reports/:id` | 200, 400, 401, 403, 404 | PASS (local) | Hosted authentication acceptance separate |
| `GET /api/admin/reports` | 200, 400, 401, 403 | PASS (local) | Hosted authentication acceptance separate |
| `GET /api/admin/statistics` | 200, 401, 403 | PASS (local) | Hosted authentication acceptance separate |
| `GET /api/company/analytics` | 200, 401 | PASS (local) | Hosted authentication acceptance separate |
| `GET /api/company/applicants` | 200, 401 | PASS (local) | Hosted authentication acceptance separate |
| `GET /api/company/applications/:id/resume` | 200, 400, 401, 404 | PASS (local) | Hosted authentication acceptance separate |
| `PUT /api/company/change-status` | 200, 400, 401, 404 | PARTIAL | Status persistence verified; real status email delivery not verified. |
| `PUT /api/company/change-visibility` | 200, 400, 401, 404 | PASS (local) | Hosted authentication acceptance separate |
| `GET /api/company/company` | 200, 401 | PASS (local) | Hosted authentication acceptance separate |
| `PUT /api/company/interviews/:id` | 200, 400, 401, 404 | PARTIAL | Interview persistence verified; real interview email delivery not verified. |
| `PUT /api/company/jobs/:id` | 200, 400, 401, 404 | PASS (local) | Hosted authentication acceptance separate |
| `GET /api/company/list-jobs` | 200, 401, 403 | PASS (local) | Hosted authentication acceptance separate |
| `POST /api/company/login` | 200, 400, 401, 403 | PASS (local) | Hosted authentication acceptance separate |
| `POST /api/company/post-job` | 201, 400, 401 | PASS (local) | Hosted authentication acceptance separate |
| `POST /api/company/register` | 201, 400, 409, 413 | PARTIAL | Logo upload transport stubbed in fresh API tests; no fresh real-provider recruiter signup browser case. |
| `POST /api/jobs/:id/report` | 200, 400, 401, 404 | PASS (local) | Hosted authentication acceptance separate |
| `GET /api/jobs/:id` | 200, 400, 404 | PASS (local) | Hosted authentication acceptance separate |
| `GET /api/jobs` | 200, 500 | PASS (local) | Hosted authentication acceptance separate |
| `GET /api/users/applications` | 200, 401 | PASS (local) | Hosted authentication acceptance separate |
| `POST /api/users/apply` | 201, 400, 401, 404, 409 | PARTIAL | Application persistence verified; real submission email delivery not verified. |
| `PUT /api/users/profile` | 200, 400, 401 | PASS (local) | Hosted authentication acceptance separate |
| `GET /api/users/recommendations` | 200, 400, 401, 404 | PASS (local) | Hosted authentication acceptance separate |
| `GET /api/users/resume` | 200, 401, 404 | PASS (local) | Hosted authentication acceptance separate |
| `DELETE /api/users/saved-jobs/:id` | 200, 400, 401 | PASS (local) | Hosted authentication acceptance separate |
| `PUT /api/users/saved-jobs/:id` | 200, 400, 401, 404 | PASS (local) | Hosted authentication acceptance separate |
| `GET /api/users/saved-jobs` | 200, 401 | PASS (local) | Hosted authentication acceptance separate |
| `POST /api/users/update-resume` | 200, 400, 401, 413, 429, 500 | PASS (local) | Hosted authentication acceptance separate |
| `GET /api/users/user` | 200, 401, 403 | PASS (local) | Hosted authentication acceptance separate |
| `GET /debug-sentry` | 404, 500 | PASS (local) | Hosted authentication acceptance separate |
| `GET /` | 200 | PASS (local) | Hosted authentication acceptance separate |
| `GET /health` | 200 | PASS (local) | Hosted authentication acceptance separate |
| `POST /webhooks` | 200, 400 | PARTIAL | Real Clerk webhook delivery not verified; signed local lifecycle/signature tests passed. |

## Endpoint contracts and frontend integration

The following controller/middleware and request contracts are checked against current source. JSON fields listed are actual response fields. HTTP status evidence contains no payloads, credentials or private signed URLs.

### `PUT /api/admin/accounts/:kind/:id/moderation`

- **Purpose:** Suspend/restore account access.
- **Source/controller:** `server/routes/adminRoutes.js` → `server/controllers/adminController.js` / `moderateAccount`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectUser → server private-role lookup on every request.
- **Authentication / allowed roles:** Admin Clerk private role.
- **Parameters/body:** kind; candidate string ID or recruiter ObjectId; status Active/Suspended; reason; confirm true.
- **Expected response:** 200 success/account; 400/403/404/503.
- **Database/side effects:** Atomic account decision/history; prevent self/peer admin suspension; recheck subsequent API access.
- **Frontend:** Admin.jsx.
- **Evidence/result:** `tests/integration/admin.test.js`; HTTP 200, 400, 401, 403, 404; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `GET /api/admin/accounts/:kind`

- **Purpose:** Paginated account access review.
- **Source/controller:** `server/routes/adminRoutes.js` → `server/controllers/adminController.js` / `listAccounts`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectUser → server private-role lookup on every request.
- **Authentication / allowed roles:** Admin Clerk private role.
- **Parameters/body:** kind candidates/recruiters; page; status Active/Suspended.
- **Expected response:** 200 accounts/page/total/pages; 400 invalid.
- **Database/side effects:** Read selected User/Company moderation fields; omit passwords/resumes/email.
- **Frontend:** Admin.jsx.
- **Evidence/result:** `tests/integration/admin.test.js`; HTTP 200, 400, 401, 403; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `PUT /api/admin/jobs/:id/moderation`

- **Purpose:** Block/restore a listing.
- **Source/controller:** `server/routes/adminRoutes.js` → `server/controllers/adminController.js` / `moderateJob`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectUser → server private-role lookup on every request.
- **Authentication / allowed roles:** Admin Clerk private role.
- **Parameters/body:** id: job ObjectId; status Approved/Blocked; reason; UI confirmation.
- **Expected response:** 200 success/job; 400 invalid; 404 missing.
- **Database/side effects:** Atomic Job decision/actor/time and latest-50 history; preserve recruiter visibility.
- **Frontend:** Admin.jsx.
- **Evidence/result:** `tests/integration/admin.test.js`; HTTP 200, 400, 401, 403, 404; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `GET /api/admin/jobs`

- **Purpose:** Paginated job moderation review.
- **Source/controller:** `server/routes/adminRoutes.js` → `server/controllers/adminController.js` / `listJobs`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectUser → server private-role lookup on every request.
- **Authentication / allowed roles:** Admin Clerk private role.
- **Parameters/body:** page positive integer; status Approved/Blocked optional.
- **Expected response:** 200 jobs/page/total/pages; 400 invalid filters.
- **Database/side effects:** Read restricted job/company fields and recent decisions.
- **Frontend:** Admin.jsx.
- **Evidence/result:** `tests/integration/admin.test.js`; HTTP 200, 400, 401, 403, 503; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `PUT /api/admin/reports/:id`

- **Purpose:** Resolve/dismiss a report.
- **Source/controller:** `server/routes/adminRoutes.js` → `server/controllers/adminController.js` / `reviewReport`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectUser → server private-role lookup on every request.
- **Authentication / allowed roles:** Admin Clerk private role.
- **Parameters/body:** id: report ObjectId; status Resolved/Dismissed; resolution; UI confirmation.
- **Expected response:** 200 success/report; 400/404.
- **Database/side effects:** Persist report resolution, reviewing actor/time.
- **Frontend:** Admin.jsx.
- **Evidence/result:** `tests/integration/admin.test.js`; HTTP 200, 400, 401, 403, 404; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `GET /api/admin/reports`

- **Purpose:** Paginated content report review.
- **Source/controller:** `server/routes/adminRoutes.js` → `server/controllers/adminController.js` / `listReports`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectUser → server private-role lookup on every request.
- **Authentication / allowed roles:** Admin Clerk private role.
- **Parameters/body:** page; optional status Open/Resolved/Dismissed.
- **Expected response:** 200 reports/page/total/pages; 400 invalid.
- **Database/side effects:** Read JobReport and job summary; reporter identity omitted.
- **Frontend:** Admin.jsx.
- **Evidence/result:** `tests/integration/admin.test.js`; HTTP 200, 400, 401, 403; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `GET /api/admin/statistics`

- **Purpose:** Platform aggregate oversight.
- **Source/controller:** `server/routes/adminRoutes.js` → `server/controllers/adminController.js` / `statistics`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectUser → server private-role lookup on every request.
- **Authentication / allowed roles:** Admin Clerk private role.
- **Parameters/body:** verified Clerk private role admin.
- **Expected response:** 200 success/statistics; 401/403/503.
- **Database/side effects:** Count Job/User/Company/Application/JobReport; no private resume listing.
- **Frontend:** Admin.jsx.
- **Evidence/result:** `tests/integration/admin.test.js`; HTTP 200, 401, 403; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `GET /api/company/analytics`

- **Purpose:** Recruitment statistics/charts.
- **Source/controller:** `server/routes/companyRoutes.js` → `server/controllers/companyController.js` / `analytics`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectCompany (JWT algorithm/identity/suspension/ownership).
- **Authentication / allowed roles:** Recruiter HS256 JWT.
- **Parameters/body:** recruiter token.
- **Expected response:** 200 success/analytics.
- **Database/side effects:** Owned jobs/application aggregates; active excludes blocked jobs.
- **Frontend:** Analytics.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 401; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `GET /api/company/applicants`

- **Purpose:** Review owned applications.
- **Source/controller:** `server/routes/companyRoutes.js` → `server/controllers/companyController.js` / `getCompanyJobApplicants`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectCompany (JWT algorithm/identity/suspension/ownership).
- **Authentication / allowed roles:** Recruiter HS256 JWT.
- **Parameters/body:** recruiter token.
- **Expected response:** 200 success/applications; other companies are excluded.
- **Database/side effects:** Read owned JobApplication; restricted User/Job population; resume marker only.
- **Frontend:** ViewApplications.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 401; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `GET /api/company/applications/:id/resume`

- **Purpose:** Authorized applicant resume link.
- **Source/controller:** `server/routes/companyRoutes.js` → `server/controllers/companyController.js` / `applicantResume`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectCompany (JWT algorithm/identity/suspension/ownership).
- **Authentication / allowed roles:** Recruiter HS256 JWT.
- **Parameters/body:** id: application ObjectId.
- **Expected response:** 200 success/url; 400 invalid; 404 missing/not owned/no resume.
- **Database/side effects:** Check application ownership; read candidate; sign private resume URL.
- **Frontend:** ViewApplications.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 400, 401, 404; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `PUT /api/company/change-status`

- **Purpose:** Review an application.
- **Source/controller:** `server/routes/companyRoutes.js` → `server/controllers/companyController.js` / `ChangeJobApplicationsStatus`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectCompany (JWT algorithm/identity/suspension/ownership).
- **Authentication / allowed roles:** Recruiter HS256 JWT.
- **Parameters/body:** body id: application ObjectId; status Pending/Accepted/Rejected.
- **Expected response:** 200 success/application or unchanged; notification status; 400/404.
- **Database/side effects:** Update owned JobApplication; optional best-effort email.
- **Frontend:** ViewApplications.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 400, 401, 404; PARTIAL — external acceptance pending.
- **Remaining issue:** Status persistence verified; real status email delivery not verified.

### `PUT /api/company/change-visibility`

- **Purpose:** Toggle an owned job.
- **Source/controller:** `server/routes/companyRoutes.js` → `server/controllers/companyController.js` / `changeVisibility`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectCompany (JWT algorithm/identity/suspension/ownership).
- **Authentication / allowed roles:** Recruiter HS256 JWT.
- **Parameters/body:** body id: job ObjectId.
- **Expected response:** 200 success/job; 400 invalid; 404 unavailable/not owned.
- **Database/side effects:** Atomic owned Job visibility toggle; moderation unchanged.
- **Frontend:** ManageJobs.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 400, 401, 404; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `GET /api/company/company`

- **Purpose:** Current recruiter identity.
- **Source/controller:** `server/routes/companyRoutes.js` → `server/controllers/companyController.js` / `getCompanyData`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectCompany (JWT algorithm/identity/suspension/ownership).
- **Authentication / allowed roles:** Recruiter HS256 JWT.
- **Parameters/body:** token header or Bearer JWT.
- **Expected response:** 200 success/company; 401 invalid session; 403 suspended.
- **Database/side effects:** Read only authenticated Company; exclude password.
- **Frontend:** AppContext.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 401; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `PUT /api/company/interviews/:id`

- **Purpose:** Schedule/update an interview.
- **Source/controller:** `server/routes/companyRoutes.js` → `server/controllers/companyController.js` / `scheduleInterview`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectCompany (JWT algorithm/identity/suspension/ownership).
- **Authentication / allowed roles:** Recruiter HS256 JWT.
- **Parameters/body:** id: application ObjectId; scheduledAt with timezone; meetingDetails; status Scheduled/Completed/Cancelled.
- **Expected response:** 200 success/application/notification; 400 invalid/past schedule; 404 not owned.
- **Database/side effects:** Update owned application's interview; optional email.
- **Frontend:** InterviewForm.jsx via ViewApplications.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 400, 401, 404; PARTIAL — external acceptance pending.
- **Remaining issue:** Interview persistence verified; real interview email delivery not verified.

### `PUT /api/company/jobs/:id`

- **Purpose:** Edit an owned job.
- **Source/controller:** `server/routes/companyRoutes.js` → `server/controllers/companyController.js` / `editJob`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectCompany (JWT algorithm/identity/suspension/ownership).
- **Authentication / allowed roles:** Recruiter HS256 JWT.
- **Parameters/body:** id: job ObjectId; partial valid job fields.
- **Expected response:** 200 success/job; 400 validation; 404 unavailable/not owned.
- **Database/side effects:** Update owned Job; cannot override independent moderation.
- **Frontend:** EditJob.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 400, 401, 404; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `GET /api/company/list-jobs`

- **Purpose:** Owned jobs with applicant totals.
- **Source/controller:** `server/routes/companyRoutes.js` → `server/controllers/companyController.js` / `getCompanyPostedJobs`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectCompany (JWT algorithm/identity/suspension/ownership).
- **Authentication / allowed roles:** Recruiter HS256 JWT.
- **Parameters/body:** recruiter token.
- **Expected response:** 200 success/jobsData.
- **Database/side effects:** Owned Job reads; application aggregation.
- **Frontend:** ManageJobs.jsx; EditJob.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 401, 403; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `POST /api/company/login`

- **Purpose:** Recruiter login.
- **Source/controller:** `server/routes/companyRoutes.js` → `server/controllers/companyController.js` / `loginCompany`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; public route; 15 logins/15 min per IP.
- **Authentication / allowed roles:** Public.
- **Parameters/body:** email; password.
- **Expected response:** 200 company/token; 400 malformed; 401 invalid; 403 suspended; 429 throttled.
- **Database/side effects:** Read Company; bcrypt verification; sign HS256 JWT.
- **Frontend:** RecruiterLogin.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 400, 401, 403; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `POST /api/company/post-job`

- **Purpose:** Create owned job.
- **Source/controller:** `server/routes/companyRoutes.js` → `server/controllers/companyController.js` / `postJob`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectCompany (JWT algorithm/identity/suspension/ownership).
- **Authentication / allowed roles:** Recruiter HS256 JWT.
- **Parameters/body:** title/description/location/category/level/salary; optional jobType/workMode.
- **Expected response:** 201 success/job; 400 validation.
- **Database/side effects:** Create sanitized Job with companyId from verified JWT, not body.
- **Frontend:** AddJob.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 201, 400, 401; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `POST /api/company/register`

- **Purpose:** Recruiter registration.
- **Source/controller:** `server/routes/companyRoutes.js` → `server/controllers/companyController.js` / `registerCompany`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; public route; 10 registrations/15 min; upload.single(image), max 5 MB.
- **Authentication / allowed roles:** Public.
- **Parameters/body:** multipart name/email/password/image; PNG/JPEG/WebP; max 5 MB.
- **Expected response:** 201 company/token; 400 invalid; 409 duplicate; 413 oversized.
- **Database/side effects:** Cloudinary logo upload; bcrypt hash; create Company.
- **Frontend:** RecruiterLogin.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 201, 400, 409, 413; PARTIAL — external acceptance pending.
- **Remaining issue:** Logo upload transport stubbed in fresh API tests; no fresh real-provider recruiter signup browser case.

### `POST /api/jobs/:id/report`

- **Purpose:** Report a visible job.
- **Source/controller:** `server/routes/jobRoutes.js` → `server/controllers/adminController.js` / `reportJob`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectUser (includes account-suspension check); 10 reports/min per identity.
- **Authentication / allowed roles:** Candidate Clerk session.
- **Parameters/body:** id: job ObjectId; body reason.
- **Expected response:** 200 success/message; 400 invalid; 404 unavailable.
- **Database/side effects:** Upsert JobReport scoped to verified reporter; unique index handles concurrency.
- **Frontend:** ApplyJob.jsx.
- **Evidence/result:** `tests/integration/admin.test.js`; HTTP 200, 400, 401, 404; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `GET /api/jobs/:id`

- **Purpose:** Visible job details.
- **Source/controller:** `server/routes/jobRoutes.js` → `server/controllers/jobController.js` / `getJobById`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectCompany (JWT algorithm/identity/suspension/ownership).
- **Authentication / allowed roles:** Recruiter HS256 JWT.
- **Parameters/body:** id: job ObjectId.
- **Expected response:** 200 success/job; 400 invalid ID; 404 missing/hidden/blocked.
- **Database/side effects:** Read Job and public Company fields.
- **Frontend:** ApplyJob.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 400, 404; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `GET /api/jobs`

- **Purpose:** Browse visible unblocked jobs.
- **Source/controller:** `server/routes/jobRoutes.js` → `server/controllers/jobController.js` / `getJobs`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectCompany (JWT algorithm/identity/suspension/ownership).
- **Authentication / allowed roles:** Recruiter HS256 JWT.
- **Parameters/body:** No server search contract; filters run client-side.
- **Expected response:** 200 success/jobs; safe 500.
- **Database/side effects:** Read Job and company name/image; no record writes.
- **Frontend:** AppContext.jsx → lib/jobs.js; JobListing.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 500; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `GET /api/users/applications`

- **Purpose:** Track applications/interviews.
- **Source/controller:** `server/routes/userRoutes.js` → `server/controllers/userController.js` / `getUserJobApplications`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectUser (includes account-suspension check).
- **Authentication / allowed roles:** Candidate Clerk session.
- **Parameters/body:** verified Clerk session; caller-supplied userId ignored.
- **Expected response:** 200 success/applications.
- **Database/side effects:** Read only verified candidate's applications; populate public company/job data.
- **Frontend:** AppContext.jsx; Applications.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 401; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `POST /api/users/apply`

- **Purpose:** Submit one application.
- **Source/controller:** `server/routes/userRoutes.js` → `server/controllers/userController.js` / `applyForJob`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectUser (includes account-suspension check).
- **Authentication / allowed roles:** Candidate Clerk session.
- **Parameters/body:** body jobId; existing candidate resume required.
- **Expected response:** 201 success/message/notification; 400/404/409.
- **Database/side effects:** Read own User/visible Job; create JobApplication; optional email; unique index required for concurrency.
- **Frontend:** ApplyJob.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 201, 400, 401, 404, 409; PARTIAL — external acceptance pending.
- **Remaining issue:** Application persistence verified; real submission email delivery not verified.

### `PUT /api/users/profile`

- **Purpose:** Update candidate profile.
- **Source/controller:** `server/routes/userRoutes.js` → `server/controllers/userController.js` / `updateProfile`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectUser (includes account-suspension check).
- **Authentication / allowed roles:** Candidate Clerk session.
- **Parameters/body:** skills array; education; experience; github; linkedin; portfolio.
- **Expected response:** 200 success/user; 400 invalid; identity fields ignored.
- **Database/side effects:** Update only allowed fields of verified User; names/email remain Clerk-managed.
- **Frontend:** CandidateHub.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 400, 401; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `GET /api/users/recommendations`

- **Purpose:** Skill overlap ranking/comparison.
- **Source/controller:** `server/routes/userRoutes.js` → `server/controllers/userController.js` / `recommendations`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectUser (includes account-suspension check).
- **Authentication / allowed roles:** Candidate Clerk session.
- **Parameters/body:** optional query jobId: visible job ObjectId.
- **Expected response:** 200 skills/analysis/recommendations/comparison/fallback; 400/404 invalid comparison.
- **Database/side effects:** May bootstrap User; read jobs/applications; exclude applied/blocked jobs; no stored fake scores.
- **Frontend:** CandidateHub.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 400, 401, 404; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `GET /api/users/resume`

- **Purpose:** Candidate private resume access.
- **Source/controller:** `server/routes/userRoutes.js` → `server/controllers/userController.js` / `getResume`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectUser (includes account-suspension check).
- **Authentication / allowed roles:** Candidate Clerk session.
- **Parameters/body:** verified Clerk session.
- **Expected response:** 200 success/url; 404 no resume.
- **Database/side effects:** May bootstrap profile; generate expiring URL for private assets; legacy handling retained.
- **Frontend:** Applications.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 401, 404; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `DELETE /api/users/saved-jobs/:id`

- **Purpose:** Remove a bookmark.
- **Source/controller:** `server/routes/userRoutes.js` → `server/controllers/userController.js` / `removeSavedJob`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectUser (includes account-suspension check).
- **Authentication / allowed roles:** Candidate Clerk session.
- **Parameters/body:** id: job ObjectId.
- **Expected response:** 200 success/message; 400 invalid ID; removal idempotent.
- **Database/side effects:** User pull only from verified candidate; may bootstrap profile.
- **Frontend:** AppContext.jsx via JobCard.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 400, 401; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `PUT /api/users/saved-jobs/:id`

- **Purpose:** Bookmark a visible job.
- **Source/controller:** `server/routes/userRoutes.js` → `server/controllers/userController.js` / `saveJob`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectUser (includes account-suspension check).
- **Authentication / allowed roles:** Candidate Clerk session.
- **Parameters/body:** id: job ObjectId.
- **Expected response:** 200 success/message; 400/404.
- **Database/side effects:** User addToSet for verified candidate; no duplicate bookmark.
- **Frontend:** AppContext.jsx via JobCard.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 400, 401, 404; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `GET /api/users/saved-jobs`

- **Purpose:** Read candidate shortlist.
- **Source/controller:** `server/routes/userRoutes.js` → `server/controllers/userController.js` / `getSavedJobs`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectUser (includes account-suspension check).
- **Authentication / allowed roles:** Candidate Clerk session.
- **Parameters/body:** verified Clerk session.
- **Expected response:** 200 success/jobs.
- **Database/side effects:** May bootstrap User; populate only visible/unblocked jobs.
- **Frontend:** AppContext.jsx; CandidateHub.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 401; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `POST /api/users/update-resume`

- **Purpose:** Upload and analyze resume.
- **Source/controller:** `server/routes/userRoutes.js` → `server/controllers/userController.js` / `updateUserResume`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectUser (includes account-suspension check); 5 uploads/min per identity; upload.single(resume), max 5 MB.
- **Authentication / allowed roles:** Candidate Clerk session.
- **Parameters/body:** multipart resume; PDF; max 5 MB; max 20 pages for text analysis.
- **Expected response:** 200 analysis/processingStatus/user; 400/413/422; safe storage failure.
- **Database/side effects:** Validate/parse PDF.js; authenticated Cloudinary upload; persist metadata/skills, not raw text.
- **Frontend:** Applications.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 400, 401, 413, 429, 500; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `GET /api/users/user`

- **Purpose:** Candidate profile and bootstrap.
- **Source/controller:** `server/routes/userRoutes.js` → `server/controllers/userController.js` / `getUserData`.
- **Middleware:** securityHeaders; CORS; JSON limit 256 KB; API readiness; API rateLimit 180/min; protectUser (includes account-suspension check).
- **Authentication / allowed roles:** Candidate Clerk session.
- **Parameters/body:** verified Clerk session.
- **Expected response:** 200 success/user; 401; 403 suspended; bootstrap may fail safely.
- **Database/side effects:** May create missing profile via verified Clerk identity; NOT a pure read.
- **Frontend:** AppContext.jsx.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 401, 403; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `GET /debug-sentry`

- **Purpose:** Development-only telemetry probe.
- **Source/controller:** `server/app.js` → `server/app.js` / `inline /debug-sentry`.
- **Middleware:** securityHeaders; CORS; optional database readiness connector.
- **Authentication / allowed roles:** Public.
- **Parameters/body:** NODE_ENV development.
- **Expected response:** 404 outside development; sanitized 500 in development.
- **Database/side effects:** No records; deliberate error; optional telemetry.
- **Frontend:** Developer diagnostics; no React consumer.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 404, 500; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `GET /`

- **Purpose:** Legacy service root.
- **Source/controller:** `server/app.js` → `server/app.js` / `inline /`.
- **Middleware:** securityHeaders; CORS; optional database readiness connector.
- **Authentication / allowed roles:** Public.
- **Parameters/body:** none.
- **Expected response:** text API Working.
- **Database/side effects:** No database operation.
- **Frontend:** Infrastructure; no React consumer.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `GET /health`

- **Purpose:** Database-aware readiness.
- **Source/controller:** `server/app.js` → `server/app.js` / `inline /health`.
- **Middleware:** securityHeaders; CORS; optional database readiness connector.
- **Authentication / allowed roles:** Public.
- **Parameters/body:** none.
- **Expected response:** success; service; database; 200 or 503.
- **Database/side effects:** Read Mongoose connection state.
- **Frontend:** Infrastructure; verify-api-compatibility.js.
- **Evidence/result:** `tests/integration/api.test.js; tests/network.test.js (unavailable DB)`; HTTP 200; PASS — local core acceptance.
- **Remaining issue:** No remaining local defect found in executed acceptance cases; hosted authenticated acceptance remains separate.

### `POST /webhooks`

- **Purpose:** Clerk identity synchronization.
- **Source/controller:** `server/app.js` → `server/controllers/webhooks.js` / `clerkWebhooks`.
- **Middleware:** securityHeaders; CORS; raw body limit 256 KB.
- **Authentication / allowed roles:** Svix signature.
- **Parameters/body:** raw signed JSON; svix-id; svix-timestamp; svix-signature.
- **Expected response:** 200 success; invalid signatures/events 400.
- **Database/side effects:** User upsert/update/delete; unrelated profile fields preserved.
- **Frontend:** Clerk/Svix provider; no React consumer.
- **Evidence/result:** `tests/integration/api.test.js`; HTTP 200, 400; PARTIAL — external acceptance pending.
- **Remaining issue:** Real Clerk webhook delivery not verified; signed local lifecycle/signature tests passed.

## Safety and feature boundaries

- Authenticated GET `/api/users/user`, `/resume`, `/saved-jobs`, `/recommendations` can bootstrap a missing candidate profile. They are **not assumed non-mutating** and were not called with genuine production identities.
- Candidate signup/signin uses Clerk SDK/provider endpoints, not invented Express candidate-registration endpoints. Admin login reuses Clerk with a server-side private-role check.
- Search, categories, salary, experience, job type, work mode and pagination use actual jobs in React; no separate server search endpoint is advertised.
- PDF parsing, skill extraction and analysis occur during `/api/users/update-resume`; ranking/comparison is `/api/users/recommendations`. No external LLM or fake AI endpoint exists.
- Notifications are hooks in application/status/interview handlers, not a standalone email API. Storage is Cloudinary behind resume/registration handlers. Google OAuth and LinkedIn API import are not extra Express endpoints.
- Public production jobs/details/health and 11 anonymous contracts passed read-only checks. Production admin statistics returns 404 because that source is not deployed. Hosted authenticated and delivery verification remain blocked until approved staging isolation/configuration.
- Concurrency guarantees for applications/reports depend on reviewed unique indexes; disposable tests initialize them. No persistent database index or record was changed.

## Reproduce

```bash
cd server
npm run build
node scripts/export-api-audit.js
npm test
npm run test:integration
```

The machine-readable [endpoint reference](API_ENDPOINT_REFERENCE_2026-12-10.json) contains every requested inventory field. See [release verification](FINAL_POLISH_VERIFICATION_2026-12-10.md) and [staging gate](STAGING_ACCEPTANCE_GATE_2026-12-10.md).

## Fresh local HTTP acceptance — 10 December 2026

The following table supersedes the historical 36-route counts above. Source and Express runtime register 38 explicit routes (19 GET, 9 POST, 9 PUT, 1 DELETE). Observed statuses combine the fresh API and admin integration suites against disposable MongoDB. Clerk identity and selected provider transports are substituted. Authorized business success and denial cases are distinct. All hosted rows are blocked on Preview access/database readiness.

| Method | Endpoint | Required role | Expected result | Actual HTTP status | Local status | Hosted Preview status | Remaining issue |
|---|---|---|---|---|---|---|---|
| PUT | $(System.Management.Automation.OrderedHashtable.path) | Admin Clerk private role | 200 success/account; 400/403/404/503 | 200, 400, 401, 403, 404 | PASS | BLOCKED | Hosted acceptance pending |
| GET | $(System.Management.Automation.OrderedHashtable.path) | Admin Clerk private role | 200 accounts/page/total/pages; 400 invalid | 200, 400, 401, 403 | PASS | BLOCKED | Hosted acceptance pending |
| PUT | $(System.Management.Automation.OrderedHashtable.path) | Admin Clerk private role | 200 success/job; 400 invalid; 404 missing | 200, 400, 401, 403, 404 | PASS | BLOCKED | Hosted acceptance pending |
| GET | $(System.Management.Automation.OrderedHashtable.path) | Admin Clerk private role | 200 jobs/page/total/pages; 400 invalid filters | 200, 400, 401, 403, 503 | PASS | BLOCKED | Hosted acceptance pending |
| PUT | $(System.Management.Automation.OrderedHashtable.path) | Admin Clerk private role | 200 success/report; 400/404 | 200, 400, 401, 403, 404 | PASS | BLOCKED | Hosted acceptance pending |
| GET | $(System.Management.Automation.OrderedHashtable.path) | Admin Clerk private role | 200 reports/page/total/pages; 400 invalid | 200, 400, 401, 403 | PASS | BLOCKED | Hosted acceptance pending |
| GET | $(System.Management.Automation.OrderedHashtable.path) | Admin Clerk private role | 200 success/statistics; 401/403/503 | 200, 401, 403 | PASS | BLOCKED | Hosted acceptance pending |
| GET | $(System.Management.Automation.OrderedHashtable.path) | Recruiter HS256 JWT | 200 success/analytics | 200, 401 | PASS | BLOCKED | Hosted acceptance pending |
| GET | $(System.Management.Automation.OrderedHashtable.path) | Recruiter HS256 JWT | 200 success/applications; other companies are excluded | 200, 401 | PASS | BLOCKED | Hosted acceptance pending |
| GET | $(System.Management.Automation.OrderedHashtable.path) | Recruiter HS256 JWT | 200 success/url; 400 invalid; 404 missing/not owned/no resume | 200, 400, 401, 404 | PASS | BLOCKED | Hosted acceptance pending |
| PUT | $(System.Management.Automation.OrderedHashtable.path) | Recruiter HS256 JWT | 200 success/application or unchanged; notification status; 400/404 | 200, 400, 401, 404 | PARTIAL | BLOCKED | Status persistence verified; real status email delivery not verified. |
| PUT | $(System.Management.Automation.OrderedHashtable.path) | Recruiter HS256 JWT | 200 success/job; 400 invalid; 404 unavailable/not owned | 200, 400, 401, 404 | PASS | BLOCKED | Hosted acceptance pending |
| GET | $(System.Management.Automation.OrderedHashtable.path) | Recruiter HS256 JWT | 200 success/company; 401 invalid session; 403 suspended | 200, 401 | PASS | BLOCKED | Hosted acceptance pending |
| PUT | $(System.Management.Automation.OrderedHashtable.path) | Recruiter HS256 JWT | 200 success/application/notification; 400 invalid/past schedule; 404 not owned | 200, 400, 401, 404 | PARTIAL | BLOCKED | Interview persistence verified; real interview email delivery not verified. |
| PUT | $(System.Management.Automation.OrderedHashtable.path) | Recruiter HS256 JWT | 200 success/job; 400 validation; 404 unavailable/not owned | 200, 400, 401, 404 | PASS | BLOCKED | Hosted acceptance pending |
| GET | $(System.Management.Automation.OrderedHashtable.path) | Recruiter HS256 JWT | 200 success/jobsData | 200, 401, 403 | PASS | BLOCKED | Hosted acceptance pending |
| POST | $(System.Management.Automation.OrderedHashtable.path) | Public | 200 company/token; 400 malformed; 401 invalid; 403 suspended; 429 throttled | 200, 400, 401, 403 | PASS | BLOCKED | Hosted acceptance pending |
| POST | $(System.Management.Automation.OrderedHashtable.path) | Public with emailed token | 200 reset or 400 invalid, expired or reused token | 200, 400 | PARTIAL | BLOCKED | Hosted email and recovery browser flow pending |
| POST | $(System.Management.Automation.OrderedHashtable.path) | Public | 202 generic acknowledgement | 202 | PARTIAL | BLOCKED | Resend transport stubbed, real delivery pending |
| POST | $(System.Management.Automation.OrderedHashtable.path) | Recruiter HS256 JWT | 201 success/job; 400 validation | 201, 400, 401 | PASS | BLOCKED | Hosted acceptance pending |
| POST | $(System.Management.Automation.OrderedHashtable.path) | Public | 201 company/token; 400 invalid; 409 duplicate; 413 oversized | 201, 400, 409, 413, 503 | PARTIAL | BLOCKED | Logo upload transport stubbed in fresh API tests; no fresh real-provider recruiter signup browser case. |
| POST | $(System.Management.Automation.OrderedHashtable.path) | Candidate Clerk session | 200 success/message; 400 invalid; 404 unavailable | 200, 400, 401, 404 | PASS | BLOCKED | Hosted acceptance pending |
| GET | $(System.Management.Automation.OrderedHashtable.path) | Recruiter HS256 JWT | 200 success/job; 400 invalid ID; 404 missing/hidden/blocked | 200, 400, 404 | PASS | BLOCKED | Hosted acceptance pending |
| GET | $(System.Management.Automation.OrderedHashtable.path) | Recruiter HS256 JWT | 200 success/jobs; safe 500 | 200, 500 | PASS | BLOCKED | Hosted acceptance pending |
| GET | $(System.Management.Automation.OrderedHashtable.path) | Candidate Clerk session | 200 success/applications | 200, 401 | PASS | BLOCKED | Hosted acceptance pending |
| POST | $(System.Management.Automation.OrderedHashtable.path) | Candidate Clerk session | 201 success/message/notification; 400/404/409 | 201, 400, 401, 404, 409 | PARTIAL | BLOCKED | Application persistence verified; real submission email delivery not verified. |
| PUT | $(System.Management.Automation.OrderedHashtable.path) | Candidate Clerk session | 200 success/user; 400 invalid; identity fields ignored | 200, 400, 401 | PASS | BLOCKED | Hosted acceptance pending |
| GET | $(System.Management.Automation.OrderedHashtable.path) | Candidate Clerk session | 200 skills/analysis/recommendations/comparison/fallback; 400/404 invalid comparison | 200, 400, 401, 404 | PASS | BLOCKED | Hosted acceptance pending |
| GET | $(System.Management.Automation.OrderedHashtable.path) | Candidate Clerk session | 200 success/url; 404 no resume | 200, 401, 404 | PASS | BLOCKED | Hosted acceptance pending |
| DELETE | $(System.Management.Automation.OrderedHashtable.path) | Candidate Clerk session | 200 success/message; 400 invalid ID; removal idempotent | 200, 400, 401 | PASS | BLOCKED | Hosted acceptance pending |
| PUT | $(System.Management.Automation.OrderedHashtable.path) | Candidate Clerk session | 200 success/message; 400/404 | 200, 400, 401, 404 | PASS | BLOCKED | Hosted acceptance pending |
| GET | $(System.Management.Automation.OrderedHashtable.path) | Candidate Clerk session | 200 success/jobs | 200, 401 | PASS | BLOCKED | Hosted acceptance pending |
| POST | $(System.Management.Automation.OrderedHashtable.path) | Candidate Clerk session | 200 analysis/processingStatus/user; 400/413/422; safe storage failure | 200, 400, 401, 413, 429, 500, 503 | PASS | BLOCKED | Hosted acceptance pending |
| GET | $(System.Management.Automation.OrderedHashtable.path) | Candidate Clerk session | 200 success/user; 401; 403 suspended; bootstrap may fail safely | 200, 401, 403 | PASS | BLOCKED | Hosted acceptance pending |
| GET | $(System.Management.Automation.OrderedHashtable.path) | Public | 404 outside development; sanitized 500 in development | 404, 500 | PASS | BLOCKED | Hosted acceptance pending |
| GET | $(System.Management.Automation.OrderedHashtable.path) | Public | text API Working | 200 | PASS | BLOCKED | Hosted acceptance pending |
| GET | $(System.Management.Automation.OrderedHashtable.path) | Public | success; service; database; 200 or 503 | 200 | PASS | BLOCKED | Hosted acceptance pending |
| POST | $(System.Management.Automation.OrderedHashtable.path) | Svix signature | 200 success; invalid signatures/events 400 | 200, 400 | PARTIAL | BLOCKED | Real Clerk webhook delivery not verified; signed local lifecycle/signature tests passed. |
