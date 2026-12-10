# Release and rollback plan — 10 December 2026

## Current boundary

The source branch is for review/Preview only. Production remains the existing Vercel frontend and Render API/database. Do not merge to a production-triggering branch or deploy until separately approved. No production database migration is required for the additive optional sample metadata fields.

## Coordinated release

1. Confirm the reviewed frontend and backend commit SHAs and Preview environment scopes.
2. Run frontend build and backend tests against the exact release commit.
3. Verify the Preview API points only to the isolated staging database and separate auth resources.
4. Obtain separate production approval before merging or deploying.
5. Publish any sample collection only after an explicit production data approval, using the insert-only namespaced seed process. Preserve existing jobs and applications; propose archiving only after identifying records by explicit sample markers.

## Rollback

- Frontend: redeploy the prior verified production deployment/commit (`4ff50856a2834b6871d2b9929fb40c825fb88e4d`) through the existing Vercel project rollback controls.
- Backend: retain the currently deployed Render revision and roll back to its last known good service revision if a separately approved backend release ever occurs.
- Database: current app changes are additive and do not require schema migration. Never delete job/user/application records during rollback. If sample records are ever approved for production, archive/unpublish only records bearing the exact sample namespace marker and preserve related application history.
- Verify health, public jobs and application reads after rollback; do not perform destructive database restoration.

Expected downtime: none for frontend redeployment; backend downtime depends on the existing Render service behavior and was not measured for a future release.
