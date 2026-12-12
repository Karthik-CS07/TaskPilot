import { Router } from 'express';
import {
  handleAddProjectMember,
  handleCreateProject,
  handleDeleteProject,
  handleGetProjectById,
  handleGetProjects,
  handleUpdateProject,
} from '../controllers/projectController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import {
  validateAddProjectMember,
  validateCreateProject,
  validateUpdateProject,
} from '../validators/projectValidator.js';

const router = Router();

router.use(protect);

router.post('/', validateCreateProject, handleCreateProject);
router.get('/', handleGetProjects);
router.get('/:id', validateObjectId('id'), handleGetProjectById);
router.put('/:id', validateObjectId('id'), validateUpdateProject, handleUpdateProject);
router.delete('/:id', validateObjectId('id'), handleDeleteProject);
router.post(
  '/:id/members',
  validateObjectId('id'),
  validateAddProjectMember,
  handleAddProjectMember
);

export default router;
