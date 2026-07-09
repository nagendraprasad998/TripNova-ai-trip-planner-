import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/authMiddleware';
import { getAdminStats, getUsersList, getTripsList } from '../controllers/adminController';

const router = Router();

// Apply auth and admin shielding
router.use(requireAuth);
router.use(requireAdmin);

router.get('/stats', getAdminStats);
router.get('/users', getUsersList);
router.get('/trips', getTripsList);

export default router;
