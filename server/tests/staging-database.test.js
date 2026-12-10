import assert from 'node:assert/strict';
import test from 'node:test';
import connectDB, { verifyStagingDatabase, verifyStagingUri } from '../config/db.js';
import { uploadBuffer, resumeUrl } from '../utils/resume.js';
import { databaseDiagnostic } from '../utils/databaseDiagnostic.js';

test('publication Preview rejects missing and wrong database targets before connecting', async t => {
  t.mock.method(console, 'error', () => {});
  process.env.VERCEL_ENV = 'preview';
  process.env.VERCEL_GIT_COMMIT_REF = 'codex/insiderjobs-publication-20261210';
  delete process.env.MONGODB_URI;
  await assert.rejects(connectDB(), { code: 'DATABASE_URI_MISSING' });
  process.env.MONGODB_URI = 'mongodb://example.invalid/wrong_database';
  await assert.rejects(connectDB(), { code: 'DATABASE_STAGING_TARGET_MISMATCH' });
  assert.deepEqual(console.error.mock.calls.map(call => call.arguments), [
    ['[insiderjobs-db] DATABASE_URI_MISSING'], ['[insiderjobs-db] DATABASE_STAGING_TARGET_MISMATCH'],
  ]);
});

test('explicit staging mode protects a non-Vercel service', async t => {
  t.mock.method(console, 'error', () => {});
  const previous = process.env;
  process.env = { ...previous, INSIDERJOBS_STAGING: '1', VERCEL_ENV: '', VERCEL_GIT_COMMIT_REF: '',
    MONGODB_URI: 'mongodb://example.invalid/wrong_database', CLOUDINARY_NAME: 'fixture',
    CLOUDINARY_API_KEY: 'fixture', CLOUDINARY_SECRET_KEY: 'fixture' };
  try {
    await assert.rejects(connectDB(), { code: 'DATABASE_STAGING_TARGET_MISMATCH' });
    await assert.rejects(uploadBuffer(Buffer.alloc(0)), { status: 503 });
    assert.equal(resumeUrl({ resume: 'https://example.invalid/private.pdf' }), null);
  } finally { process.env = previous; }
});

test('staging requires verified TLS and accepts the standard secure SRV configuration', () => {
  const source = 'mongodb+srv://' + ['insiderjobs_staging_app', 'fixture'].join(':') + '@example.invalid/insiderjobs_staging';
  assert.doesNotThrow(() => verifyStagingUri(source));
  for (const option of ['tls=false', 'tlsInsecure=true', 'tlsAllowInvalidCertificates=true', 'tlsAllowInvalidHostnames=true']) {
    assert.throws(() => verifyStagingUri(`${source}?${option}`), { code: 'DATABASE_STAGING_TLS_REQUIRED' });
  }
});

test('staging requires the exact account and exclusively the database-scoped readWrite grant', async () => {
  const role = { role: 'readWrite', db: 'insiderjobs_staging' };
  const user = { user: 'insiderjobs_staging_app', db: 'admin' };
  const connection = (roles, users) => ({ name: 'insiderjobs_staging', db: { admin: () => ({ command: async () => ({ authInfo: { authenticatedUserRoles: roles, authenticatedUsers: users } }) }) } });
  await verifyStagingDatabase(connection([role], [user]));
  await assert.rejects(verifyStagingDatabase(connection([role, { ...role, db: 'other' }], [user])), { code: 'DATABASE_STAGING_ROLE_MISMATCH' });
  await assert.rejects(verifyStagingDatabase(connection([role], [{ ...user, user: 'other' }])), { code: 'DATABASE_STAGING_ROLE_MISMATCH' });
});

test('driver classification keeps host and credential detail out of the diagnostic', () => {
  for (const [error, expected] of [
    [{ name: 'MongoParseError' }, 'DATABASE_URI_INVALID'],
    [{ name: 'MongoServerSelectionError', cause: { code: 'CERT_HAS_EXPIRED' } }, 'DATABASE_TLS_FAILED'],
    [{ name: 'MongoServerSelectionError' }, 'DATABASE_SERVER_SELECTION_FAILED'],
  ]) {
    const result = databaseDiagnostic({ ...error, message: 'PRIVATE_TEST_SENTINEL' });
    assert.equal(result.code, expected);
    assert.doesNotMatch(JSON.stringify(result), /PRIVATE_TEST_SENTINEL/);
  }
});
