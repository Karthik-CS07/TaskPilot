import { Router } from 'express';
import {
  handleDailyPlan,
  handlePriorityRecommendation,
  handleSaveGeneratedTasks,
  handleTaskBreakdown,
} from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';
import {
  validateBreakdownRequest,
  validateDailyPlanRequest,
  validatePriorityRequest,
  validateSaveTasksRequest,
} from '../validators/aiValidator.js';

const router = Router();

router.use(protect);

router.post('/breakdown', validateBreakdownRequest, handleTaskBreakdown);
router.post('/priority', validatePriorityRequest, handlePriorityRecommendation);
router.post('/daily-plan', validateDailyPlanRequest, handleDailyPlan);
router.post('/save-tasks', validateSaveTasksRequest, handleSaveGeneratedTasks);

export default router;
