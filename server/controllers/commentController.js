import {
  createTaskComment,
  getTaskComments,
} from '../services/commentService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const handleCreateTaskComment = async (req, res) => {
  const comment = await createTaskComment(
    req.params.id,
    req.user._id,
    req.validatedBody.content
  );
  return sendSuccess(res, 201, 'Comment added successfully.', { comment });
};

export const handleGetTaskComments = async (req, res) => {
  const result = await getTaskComments(req.params.id, req.user._id, req.query);
  return sendSuccess(res, 200, 'Comments retrieved successfully.', result);
};
