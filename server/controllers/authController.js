import User from '../models/User.js';
import { AUTH_COOKIE_NAME, getAuthCookieOptions } from '../utils/cookies.js';
import { signAuthToken } from '../utils/jwt.js';

/**
 * Returns only safe, non-sensitive user fields for API responses.
 */
const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

/**
 * Issues a signed JWT inside an HTTP-only authentication cookie.
 */
const setAuthCookie = (res, userId) => {
  const token = signAuthToken(userId.toString());
  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
};

/**
 * POST /api/auth/register
 * Registers a regular user account (always defaults role to "user").
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        status: 'error',
        message: 'An account with this email already exists.',
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'user',
    });

    setAuthCookie(res, user._id);

    return res.status(201).json({
      status: 'success',
      message: 'Account registered successfully.',
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 * Authenticates a user and sets an HTTP-only JWT cookie.
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password.',
      });
    }

    setAuthCookie(res, user._id);

    return res.status(200).json({
      status: 'success',
      message: 'Logged in successfully.',
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/logout
 * Clears the HTTP-only authentication cookie.
 */
export const logout = (req, res) => {
  const { maxAge: _maxAge, ...clearOptions } = getAuthCookieOptions();
  res.clearCookie(AUTH_COOKIE_NAME, clearOptions);

  return res.status(200).json({
    status: 'success',
    message: 'Logged out successfully.',
  });
};

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's safe profile.
 */
export const getMe = (req, res) => {
  return res.status(200).json({
    status: 'success',
    user: sanitizeUser(req.user),
  });
};

/**
 * PUT /api/auth/profile
 * Updates safe profile fields (name, avatar) for the authenticated user.
 */
export const updateProfile = async (req, res, next) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      req.validatedProfileUpdates,
      {
        returnDocument: 'after',
        runValidators: true,
      }
    );

    if (!updatedUser) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully.',
      user: sanitizeUser(updatedUser),
    });
  } catch (error) {
    next(error);
  }
};
