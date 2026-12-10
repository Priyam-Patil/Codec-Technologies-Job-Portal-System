# Staging acceptance gate — 10 December 2026

No hosted configuration, authentication provider, database permission or production deployment was changed during this implementation. Do not paste credentials in chat. The user-reported `insiderjobs_staging` database exists, but its dedicated user's effective grants, credential rotation and hosted connection are **not independently verified**.

## Approved project boundary

- Existing dedicated internship backend: **codec-technologies-job-portal-system-server**, project `prj_o7DSsH6wVBfgfIx72GLONUBXcvai`, repository `Priyam-Patil/Codec-Technologies-Job-Portal-System`, root `server`.
- Existing internship frontend: **codec-technologies-job-portal-system-client**, project `prj_b5Jnz7jcq8bnfQkSWrjE3bqQhjjB`, root `client`.
- Original `job-portal-working-server` is excluded. Do not edit its repository link, environments, deployments or database access.
- Production remains Vercel frontend → internship Render API → existing Atlas database. Using the dedicated backend for an isolated staging preview does **not** authorize migrating production.

## Owner actions after approving hosted setup

1. Open [MongoDB Atlas](https://cloud.mongodb.com/), select **InsiderJobsCluster → Database Access**. Create a **new dedicated staging user**, or rotate only the already dedicated staging user's password if any staging credential was previously exposed. Do not edit the original/test/production user.
2. Assign a specific privilege **readWrite**, database **insiderjobs_staging** only. Remove broad `readWriteAnyDatabase`, `dbAdminAnyDatabase`, project-wide or other database grants from this new user. Save the generated password directly into a password manager.
3. Privately inspect that user's effective roles with Atlas or an authorized administration connection. Verify `connectionStatus` shows only the intended database role. Verify writes to an existing original database are denied **without attempting a production write** (inspect effective grants; do not run test inserts there). Database-name selection alone is not proof of isolation.
4. Open [Vercel projects](https://vercel.com/dashboard), select the exact dedicated **codec-technologies-job-portal-system-server** project. Recheck Git repository and Root Directory. The currently configured Ignored Build Step is `exit 0`, which cancels **preview builds as well as production builds**. After separate hosted-change approval, replace it with `node -e "process.exit(process.env.VERCEL_ENV === 'production' ? 0 : 1)"` so Git Preview builds can run while automatic Production builds remain skipped. Do not change the original backend project.
5. In **Settings → Environment Variables**, add `MONGODB_URI` for **Preview only**, scoped to the reviewed integration branch **codex/insiderjobs-final-polish-20261210**. Enter the restricted connection string privately, including `/insiderjobs_staging` before query parameters. A variable scoped to the older admin branch does not apply to this new integration branch. Preserve all Production entries.
6. Add only Preview-scoped `JWT_SECRET` (fresh staging value), development `CLERK_SECRET_KEY`/`CLERK_PUBLISHABLE_KEY`, and staging Cloudinary `CLOUDINARY_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_SECRET_KEY`. Use a dedicated Clerk development instance and storage namespace/account; do not reuse production authentication secrets. The frontend preview needs matching `VITE_CLERK_PUBLISHABLE_KEY` and `VITE_BACKEND_URL`. `ALLOWED_ORIGINS` must name the exact approved frontend preview origin. Configure values in the dashboard, never local `.env` files.
7. Initially leave email disabled. Optional email uses `RESEND_API_KEY` and `EMAIL_FROM` with approved test recipients. A staging Clerk webhook uses `CLERK_WEBHOOK_SECRET` and HTTPS `/webhooks`, subscribed to `user.created`, `user.updated`, `user.deleted`. Provider configuration and public preview protection exceptions need separate approval.
8. After configuration approval, deploy matching frontend/backend previews from the **same reviewed commit**. New public preview domains require explicit approval. Record commit identities and scoped environment metadata without recording values.
9. Before application writes, inspect the effective staging database name and permissions privately, confirm rotated credentials and development authentication/storage isolation, then verify health/CORS and anonymous API contracts. Health `database:connected` alone does not prove staging isolation.
10. With isolation proven, seed only staging fixtures and run candidate/recruiter/admin hosted acceptance: signup/signin, private PDF upload/download, parsing/matching, profile/bookmarks, applications/duplicates, status/interviews, analytics, account suspension/restoration, job/report moderation and role revocation. Verify persisted records directly in **insiderjobs_staging**. Clean only that run's fixtures and test identities/assets.

## Integration blockers and internship impact

- **Google OAuth:** optional login provider. Password/test-code Clerk authentication satisfies the implemented secure candidate login path; Google requires separate provider acceptance.
- **Email:** optional notification transport; application persistence/status/interviews work without delivery. Three delivery workflows remain unverified. Never enable real-recipient QA implicitly.
- **Clerk webhooks:** live delivery remains unverified. Existing verified-session profile bootstrap supports candidate initialization without waiting for a creation webhook; signature/replay behavior has isolated tests. Production identity-update/deletion synchronization still needs delivery acceptance.
- **LinkedIn API import:** no implementation; a LinkedIn URL field is not an import. The known user-supplied requirement calls it an advanced add-on. No independently available original official task attachment was found; confirm any additional submission rules with the evaluator.

## Coordinated production and rollback plan

1. Review the final release diff and hosted acceptance evidence; obtain explicit approval for the exact source commit, production branch integration and hosting changes. Do not push `origin`: this local checkout's legacy `origin` points to the original repository. Use the explicit internship repository URL for any approved publication.
2. Keep Render as production backend. Its matching admin-enabled source must be released through the **existing internship Render service**, with staging acceptance complete and explicit approval. Do not point the production frontend to the unconfigured dedicated backend.
3. Review application/report uniqueness indexes with read-only duplicate checks first; obtain separate permission before persistent index installation. Do not delete duplicates or existing users/jobs/applications.
4. Release backward-compatible backend first, verify health and protected admin routes, then release frontend to the existing internship Vercel project. Preserve `VITE_BACKEND_URL`, authentication settings and all genuine records unless a separately approved change is necessary.
5. Verify exact hosted frontend/backend commits, public 14-job dataset (or genuine current count), recovery, and approved authenticated acceptance. Keep logs free of tokens, private resume links and connection strings.
6. On regression, restore the previous successful internship Render deployment and frontend deployment. Known frontend source baseline: `4ff50856a2834b6871d2b9929fb40c825fb88e4d`; record the actual Render deployment identity before release. No force-push, history rewrite, database rollback/deletion or migration is authorized. New moderation fields are additive and older code ignores them; rolling back moderation-aware backend code also removes enforcement, so keep affected content protected and assess that risk before rollback.

**Current gate:** local implementation and verification can proceed; hosted authenticated acceptance and final production compliance remain pending the configuration evidence and explicit hosted-change approvals above.
