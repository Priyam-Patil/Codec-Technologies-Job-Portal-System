# Release readiness | 10 December 2026

GitHub publication `ec891202f1ffd7ffd6df6306bf7067ef20bf1224` was verified against the remote. The local integration baseline is `597c5da0824acfc5866c8b7e3139f27277153f9f`, with additional local verification and Preview upload handling changes. Production still points to `4ff50856a2834b6871d2b9929fb40c825fb88e4d` in GitHub.

## Fresh evidence

- Frontend 9 unit tests, lint and production build passed. Backend 20 unit tests, 35 integration tests, syntax and build passed across the published baseline and focused verification changes. The integration suite exercises both password recovery endpoints over HTTP with Resend stubbed and checks the no-storage Preview responses.
- All four npm audits reported zero findings. The manifests resolve client cross-spawn at 7.1.2 and minimatch at 11.0.10 in both packages.
- Express source and runtime agree on 38 routes. The updated [endpoint audit](COMPLETE_API_ENDPOINT_AUDIT_2026-12-10.md) records all HTTP responses from local runs. Local results are 31 pass and 7 partial due to provider verification. Hosted acceptance is blocked on all 38.
- The authorized public browser rerun passed all three viewport cases. Chrome rendered all 25 fictional jobs across five pages, matched every title to the disposable MongoDB-backed API, and passed search, location filter, detail, footer, horizontal overflow and page error assertions. No fresh authenticated browser workflow passed. Earlier local browser results remain in the historical verification report.

## Preview status

- Backend deployment `https://codec-technologies-job-portal-system-server-fswis3kv4.vercel.app` is Ready in Vercel. The returned alias is `https://codec-technologies-job-git-2d1071-patilpriyam03-6348s-projects.vercel.app`. Health is protected by Vercel Authentication. The reported application response is `DATABASE_UNAVAILABLE`. The masked application response and available runtime evidence do not identify the underlying MongoDB failure.
- Frontend `https://codec-technologies-job-portal-system-client-6zuanl8ck.vercel.app` is Canceled for the publication branch. There is no Ready frontend origin for CORS or reset links.
- Vercel confirmed all six backend variable names and the frontend Clerk key under the publication branch’s Preview scope. Effective deployment values and MongoDB identity/grants remain unverified. No staging writes, deployments, secret updates, or production changes were made.

## Order of remaining staging work

1. Open the dedicated backend Preview in the authenticated Vercel dashboard. Reproduce `/health` and use its request in Logs to distinguish missing or stale configuration, bad authentication, server selection, DNS or TLS. Open Project Settings → Environment Variables → Preview → `codex/insiderjobs-publication-20261210` and confirm `MONGODB_URI` was saved before that deployment. If necessary replace the Preview value from Atlas with a URI for `insiderjobs_staging_app` and database `insiderjobs_staging`, with the password component percent-encoded. Keep the Atlas user scoped to that database and use verified network access. Redeploy that exact Preview if values changed.
2. Verify the database name and the authenticated user’s exclusive `readWrite` role on it through Atlas and a read-only connection check. `/health` returning 200 verifies reachability only. Preview writes require both checks. Default seed mode is dry run.
3. Save the verified backend branch alias as `VITE_BACKEND_URL` for the publication branch only. Permit a build for this branch on the internship frontend, then use the resulting Ready Preview origin for the backend’s branch-scoped `ALLOWED_ORIGINS` and `RECRUITER_RESET_ORIGIN`. Redeploy the backend Preview and verify browser CORS using the exact origin. Keep the deployment protected and verify that its existing authentication scheme works for browser requests before acceptance.
4. Clerk signature configuration is needed only to exercise `/webhooks`. Add the signing secret from the separate staging app only for a planned webhook test. Cloudinary uploads and logo registration remain blocked without isolated storage. Limit Resend delivery tests to an eligible authorized testing recipient.

## MongoDB diagnostic update

The publication Preview now checks the parsed MongoDB target and account before connecting, then requires the authenticated staging user to have exactly `readWrite` on `insiderjobs_staging` before admitting requests. Parallel requests share the connection attempt. Transient failures clear the attempt to allow reconnecting. The runtime emits a fixed `[insiderjobs-db]` category without logging connection strings, credentials, or raw driver messages.

On the next Preview deployment, open **Vercel → codec-technologies-job-portal-system-server → Logs**, filter Environment to **Preview** and Deployment to the new exact URL, call `/health` while signed in, and search for `insiderjobs-db`. A missing URI or target mismatch points to the branch-scoped value. A role mismatch points to Atlas Database Access. Authentication, DNS, TLS, timeout and server-selection diagnostics identify separate paths for investigation. Variable changes take effect on a fresh deployment. The earlier deployment still has an unresolved MongoDB failure and cannot reflect this code.

