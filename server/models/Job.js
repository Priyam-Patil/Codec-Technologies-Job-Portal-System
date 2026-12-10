import mongoose from "mongoose";
import { moderationHistory } from './moderationFields.js';

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  location: { type: String, required: true },
  category: { type: String, required: true },
  level: { type: String, required: true },
  salary: { type: Number, required: true },
  date: { type: Number, required: true },
  visible: { type: Boolean, default: true },
  sampleCollection: { type: String, maxlength: 80, immutable: true },
  jobType: { type: String, enum: ['Full-time', 'Part-time', 'Contract', 'Internship'] },
  workMode: { type: String, enum: ['Remote', 'Hybrid', 'Onsite'] },
  moderationStatus: { type: String, enum: ['Approved', 'Blocked'], default: 'Approved' },
  moderationReason: { type: String, maxlength: 1000, select: false },
  moderatedBy: { type: String, select: false },
  moderatedAt: Date,
  moderationHistory: moderationHistory(),
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Company",
    required: true,
  },
});

const Job = mongoose.model("Job", jobSchema);

export default Job;
