import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  reporterId: { type: String, required: true, select: false },
  reason: { type: String, required: true, maxlength: 1000 },
  status: { type: String, enum: ['Open', 'Resolved', 'Dismissed'], default: 'Open' },
  resolution: { type: String, maxlength: 1000 },
  reviewedBy: { type: String, select: false },
  reviewedAt: Date,
}, { timestamps: true });
schema.index({ jobId: 1, reporterId: 1 }, { unique: true });
export default mongoose.model('JobReport', schema);
