import Job from '../models/Job.js';
import User from '../models/User.js';
import Company from '../models/Company.js';
import JobApplication from '../models/JobApplication.js';
import JobReport from '../models/JobReport.js';
import { objectId, text } from '../utils/validation.js';

const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const pageNumber = value => {
  if (value === undefined) return 1;
  if (typeof value !== 'string' || !/^[1-9]\d{0,4}$/.test(value)) fail(400, 'Invalid page');
  return Number(value);
};
export async function statistics(req, res) {
  const [jobs, candidates, recruiters, applications, blockedJobs, openReports] = await Promise.all([
    Job.countDocuments(), User.countDocuments(), Company.countDocuments(), JobApplication.countDocuments(),
    Job.countDocuments({ moderationStatus: 'Blocked' }), JobReport.countDocuments({ status: 'Open' }),
  ]);
  res.json({ success: true, statistics: { jobs, candidates, recruiters, applications, blockedJobs, openReports } });
}
export async function listJobs(req, res) {
  const page = pageNumber(req.query.page);
  const filter = {};
  if (req.query.status === 'Blocked') filter.moderationStatus = 'Blocked';
  else if (req.query.status === 'Approved') filter.moderationStatus = { $ne: 'Blocked' };
  else if (req.query.status) fail(400, 'Invalid moderation filter');
  const [jobs, total] = await Promise.all([
    Job.find(filter).select('title location visible companyId moderationStatus +moderationReason moderatedAt +moderationHistory')
      .populate('companyId', 'name').sort({ _id: -1 }).skip((page - 1) * 20).limit(20).lean(),
    Job.countDocuments(filter),
  ]);
  res.json({ success: true, jobs, page, total, pages: Math.ceil(total / 20) });
}
export async function moderateJob(req, res) {
  const { status } = req.body;
  const reason = text(req.body.reason, 1000);
  if (!objectId(req.params.id) || !['Approved', 'Blocked'].includes(status) || !reason)
    fail(400, 'Provide a valid job, moderation status and reason');
  // Decision and actor stored atomically with the job; recruiter fields are not changed.
  const at = new Date();
  const job = await Job.findByIdAndUpdate(req.params.id, { $set: {
    moderationStatus: status, moderationReason: reason, moderatedBy: req.userId, moderatedAt: new Date(),
  }, $push: { moderationHistory: { $each: [{ status, reason, actor: req.userId, at }], $slice: -50 } } }, { returnDocument: 'after', runValidators: true }).select('_id moderationStatus +moderationReason moderatedAt');
  if (!job) fail(404, 'Job not found');
  res.json({ success: true, job });
}
export async function reportJob(req, res) {
  const reason = text(req.body.reason, 1000);
  if (!objectId(req.params.id) || !reason) fail(400, 'Provide a valid job and report reason');
  if (!await Job.exists({ _id: req.params.id, visible: true, moderationStatus: { $ne: 'Blocked' } })) fail(404, 'Job unavailable');
  // Idempotent normal submissions; concurrent uniqueness requires the compound
  // index, installed only after the documented persistent-database review.
  await JobReport.updateOne({ jobId: req.params.id, reporterId: req.userId }, {
    $setOnInsert: { jobId: req.params.id, reporterId: req.userId, reason, status: 'Open' },
  }, { upsert: true, runValidators: true });
  res.json({ success: true, message: 'Report received for administrator review' });
}
export async function listReports(req, res) {
  const page = pageNumber(req.query.page);
  const filter = {};
  if (req.query.status) {
    if (!['Open', 'Resolved', 'Dismissed'].includes(req.query.status)) fail(400, 'Invalid report filter');
    filter.status = req.query.status;
  }
  const [reports, total] = await Promise.all([
    JobReport.find(filter).populate('jobId', 'title moderationStatus').sort({ _id: -1 }).skip((page - 1) * 20).limit(20).lean(),
    JobReport.countDocuments(filter),
  ]);
  res.json({ success: true, reports, page, total, pages: Math.ceil(total / 20) });
}
export async function reviewReport(req, res) {
  const resolution = text(req.body.resolution, 1000);
  if (!objectId(req.params.id) || !['Resolved', 'Dismissed'].includes(req.body.status) || !resolution)
    fail(400, 'Provide a valid report, review status and resolution');
  const report = await JobReport.findByIdAndUpdate(req.params.id, { $set: {
    status: req.body.status, resolution, reviewedBy: req.userId, reviewedAt: new Date(),
  } }, { returnDocument: 'after', runValidators: true });
  if (!report) fail(404, 'Report not found');
  res.json({ success: true, report });
}

const accountModel = kind => {
  if (!['candidates', 'recruiters'].includes(kind)) fail(400, 'Invalid account type');
  return kind === 'candidates' ? User : Company;
};
export async function listAccounts(req, res) {
  const Model = accountModel(req.params.kind), page = pageNumber(req.query.page), filter = {};
  if (req.query.status === 'Suspended') filter.moderationStatus = 'Suspended';
  else if (req.query.status === 'Active') filter.moderationStatus = { $ne: 'Suspended' };
  else if (req.query.status) fail(400, 'Invalid account filter');
  const [accounts, total] = await Promise.all([
    Model.find(filter).select('name moderationStatus +moderationReason moderatedAt +moderationHistory').sort({ _id: -1 }).skip((page-1)*20).limit(20).lean(),
    Model.countDocuments(filter),
  ]);
  res.json({ success: true, accounts, page, total, pages: Math.ceil(total/20) });
}
export async function moderateAccount(req, res) {
  const { kind, id } = req.params, Model = accountModel(kind);
  const { status, confirm } = req.body, reason = text(req.body.reason, 1000);
  if (confirm !== true || !['Active','Suspended'].includes(status) || !reason ||
    (kind === 'recruiters' ? !objectId(id) : !/^[\w-]{1,128}$/.test(id))) fail(400, 'Confirm a valid account, decision and reason');
  if (kind === 'candidates') {
    if (id === req.userId) fail(403, 'Administrators cannot moderate their own access');
    if (!await User.exists({ _id:id })) fail(404, 'Account not found');
    let identity;
    try { identity = await req.lookupAdminIdentity(id); }
    catch { fail(503, 'Account authorization is temporarily unavailable'); }
    if (identity.id !== id || identity.privateMetadata?.role === 'admin') fail(403, 'Administrator accounts require owner review');
  }
  const at = new Date();
  const account = await Model.findByIdAndUpdate(id, {
    $set: { moderationStatus:status, moderationReason:reason, moderatedBy:req.userId, moderatedAt:at },
    $push: { moderationHistory: { $each:[{status,reason,actor:req.userId,at}], $slice:-50 } },
  }, { returnDocument:'after', runValidators:true }).select('_id name moderationStatus');
  if (!account) fail(404, 'Account not found');
  res.json({ success:true, account });
}
