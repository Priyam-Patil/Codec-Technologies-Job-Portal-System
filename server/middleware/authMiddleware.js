import jwt from "jsonwebtoken";
import Company from "../models/Company.js";
import User from '../models/User.js';
import { getAuth } from '@clerk/express';

export const protectUser = async (req, res, next) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ success: false, message: 'Sign in to continue' });
  const account = await User.findById(userId).select('moderationStatus').lean();
  if (account?.moderationStatus === 'Suspended') return res.status(403).json({ success: false, message: 'Candidate access is suspended. Contact the platform administrator.' });
  req.userId = userId;
  next();
};

export const protectCompany = async (req, res, next) => {
  const token = req.headers.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Not authorized, no token",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (typeof decoded.id !== 'string' || !/^[a-f\d]{24}$/i.test(decoded.id)) throw new Error('Invalid identity');

    req.company = await Company.findById(decoded.id).select("-password +tokenVersion");

    if (!req.company) {
      return res.status(401).json({
        success: false,
        message: "Company not found",
      });
    }
    if ((decoded.tokenVersion ?? 0) !== (req.company.tokenVersion ?? 0)) throw new Error('Session revoked');
    if (req.company.moderationStatus === 'Suspended') return res.status(403).json({ success: false, message: 'Recruiter access is suspended. Contact the platform administrator.' });

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Not authorized, token failed",
    });
  }
};
