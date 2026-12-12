import {
  addProjectMember,
  createProject,
  deleteProject,
  getProjectById,
  listUserProjects,
  updateProject,
} from '../services/projectService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const handleCreateProject = async (req, res) => {
  const project = await createProject(req.user._id, req.validatedBody);
  return sendSuccess(res, 201, 'Project created successfully.', { project });
};

export const handleGetProjects = async (req, res) => {
  const result = await listUserProjects(req.user._id, req.query);
  return sendSuccess(res, 200, 'Projects retrieved successfully.', result);
};

export const handleGetProjectById = async (req, res) => {
  const project = await getProjectById(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'Project retrieved successfully.', { project });
};

export const handleUpdateProject = async (req, res) => {
  const project = await updateProject(req.params.id, req.user._id, req.validatedBody);
  return sendSuccess(res, 200, 'Project updated successfully.', { project });
};

export const handleDeleteProject = async (req, res) => {
  const result = await deleteProject(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'Project deleted successfully.', result);
};

export const handleAddProjectMember = async (req, res) => {
  const project = await addProjectMember(
    req.params.id,
    req.user._id,
    req.validatedBody
  );
  return sendSuccess(res, 200, 'Project member added successfully.', { project });
};
