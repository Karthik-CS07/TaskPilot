import { getAuthorizedActivities } from '../services/activityService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const handleGetActivityLogs = async (req, res) => {
  const result = await getAuthorizedActivities(req.user._id, req.query);
  return sendSuccess(res, 200, 'Activity logs retrieved successfully.', result);
};
