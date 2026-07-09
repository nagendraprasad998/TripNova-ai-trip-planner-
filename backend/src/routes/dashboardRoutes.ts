import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware';
import { getDashboardStats, getRecentTrips } from '../controllers/dashboardController';

const router = Router();

router.use(requireAuth);

router.get('/stats', getDashboardStats);
router.get('/recent', getRecentTrips);

export default router;
