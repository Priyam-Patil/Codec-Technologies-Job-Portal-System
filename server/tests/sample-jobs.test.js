import { test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import { sampleJobs, sampleNamespace } from '../data/sampleJobs.js';
import { publishSamples, validateSeedTarget } from '../scripts/seed-sample-jobs.js';

test('sample catalogue has 25 unique, complete, clearly fictional opportunities', () => {
  const jobs = sampleJobs(1800000000000);
  assert.equal(jobs.length, 25);
  assert.equal(new Set(jobs.map(job => job.title)).size, 25);
  assert.equal(new Set(jobs.map(job => job.category)).size, 18);
  assert.deepEqual(new Set(jobs.map(job => job.location)), new Set(['Bengaluru','Hyderabad','Pune','Mumbai','Chennai','Belagavi','Mysuru','Remote']));
  for (const job of jobs) {
    assert.match(job.title, /\(Sample\)$/); assert.match(job.companyName, /Fictional/);
    assert.match(job.description, /Fictional demonstration opportunity/);
    assert.match(job.description, /Responsibilities[\s\S]*Qualifications[\s\S]*Required skills/);
    assert.ok(job.salary > 0); assert.ok(job.date <= 1800000000000 && job.date > 1800000000000 - 7 * 86400000);
    assert.ok(['Full-time','Part-time','Contract','Internship'].includes(job.jobType));
  }
});

test('seed targets reject production, alternate database and URI dbName overrides', () => {
  assert.equal(validateSeedTarget('mongodb://127.0.0.1:27017/insiderjobs_demo').database, 'insiderjobs_demo');
  assert.equal(validateSeedTarget('mongodb://host/insiderjobs_staging').database, 'insiderjobs_staging');
  for (const uri of ['mongodb://127.0.0.1:27017/production','mongodb://host/insiderjobs_test','mongodb://host/insiderjobs_staging?dbName=production']) assert.throws(() => validateSeedTarget(uri));
});

test('dry run writes nothing; publishing is deterministic, insert-only and idempotent', async () => {
  const mongo = await MongoMemoryServer.create();
  try {
    await mongoose.connect(mongo.getUri('insiderjobs_sample_tests'));
    await Promise.all([Company.init(), Job.init()]);
    const genuine = await Company.create({ name:'Genuine Co',email:'real@example.test',image:'https://example.test/logo.png',password:'hash' });
    const existing = await Job.create({title:'Genuine opening',description:'Original record',location:'Delhi',category:'Technology',level:'Senior',salary:1,date:Date.now(),companyId:genuine._id});
    const dry = await publishSamples(mongoose.connection,{apply:false});
    assert.equal(dry.planned,25); assert.equal(dry.inserted,0); assert.equal(await Job.countDocuments(),1);
    const first = await publishSamples(mongoose.connection,{apply:true});
    assert.equal(first.inserted,25); assert.equal(await Job.countDocuments(),26);
    const second = await publishSamples(mongoose.connection,{apply:true});
    assert.equal(second.inserted,0); assert.equal(await Job.countDocuments(),26);
    assert.equal(String((await Job.findById(existing._id)).companyId),String(genuine._id));
    assert.equal(await Job.countDocuments({sampleCollection:sampleNamespace}),25);
    const mismatch = await Company.findOne({sampleCollection:sampleNamespace});
    const referenced = await Job.findOne({sampleCollection:sampleNamespace});
    assert.equal(String(referenced.companyId),String(mismatch._id));
  } finally { await mongoose.disconnect(); await mongo.stop(); }
});
