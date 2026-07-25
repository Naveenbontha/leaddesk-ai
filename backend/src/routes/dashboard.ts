import { Router, Response } from 'express';
import { getDashboardStats } from '../controllers/dashboardController';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, (req, res: Response) => getDashboardStats(req as AuthRequest, res));

export default router;
