# Final changed-file inventory — 10 December 2026

Baseline: verified production `4ff50856a2834b6871d2b9929fb40c825fb88e4d`. Scope: integration branch only; main workspace changes preserved. Private QA artifacts and environment files are excluded.

**137 changed/new files**, including reviewed admin-branch documentation and refreshed local screenshots.

## Frontend

- `client/index.html`
- `client/package-lock.json`
- `client/src/App.jsx`
- `client/src/components/AppDownload.jsx`
- `client/src/components/Footer.jsx`
- `client/src/components/Hero.jsx`
- `client/src/components/JobCard.jsx`
- `client/src/components/Navbar.jsx`
- `client/src/index.css`
- `client/src/lib/api.js`
- `client/src/pages/Admin.jsx`
- `client/src/pages/Analytics.jsx`
- `client/src/pages/Applications.jsx`
- `client/src/pages/ApplyJob.jsx`
- `client/src/pages/CandidateHub.jsx`
- `client/src/pages/Dashboard.jsx`
- `client/src/pages/Home.jsx`
- `client/src/pages/ManageJobs.jsx`
- `client/tailwind.config.js`
- `client/tests/api.test.js`

## Backend and tests

- `server/app.js`
- `server/controllers/adminController.js`
- `server/controllers/companyController.js`
- `server/controllers/jobController.js`
- `server/controllers/userController.js`
- `server/controllers/webhooks.js`
- `server/e2e/admin.spec.js`
- `server/e2e/checklist138.spec.js`
- `server/e2e/edge-cases.spec.js`
- `server/e2e/global-setup.js`
- `server/e2e/hosted-readonly.spec.js`
- `server/e2e/journeys.spec.js`
- `server/e2e/live-additional.spec.js`
- `server/e2e/live-registration.spec.js`
- `server/e2e/network.spec.js`
- `server/e2e/polish-visual.spec.js`
- `server/e2e/route-acceptance.spec.js`
- `server/e2e/test-origins.js`
- `server/middleware/admin.js`
- `server/middleware/authMiddleware.js`
- `server/middleware/security.js`
- `server/models/Company.js`
- `server/models/Job.js`
- `server/models/JobReport.js`
- `server/models/User.js`
- `server/models/moderationFields.js`
- `server/package-lock.json`
- `server/package.json`
- `server/playwright.admin.config.js`
- `server/playwright.polish.local.config.js`
- `server/playwright.preview.config.js`
- `server/playwright.routes.config.js`
- `server/playwright.visual.config.js`
- `server/routes/adminRoutes.js`
- `server/routes/jobRoutes.js`
- `server/scripts/build-sanitizer.js`
- `server/scripts/demo.js`
- `server/scripts/discover-api-endpoints.js`
- `server/scripts/export-api-audit.js`
- `server/scripts/polish-capture-local.mjs`
- `server/scripts/report-index.js`
- `server/scripts/verify-api-compatibility.js`
- `server/tests/endpoint-discovery.test.js`
- `server/tests/integration/admin.test.js`
- `server/tests/integration/api.test.js`
- `server/tests/serverless-startup.test.js`
- `server/utils/validation.js`

## Documentation

- `docs/ADMIN_AND_INTEGRATION_SETUP.md`
- `docs/ADMIN_PREVIEW_RELEASE_2026-12-04.md`
- `docs/API_ENDPOINT_REFERENCE_2026-12-10.json`
- `docs/COMPLETE_API_ENDPOINT_AUDIT.md`
- `docs/COMPLETE_API_ENDPOINT_AUDIT_2026-12-10.md`
- `docs/CONNECTIVITY_VERIFICATION_2026-12-02.md`
- `docs/CURRENT_STATUS_2026-12-04.md`
- `docs/DEPLOYMENT.md`
- `docs/FINAL_CHANGED_FILES_2026-12-10.md`
- `docs/FINAL_POLISH_VERIFICATION_2026-12-10.md`
- `docs/IMPLEMENTATION_PROGRESS.md`
- `docs/LOCAL_BROWSER_EVIDENCE_2026-12-10.json`
- `docs/PREVIEW_VERIFICATION_2026-12-05.md`
- `docs/PROJECT_GUIDE.md`
- `docs/STAGING_ACCEPTANCE_GATE_2026-12-10.md`
- `docs/STAGING_AND_PRODUCTION_PLAN.md`
- `docs/screenshots/final-admin-desktop.png`
- `docs/screenshots/final-admin-mobile.png`
- `docs/screenshots/final-admin-tablet.png`
- `docs/screenshots/final-desktop-analytics.png`
- `docs/screenshots/final-desktop-applicant-interview.png`
- `docs/screenshots/final-desktop-application-pending.png`
- `docs/screenshots/final-desktop-candidate-interview.png`
- `docs/screenshots/final-desktop-candidate-signed-in.png`
- `docs/screenshots/final-desktop-home.png`
- `docs/screenshots/final-desktop-job-details.png`
- `docs/screenshots/final-desktop-job-matching.png`
- `docs/screenshots/final-desktop-manage-jobs.png`
- `docs/screenshots/final-desktop-profile.png`
- `docs/screenshots/final-desktop-resume-analysis.png`
- `docs/screenshots/final-desktop-saved-jobs.png`
- `docs/screenshots/final-desktop-signed-out.png`
- `docs/screenshots/final-mobile-analytics.png`
- `docs/screenshots/final-mobile-applicant-interview.png`
- `docs/screenshots/final-mobile-application-pending.png`
- `docs/screenshots/final-mobile-candidate-interview.png`
- `docs/screenshots/final-mobile-candidate-signed-in.png`
- `docs/screenshots/final-mobile-home.png`
- `docs/screenshots/final-mobile-job-details.png`
- `docs/screenshots/final-mobile-job-matching.png`
- `docs/screenshots/final-mobile-manage-jobs.png`
- `docs/screenshots/final-mobile-profile.png`
- `docs/screenshots/final-mobile-resume-analysis.png`
- `docs/screenshots/final-mobile-saved-jobs.png`
- `docs/screenshots/final-mobile-signed-out.png`
- `docs/screenshots/final-tablet-analytics.png`
- `docs/screenshots/final-tablet-applicant-interview.png`
- `docs/screenshots/final-tablet-application-pending.png`
- `docs/screenshots/final-tablet-candidate-interview.png`
- `docs/screenshots/final-tablet-candidate-signed-in.png`
- `docs/screenshots/final-tablet-home.png`
- `docs/screenshots/final-tablet-job-details.png`
- `docs/screenshots/final-tablet-job-matching.png`
- `docs/screenshots/final-tablet-manage-jobs.png`
- `docs/screenshots/final-tablet-profile.png`
- `docs/screenshots/final-tablet-resume-analysis.png`
- `docs/screenshots/final-tablet-saved-jobs.png`
- `docs/screenshots/final-tablet-signed-out.png`
- `docs/screenshots/final-upload-summary-desktop.png`
- `docs/screenshots/final-upload-summary-mobile.png`
- `docs/screenshots/final-upload-summary-tablet.png`
- `docs/screenshots/footer-after-desktop.png`
- `docs/screenshots/footer-after-mobile.png`
- `docs/screenshots/footer-after-tablet.png`
- `docs/screenshots/home-after-desktop.png`
- `docs/screenshots/home-after-mobile.png`
- `docs/screenshots/home-after-tablet.png`
- `docs/screenshots/home-before-desktop.png`
- `docs/screenshots/home-before-mobile.png`

## Root files

- `README.md`
