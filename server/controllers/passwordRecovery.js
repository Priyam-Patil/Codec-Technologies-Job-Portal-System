import { randomBytes, createHash } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import bcrypt from 'bcrypt';
import Company from '../models/Company.js';

const digest = token => createHash('sha256').update(token).digest('hex');
const invalid = res => res.status(400).json({ success: false, message: 'Invalid or expired recovery link' });
export function recoveryOrigin() {
  try {
    const url = new URL(process.env.RECRUITER_RESET_ORIGIN);
    const local = ['localhost', '127.0.0.1'].includes(url.hostname);
    if ((url.protocol !== 'https:' && !(local && url.protocol === 'http:')) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) return null;
    return url.origin;
  } catch { return null; }
}
async function sendEmail(to, subject, text) {
  try {
    const result = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(5000),
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject, text }) });
    return result.ok;
  } catch { return false; }
}

export async function requestPasswordReset(req, res) {
  const origin = recoveryOrigin();
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ success: false, message: 'Provide a valid email address' });
  if (!origin || !process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) return res.status(202).json({ success: true, message: 'If an eligible account exists and delivery is configured, a recovery link will be emailed.' });
  const started = Date.now();
  const token = randomBytes(32).toString('hex');
  const hash = digest(token);
  try {
    // Atomic account cooldown also limits distributed requests across app instances.
    const company = await Company.findOneAndUpdate({ email: { $regex: `^${email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
      moderationStatus: { $ne: 'Suspended' }, $or: [{ resetRequestedAt: { $exists: false } }, { resetRequestedAt: { $lte: new Date(started - 15 * 60000) } }] },
    { $set: { resetRequestedAt: new Date(started), resetTokenHash: hash, resetTokenExpiresAt: new Date(started + 20 * 60000) } }, { returnDocument: 'after' });
    if (company) {
      // Fragment avoids sending the token in frontend HTTP request URLs/referrers.
      const sent = await sendEmail(company.email, 'InsiderJobs recruiter password recovery', `Use this single-use link within 20 minutes: ${origin}/recruiter-reset#token=${token}\nIf you did not request this, ignore this email. Your password has not changed.`);
      if (!sent) await Company.updateOne({ _id: company._id, resetTokenHash: hash }, { $unset: { resetTokenHash: 1, resetTokenExpiresAt: 1 } });
    }
  } finally {
    // Same response floor for absent, cooldown, suspended and eligible accounts.
    await delay(Math.max(0, 5500 - (Date.now() - started)));
  }
  res.status(202).json({ success: true, message: 'If an eligible account exists and delivery succeeds, a recovery link will be emailed. Check your inbox and spam folder.' });
}

export async function resetPassword(req, res) {
  const { token, password } = req.body;
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) return invalid(res);
  if (typeof password !== 'string' || password.length < 10 || Buffer.byteLength(password) > 72) return res.status(400).json({ success: false, message: 'Use a password of 10–72 bytes' });
  const hash = digest(token);
  const query = { resetTokenHash: hash, resetTokenExpiresAt: { $gt: new Date() }, moderationStatus: { $ne: 'Suspended' } };
  if (!await Company.exists(query)) return invalid(res);
  const passwordHash = await bcrypt.hash(password, 12);
  const company = await Company.findOneAndUpdate(query, { $set: { password: passwordHash }, $inc: { tokenVersion: 1 }, $unset: { resetTokenHash: 1, resetTokenExpiresAt: 1 } }, { returnDocument: 'after' });
  if (!company) return invalid(res); // Atomic token consumption handles simultaneous requests.
  if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) await sendEmail(company.email, 'InsiderJobs recruiter password changed', 'Your recruiter password was changed and previous sessions were revoked. If you did not make this change, contact the platform administrator.');
  res.json({ success: true, message: 'Password updated. Sign in again with your new password.' });
}
