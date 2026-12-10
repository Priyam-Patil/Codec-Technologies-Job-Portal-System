# Final release consolidation — 10 December 2026

## Reviewed integration

Production branch `codex/insiderjobs-release-20261121` is at `c838d183ef320acac2c154f8e7ea6c0adaf0e135`; recovery branch `codex/frontend-recovery-20261209` is at `61999bab201f1f12aa137421650e176f93975824`. Production is an ancestor of recovery. The full reviewed recovery diff contains exactly seven expected frontend/test files,216 additions and14 deletions, with no conflicts or unrelated application changes.

Consolidation adds only the README and this report to the verified recovery commit. The README follows the actual BlogAI README's introduction, application exploration, features, architecture, development, verification, limitations and author structure. BlogAI was read only. Original workspace changes remain preserved; release work is isolated in ignored `.qa/recovery-release`.

Publication must be a normal fast-forward. If production advances unexpectedly, stop rather than force-pushing or resolving unreviewed conflicts. No backend source/configuration, lockfile, authentication setting, database record or environment file is changed.

## Retained actual evidence — 9 December

- Recovery commit61999ba was verified in production deployment `dpl_E9hFt4BZ6r8rJVGovMrRfC5w2WV7` on https://insiderjobs-codec-technologies.vercel.app/ using the retained Render API.
- Exact production-based source:8 frontend tests PASS; lint PASS;915-module production build PASS.
- Ordinary real-production cases:24 PASS,0 FAIL across desktop1440×1000 and mobile390×844: actual14-job home/layout, title/location search, category/location checkboxes, experience/type/mode/salary filters, pagination, details and zero-write/transport/page-error checks.
- Two actual production post-idle checks PASS. After960.631 seconds without test traffic, the first request aborted after15.013 seconds. An automatic second request succeeded in7.418 seconds;14 jobs rendered26.658 seconds after navigation, without manual Retry or false zero-job heading. Warm API request0.300 seconds; warm navigation-to-render1.982 seconds. Other visitors cannot be excluded. Render lifecycle and MongoDB telemetry were not inspected, so their individual contributions remain unattributed.
- Four controlled checks on deployed UI PASS: initial2.5-second delay, two connection failures, actual15-second deadline and five-failure exhaustion/manual recovery. Faults were injected only in the browser; successful responses contained14 real upstream jobs. These are not counted as natural cold-start passes.

Private ignored evidence: `.qa/recovery-production-functional-results.json`, `.qa/recovery-deployed-controlled-results.json`, `.qa/recovery-production-idle-results.json`, build/deployment logs and screenshots. No credential-bearing traces are published. These retained results are not presented as reruns of every workflow after a documentation-only consolidation.

## Advisory review — no upgrades

Fresh `npm audit --json`: two affected packages, one critical and one low. `npm audit --omit=dev --json`: zero findings. `npm ls` places both packages under frontend ESLint. Findings describe the reviewed lockfile, not every possible security risk.

| Package | Installed / severity | Actual impact and project exposure |
|---|---|---|
| cross-spawn |7.0.6 / **Critical** |Windows command/argument injection when affected command-spawning paths receive untrusted commands/arguments. Development-only, not browser runtime code. No public job-search-to-Windows-command path was established. Untrusted build/lint arguments remain unsafe. |
| minimatch |11.0.9 / **Low** |Attacker-controlled `__proto__` matcher options can contaminate a shared cache and change later matching behavior. Development-only ESLint dependency; not the browser job-filter implementation. No production-runtime exploit path was established. |

Primary sources: [batch command injection](https://github.com/advisories/GHSA-ghv9-86vm-4v8m), [backslash argument injection](https://github.com/advisories/GHSA-m6qr-m48x-3xhh), [non-plain command injection](https://github.com/advisories/GHSA-w3gc-668g-rf8f), [minimatch matcher cache](https://github.com/advisories/GHSA-3924-r96c-gp9w). Fixing one cross-spawn advisory does not prove all are resolved. No package/lockfile upgrade, `npm audit fix` or force operation was performed. Plan a separate compatible dev-tool patch with Windows regression coverage.

## Internship completion boundary

| Requirement | Current evidence | Outstanding work |
|---|---|---|
| Listings/search |Implemented; actual public production checks PASS |Render latency remains |
| Applications/status tracking |Implemented candidate/recruiter source |Hosted authenticated persistence/ownership acceptance |
| Resume parsing/matching |Implemented PDF.js and heuristic skill-overlap source |Hosted private upload/download, extraction and authenticated matching acceptance |
| Candidate dashboard |Implemented profiles/bookmarks/history |Hosted authenticated persistence/lifecycle |
| Employer dashboard |Implemented jobs/applicants/interviews/analytics |Hosted ownership, lifecycle and count verification |
| Secure admin moderation |Implemented on separate `codex/insiderjobs-admin-preview-20261204`; **not in current production branch** |Separate backend/feature release and isolated hosted acceptance |
| MERN |React/Vite, Node/Express, MongoDB/Mongoose source and actual public API integration |Not a blanket production-readiness certification |

The old production README overstated admin availability; this release corrects it. No feature is removed from the production baseline. Pending admin code remains on its existing release branch/local workspace. OAuth is an alternate sign-in method; email is best-effort; Clerk webhooks remain an identity-synchronization gate. No blocked external integration is counted as passed.

## Preservation and rollback

Only the existing internship frontend may receive the resulting deployment. Keep the existing Render target and hosted variables. Do not migrate to the unconfigured dedicated backend, modify the original `job-portal-working-server`, or alter original MongoDB records. Existing local environment hashes and original backend metadata matched their saved baselines during recovery verification.

If consolidation requires rollback, restore verified recovery deployment `dpl_E9hFt4BZ6r8rJVGovMrRfC5w2WV7` in the existing frontend project only. The older `dpl_MqXb4YFtuPqXA4xqnTfpphLwsmut` lacks the recovery fix. A frontend rollback neither restores nor modifies database records.

## Consolidation verification method

The application and dependency trees must match verified recovery commit61999ba exactly; only README/report content changes. After normal production publication, check the resulting deployment source SHA, public recovery/loading assets, retained Render origin and fresh read-only desktop/mobile navigation. Final execution records belong to the Vercel deployment/Git history and ignored consolidation result artifacts; the delivery report supplies the observed outcome rather than inventing a self-referential commit SHA in this file.
