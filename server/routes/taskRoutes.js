import { Router } from 'express';
import {
  handleCreateTaskComment,
  handleGetTaskComments,
} from '../controllers/commentController.js';
import {
  handleCreateTask,
  handleDeleteTask,
  handleGetProjectTasks,
  handleGetTaskById,
  handleGetTasks,
  handleUpdateTask,
  handleUpdateTaskPriority,
  handleUpdateTaskStatus,
} from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { validateCreateComment } from '../validators/commentValidator.js';
import {
  validateCreateTask,
  validateTaskPriority,
  validateTaskStatus,
  validateUpdateTask,
} from '../validators/taskValidator.js';

const router = Router();

router.use(protect);

router.post('/', validateCreateTask, handleCreateTask);
router.get('/', handleGetTasks);
router.get(
  '/project/:projectId',
  validateObjectId('projectId'),
  handleGetProjectTasks
);

router.get('/:id', validateObjectId('id'), handleGetTaskById);
router.put('/:id', validateObjectId('id'), validateUpdateTask, handleUpdateTask);
router.delete('/:id', validateObjectId('id'), handleDeleteTask);
router.patch(
  '/:id/status',
  validateObjectId('id'),
  validateTaskStatus,
  handleUpdateTaskStatus
);
router.patch(
  '/:id/priority',
  validateObjectId('id'),
  validateTaskPriority,
  handleUpdateTaskPriority
);

router.post(
  '/:id/comments',
  validateObjectId('id'),
  validateCreateComment,
  handleCreateTaskComment
);
router.get('/:id/comments', validateObjectId('id'), handleGetTaskComments);

export default router;
