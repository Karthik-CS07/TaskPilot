import {
  generateDailyPlan,
  generateTaskBreakdown,
  recommendTaskPriority,
  saveGeneratedTasksToProject,
} from '../services/aiService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const handleTaskBreakdown = async (req, res) => {
  const result = await generateTaskBreakdown(req.validatedBody);
  return sendSuccess(res, 200, 'Task breakdown generated successfully.', result);
};

export const handlePriorityRecommendation = async (req, res) => {
  const result = await recommendTaskPriority(req.validatedBody);
  return sendSuccess(
    res,
    200,
    'Priority recommendation generated successfully.',
    result
  );
};

export const handleDailyPlan = async (req, res) => {
  const result = await generateDailyPlan(req.user._id, req.validatedBody);
  return sendSuccess(res, 200, 'Daily work plan generated successfully.', result);
};

export const handleSaveGeneratedTasks = async (req, res) => {
  const result = await saveGeneratedTasksToProject(
    req.user._id,
    req.validatedBody
  );
  return sendSuccess(
    res,
    201,
    `Saved ${result.createdTasks.length} ${
      result.createdTasks.length === 1 ? 'task' : 'tasks'
    } to project.`,
    result
  );
};
