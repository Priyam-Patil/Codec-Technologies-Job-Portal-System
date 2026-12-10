import mongoose from 'mongoose';
import { databaseDiagnostic } from '../utils/databaseDiagnostic.js';

let pending;
let verifiedConnection;
const publicationBranch = 'codex/insiderjobs-publication-20261210';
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

async function openDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri?.trim()) throw databaseError('DATABASE_URI_MISSING');
  const options = { autoIndex: false, autoCreate: false, serverSelectionTimeoutMS: 10000 };
  const staging = process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_GIT_COMMIT_REF === publicationBranch;
  if (staging) {
    // MongoClient parses the effective database and credentials without opening a socket.
    const { options: parsed } = new mongoose.mongo.MongoClient(uri);
    if (parsed.dbName !== stagingDatabase || parsed.credentials?.username !== stagingUser) {
      throw databaseError('DATABASE_STAGING_TARGET_MISMATCH');
    }
  }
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
    if (process.env.VERCEL_ENV === 'preview') {
      console.error(`[insiderjobs-db] ${databaseDiagnostic(error).code}`);
    }
    throw error;
  }).finally(() => { pending = undefined; });
  return pending;
}
