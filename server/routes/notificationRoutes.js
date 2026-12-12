import { Router } from 'express';
import {
  handleGetNotifications,
  handleMarkNotificationRead,
} from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

const router = Router();

router.use(protect);

router.get('/', handleGetNotifications);
router.patch('/:id/read', validateObjectId('id'), handleMarkNotificationRead);

export default router;
