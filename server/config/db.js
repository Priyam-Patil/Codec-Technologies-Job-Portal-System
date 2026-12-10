import mongoose from 'mongoose';
import { databaseDiagnostic } from '../utils/databaseDiagnostic.js';
import { isIsolatedStaging } from './staging.js';

let pending;
let verifiedConnection;
const stagingDatabase = 'insiderjobs_staging';
const stagingUser = 'insiderjobs_staging_app';

function databaseError(code) {
  return Object.assign(new Error('Database configuration verification failed'), { code });
}

export async function verifyStagingDatabase(connection) {
  const { authInfo } = await connection.db.admin().command({ connectionStatus: 1 });
  const users = authInfo?.authenticatedUsers;
  const roles = authInfo?.authenticatedUserRoles;
  if (connection.name !== stagingDatabase || users?.length !== 1 || users[0].user !== stagingUser ||
      roles?.length !== 1 || roles[0].role !== 'readWrite' || roles[0].db !== stagingDatabase) {
    throw databaseError('DATABASE_STAGING_ROLE_MISMATCH');
  }
}

export function verifyStagingUri(uri) {
  // Parsing options does not open a socket.
  const { options } = new mongoose.mongo.MongoClient(uri);
  if (options.dbName !== stagingDatabase || options.credentials?.username !== stagingUser) {
    throw databaseError('DATABASE_STAGING_TARGET_MISMATCH');
  }
  // The driver translates URI bypass flags into these Node TLS options.
  if (options.tls !== true || options.rejectUnauthorized === false || options.checkServerIdentity ||
      process.env.NODE_TLS_REJECT_UNAUTHORIZED === '0') {
    throw databaseError('DATABASE_STAGING_TLS_REQUIRED');
  }
}

async function openDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri?.trim()) throw databaseError('DATABASE_URI_MISSING');
  const options = { autoIndex: false, autoCreate: false, serverSelectionTimeoutMS: 10000 };
  const staging = isIsolatedStaging();
  if (staging) verifyStagingUri(uri);
  await mongoose.connect(uri, options);
  if (staging) {
    try { await verifyStagingDatabase(mongoose.connection); }
    catch (error) { await mongoose.disconnect(); throw error; }
  }
  verifiedConnection = mongoose.connection;
  return verifiedConnection;
}

export default async function connectDB() {
  if (pending) return pending;
  if (verifiedConnection?.readyState === 1) return verifiedConnection;
  pending = openDatabase().catch(error => {
    if (isIsolatedStaging() || process.env.VERCEL_ENV === 'preview') {
      console.error(`[insiderjobs-db] ${databaseDiagnostic(error).code}`);
    }
    throw error;
  }).finally(() => { pending = undefined; });
  return pending;
}
