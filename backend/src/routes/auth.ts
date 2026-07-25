import { Router } from 'express';
import { login, getProfile, updateProfile, updatePassword } from '../controllers/authController';
import { authenticate, AuthRequest } from '../middleware/auth';
import { Response } from 'express';

const router = Router();

router.post('/login', login);
router.get('/me', authenticate, (req, res: Response) => getProfile(req as AuthRequest, res));
router.put('/profile', authenticate, (req, res: Response) => updateProfile(req as AuthRequest, res));
router.put('/password', authenticate, (req, res: Response) => updatePassword(req as AuthRequest, res));

export default router;
