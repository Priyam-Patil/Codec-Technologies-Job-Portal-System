export function isIsolatedStaging() {
  return process.env.INSIDERJOBS_STAGING === '1' ||
    (process.env.VERCEL_ENV === 'preview' &&
      process.env.VERCEL_GIT_COMMIT_REF === 'codex/insiderjobs-publication-20261210');
}
