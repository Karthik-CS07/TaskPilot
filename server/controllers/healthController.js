import { getDatabaseStatus } from '../config/db.js';

/**
 * Returns server and database connectivity status without exposing secrets.
 */
export const getHealthStatus = (req, res) => {
  const database = getDatabaseStatus();
  const statusCode = database.connected ? 200 : 503;

  res.status(statusCode).json({
    status: database.connected ? 'ok' : 'degraded',
    service: 'TaskPilot AI API',
    server: 'running',
    database,
    timestamp: new Date().toISOString(),
  });
};
