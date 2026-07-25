import { Router, Response } from 'express';
import {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
} from '../controllers/leadsController';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

// Public - lead capture form submission
router.post('/', (req, res) => createLead(req, res));

// Protected routes
router.get('/', authenticate, (req, res: Response) => getLeads(req as AuthRequest, res));
router.get('/:id', authenticate, (req, res: Response) => getLeadById(req as AuthRequest, res));
router.put('/:id', authenticate, (req, res: Response) => updateLead(req as AuthRequest, res));
router.delete('/:id', authenticate, requireAdmin, (req, res: Response) => deleteLead(req as AuthRequest, res));

export default router;
