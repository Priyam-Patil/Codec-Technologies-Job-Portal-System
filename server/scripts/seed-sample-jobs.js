// No dotenv: requires an explicitly supplied isolated database URI in-process.
import { createHash, randomBytes } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import Job from '../models/Job.js';
import Company from '../models/Company.js';
import { sampleJobs, sampleNamespace } from '../data/sampleJobs.js';

const id = key => new mongoose.Types.ObjectId(createHash('sha256').update(`${sampleNamespace}:${key}`).digest('hex').slice(0, 24));
export function validateSeedTarget(uri) {
  const parsed = new URL(uri);
  const database = parsed.pathname.slice(1);
  const local = parsed.protocol === 'mongodb:' && ['127.0.0.1', 'localhost'].includes(parsed.hostname);
  if (!['mongodb:', 'mongodb+srv:'].includes(parsed.protocol) || parsed.searchParams.has('dbName') ||
    !(database === 'insiderjobs_staging' || (local && ['insiderjobs_demo', 'insiderjobs_sample_tests'].includes(database)))) {
    throw new Error('Sample publishing permits only insiderjobs_staging or explicit loopback demo/test databases');
  }
  return { database, local };
}

export async function publishSamples(connection, { apply = false, now = Date.now() } = {}) {
  const database = connection.name;
  if (!['insiderjobs_staging', 'insiderjobs_demo', 'insiderjobs_sample_tests'].includes(database)) throw new Error('Refusing non-isolated database');
  if (database === 'insiderjobs_staging') {
    // Authenticated user privileges must be exclusively readWrite on this database.
    const status = await connection.db.admin().command({ connectionStatus: 1 });
    const roles = status.authInfo?.authenticatedUserRoles;
    if (!Array.isArray(roles) || !roles.length || roles.some(role => role.role !== 'readWrite' || role.db !== database)) {
      throw new Error('Staging requires exclusively readWrite on insiderjobs_staging');
    }
  }
  const rows = sampleJobs(now);
  // Complete collision preflight before any write. No existing document is updated.
  for (const row of rows) {
    for (const [Model, key] of [[Job, `job-${row.key}`], [Company, `company-${row.companyName}`]]) {
      const existing = await Model.findById(id(key)).lean();
      if (existing && existing.sampleCollection !== sampleNamespace) throw new Error('Existing document collision; no overwrite permitted');
    }
    const email = `${id(`company-${row.companyName}`)}@samples.example.test`;
    const collision = await Company.findOne({ email }).lean();
    if (collision && String(collision._id) !== String(id(`company-${row.companyName}`))) throw new Error('Existing company email collision');
  }
  let inserted = 0;
  if (apply) {
    const password = await bcrypt.hash(randomBytes(48).toString('base64url'), 10);
    for (const { key, companyName, image, ...job } of rows) {
      const companyId = id(`company-${companyName}`);
      await Company.updateOne({ _id: companyId, sampleCollection: sampleNamespace }, { $setOnInsert: {
        name: companyName, email: `${companyId}@samples.example.test`, image, password, sampleCollection: sampleNamespace,
      } }, { upsert: true, runValidators: true });
      const result = await Job.updateOne({ _id: id(`job-${key}`), sampleCollection: sampleNamespace }, { $setOnInsert: {
        ...job, companyId, sampleCollection: sampleNamespace, visible: true, moderationStatus: 'Approved',
      } }, { upsert: true, runValidators: true });
      inserted += result.upsertedCount;
    }
  }
  return { database, mode: apply ? 'apply' : 'dry-run', planned: rows.length, inserted, existing: await Job.countDocuments({ sampleCollection: sampleNamespace }) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const uri = process.env.SAMPLE_DATABASE_URI;
    if (!uri) throw new Error('Supply SAMPLE_DATABASE_URI securely in the process environment; no environment file is read');
    const { database } = validateSeedTarget(uri);
    await mongoose.connect(uri, { autoIndex: false, serverSelectionTimeoutMS: 10000 });
    if (mongoose.connection.name !== database) throw new Error('Database target mismatch');
    console.log(JSON.stringify(await publishSamples(mongoose.connection, { apply: process.argv.includes('--apply') })));
  } catch {
    console.error('Sample publishing refused or failed. Check isolated target, grants, connectivity and collision preflight; connection details suppressed.');
    process.exitCode = 1;
  } finally { await mongoose.disconnect(); }
}
