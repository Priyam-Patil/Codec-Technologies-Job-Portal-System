import mongoose from "mongoose";
import { accountModeration } from './moderationFields.js';

const companySchema = new mongoose.Schema({
  ...accountModeration(),
  name: { type: String, required: true },
  sampleCollection: { type: String, maxlength: 80, immutable: true },
  email: { type: String, required: true, unique: true },
  image: { type: String, required: true },
  password: { type: String, required: true },
  tokenVersion: { type: Number, default: 0, select: false },
  resetTokenHash: { type: String, select: false },
  resetTokenExpiresAt: { type: Date, select: false },
  resetRequestedAt: { type: Date, select: false },
});

const Company = mongoose.model("Company", companySchema);

export default Company;
