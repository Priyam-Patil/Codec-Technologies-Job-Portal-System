import express from 'express';
import { statistics, listJobs, moderateJob, listReports, reviewReport, listAccounts, moderateAccount } from '../controllers/adminController.js';

const router = express.Router();
// The entire router is protected at its app mount, before any handler executes.
router.get('/statistics', statistics);
router.get('/jobs', listJobs);
router.put('/jobs/:id/moderation', moderateJob);
router.get('/reports', listReports);
router.put('/reports/:id', reviewReport);
router.get('/accounts/:kind', listAccounts);
router.put('/accounts/:kind/:id/moderation', moderateAccount);
export default router;
