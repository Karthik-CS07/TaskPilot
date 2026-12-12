import { Router } from 'express';
import { handleGetActivityLogs } from '../controllers/activityController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', handleGetActivityLogs);

export default router;
