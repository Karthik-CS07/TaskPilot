import jwt from 'jsonwebtoken';

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || !secret.trim()) {
    throw new Error('JWT_SECRET is not configured in environment variables.');
  }
  return secret;
};

/**
 * Signs a JWT carrying the authenticated user's ID.
 */
export const signAuthToken = (userId) => {
  return jwt.sign({ id: userId }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * Verifies a JWT and returns its decoded payload.
 */
export const verifyAuthToken = (token) => {
  return jwt.verify(token, getJwtSecret());
};
