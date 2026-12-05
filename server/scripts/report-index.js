import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import JobReport from '../models/JobReport.js';

// Read-only unless the owner explicitly invokes --apply after reviewing impact.
try {
  await connectDB();
  const duplicates = await JobReport.aggregate([
    { $group: { _id: { jobId: '$jobId', reporterId: '$reporterId' }, count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } }, { $count: 'groups' },
  ]);
  const indexes = await JobReport.collection.indexes().catch(error => {
    if (error.code === 26) return [];
    throw error;
  });
  console.log(`Duplicate report groups: ${duplicates[0]?.groups || 0}`);
  console.log(`Report uniqueness index installed: ${indexes.some(index => index.unique && index.key.jobId === 1 && index.key.reporterId === 1)}`);
  if (process.argv.includes('--apply')) {
    if (duplicates.length) throw new Error('Review existing duplicates manually');
    await JobReport.collection.createIndex({ jobId: 1, reporterId: 1 }, { unique: true });
    console.log('Report uniqueness index installed');
  }
} catch { console.error('Report index check could not complete. Check configuration and duplicate counts.'); process.exitCode = 1; }
finally { await mongoose.disconnect(); }
