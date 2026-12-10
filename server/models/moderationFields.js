import mongoose from 'mongoose';

// Keep the most recent 50 decisions atomically with each moderated resource.
// This is a bounded operational history, not an immutable compliance ledger.
export const moderationHistory = () => ({ type: [new mongoose.Schema({
  status: { type: String, required: true }, reason: { type: String, maxlength: 1000, required: true },
  actor: { type: String, required: true }, at: { type: Date, required: true },
}, { _id: false })], select: false, default: undefined });
export const accountModeration = () => ({
  moderationStatus: { type: String, enum: ['Active', 'Suspended'], default: 'Active' },
  moderationReason: { type: String, maxlength: 1000, select: false },
  moderatedBy: { type: String, select: false }, moderatedAt: Date,
  moderationHistory: moderationHistory(),
});
