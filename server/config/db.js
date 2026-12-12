import mongoose from 'mongoose';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersAttached = false;

/**
 * Connects to MongoDB using process.env.MONGODB_URI.
 * Throws if configuration is missing or initial connection fails.
 */
export const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }

  if (!listenersAttached) {
    mongoose.connection.on('error', (err) => {
      console.error(`MongoDB runtime error: ${err.message}`);
    });
    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected.');
    });
    listenersAttached = true;
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(
      `MongoDB connected: ${conn.connection.host} (database: ${conn.connection.name})`
    );
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    throw error;
  }
};

/**
 * Returns sanitized database status for health-check endpoints without exposing secrets.
 */
export const getDatabaseStatus = () => {
  const { readyState, name } = mongoose.connection;

  return {
    connected: readyState === 1,
    state: READY_STATE_LABELS[readyState] || 'unknown',
    database: readyState === 1 ? name : null,
  };
};
