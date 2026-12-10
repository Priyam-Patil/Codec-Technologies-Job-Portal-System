import express from "express";
import { getJobs, getJobById } from "../controllers/jobController.js";

import { reportJob } from '../controllers/adminController.js';
import { protectUser } from '../middleware/authMiddleware.js';
import { rateLimit } from '../middleware/security.js';

const router = express.Router();

// route to get all jobs data
router.get("/", getJobs);

// route to get a single job by id
router.get("/:id", getJobById);
router.post("/:id/report", protectUser, rateLimit({ limit: 10 }), reportJob);

export default router;