The direct Clerk browser script request now returns HTTP 200 with JavaScript content from this workstation. The earlier Chromium error does not establish that the key pair is invalid. Actual browser authentication still requires an end-to-end test with the staging Clerk instance.

### Invocation follow-up

Vercel inspection maps `dpl_FKiohhaeoCGvKjoCKiQ8Yqj75w1e` to the earlier `fswis3kv4` Preview. The supplied `/health` invocation took 10.04 seconds on `iad1`, consistent with the explicit `serverSelectionTimeoutMS: 10000` in `server/config/db.js`. Timing does not distinguish Atlas access rules, DNS, TLS, or a different server-selection failure. The diagnostic build is the Ready deployment `dpl_6PjdHmcb9nFoboNLFAfJW4za2ShQ` at `https://codec-technologies-job-portal-system-server-4ya7dassf.vercel.app`. The next diagnostic request must use that immutable URL. Keep Vercel Authentication enabled.

The six staging-guard and sample-job tests passed separately on Node.js 26.15.0 and 24.24.0. Node 26 is LTS and the package engine constraints accept it. MongoDB's public driver matrix documents 24.x for driver 7.x. Node 24 is a fallback compatibility baseline if a new Preview diagnostic shows a runtime-specific problem. No runtime migration was needed for the local tests.

The [rollback plan](ROLLBACK_PLAN_2026-12-10.md) remains applicable.

## Render Free staging setup

The owner's allowlisted laptop resolved three Atlas SRV records and passed TLS, authentication and exact restricted-role verification. The Vercel Preview continues to report `DATABASE_TLS_FAILED`. This isolates the observed failure to a difference in the hosted route or runtime. It does not establish the particular TLS alert or prove the Vercel source IP was rejected. Vercel Hobby has no native stable outbound IP feature. No Atlas access entries were changed.

1. In Render, create a new **Web Service** named `insiderjobs-staging-api` from the internship repository. Select branch `codex/insiderjobs-publication-20261210`, root `server`, runtime **Node**, region **Singapore**, instance **Free**, auto-deploy **Off**, build `npm ci`, start `INSIDERJOBS_STAGING=1 npm start`, and health path `/health`. Create it without database or provider secrets. Its first startup may fail closed while the database URI is absent.
2. In that exact service, open **Connect → Outbound**. In Atlas, compare every listed CIDR against the active **Network Access** entries for the project that owns the staging database. Require complete coverage of every CIDR because a Render instance may use any address in the set. A region label or overlap is insufficient. If any CIDR is uncovered, stop before adding secrets. This setup requires no changes to the shared Atlas access list.
3. In the new service's **Environment**, set `NODE_VERSION=24.24.0`, `INSIDERJOBS_STAGING=1`, `MONGODB_URI` for the rotated restricted staging account, a staging-only `JWT_SECRET`, and the matching Clerk development `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`. Use `ALLOWED_ORIGINS=https://staging-origin-unset.invalid` until the exact Ready frontend Preview URL is known. Leave all Cloudinary variables unset. Resend variables `RESEND_API_KEY` and `EMAIL_FROM` are optional and should only be enabled for authorized test delivery. `CLERK_WEBHOOK_SECRET` is only needed to verify staging webhook events.
4. Deploy the publication commit to this new staging service and share the assigned HTTPS URL. Check `/health` for HTTP 200, then confirm the API returns the expected isolated staging state before writes. In staging mode startup checks the exact database, account and exclusive role over verified TLS. The staging seed checks the same isolation before inserting. Run its dry run before `--apply`.
5. In the existing internship Vercel frontend, configure the publication branch's Preview-only `VITE_BACKEND_URL` to the verified Render origin and permit that branch's Preview build. After it is Ready, set Render `ALLOWED_ORIGINS` and `RECRUITER_RESET_ORIGIN` to the exact frontend Preview origin. Verify CORS, job reads and authenticated workflows using test identities. Uploads and storage-dependent recruiter registration remain intentionally unavailable in isolated staging.

Targeted database and seed tests passed in eight cases, including insecure TLS rejection and non-Vercel storage isolation. The records, allowlists and existing services were left untouched. Hosted acceptance remains blocked on creation of the separate service, verification of its CIDRs and authenticated database health.

[Render outbound IP ranges](https://render.com/docs/outbound-ip-addresses) · [Render Free web services](https://render.com/docs/free) · [Vercel Static IPs](https://vercel.com/docs/networking/static-ips)
