import { Router } from 'express';
import {
  getMe,
  login,
  logout,
  register,
  updateProfile,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import {
  validateLogin,
  validateProfileUpdate,
  validateRegister,
} from '../validators/authValidator.js';

const router = Router();

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.put('/profile', protect, validateProfileUpdate, updateProfile);

export default router;
