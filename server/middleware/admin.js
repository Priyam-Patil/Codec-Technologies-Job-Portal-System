import { clerkClient } from '@clerk/express';
import { protectUser } from './authMiddleware.js';

// Only trusted Clerk Backend API private metadata grants access. Public metadata,
// request bodies and recruiter JWTs cannot grant this role. No cached role means
// removal takes effect on the next request, even with an existing session.
export function createAdminGuard(lookup = id => clerkClient.users.getUser(id)) {
  return [protectUser, async (req, res, next) => {
    try {
      const identity = await lookup(req.userId);
      if (identity.id !== req.userId || identity.privateMetadata?.role !== 'admin')
        return res.status(403).json({ success: false, message: 'Administrator access required' });
      req.lookupAdminIdentity = lookup;
      next();
    } catch {
      res.status(503).json({ success: false, message: 'Administrator authorization is temporarily unavailable' });
    }
  }];
}
