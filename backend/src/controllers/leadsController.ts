import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { analyzeLeadWithAI } from '../services/aiService';
import { AuthRequest } from '../middleware/auth';

const createLeadSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  company: z.string().optional(),
  budget: z.enum(['<£1,000', '£1,000–£5,000', '£5,000–£10,000', '£10,000+'], {
    errorMap: () => ({ message: 'Please select a valid budget range' }),
  }),
  projectType: z.string().min(1, 'Project type is required'),
  message: z.string().min(20, 'Message must be at least 20 characters').max(2000),
});

const updateLeadSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  company: z.string().optional(),
  budget: z.enum(['<£1,000', '£1,000–£5,000', '£5,000–£10,000', '£10,000+']).optional(),
  projectType: z.string().optional(),
  message: z.string().min(20).max(2000).optional(),
  status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'CLOSED', 'LOST']).optional(),
  notes: z.string().optional(),
});

// POST /api/leads — Public (lead capture form)
export const createLead = async (req: Request, res: Response): Promise<void> => {
  try {
    const data = createLeadSchema.parse(req.body);

    // Run AI analysis
    const aiAnalysis = analyzeLeadWithAI(data);

    const lead = await prisma.lead.create({
      data: {
        ...data,
        ...aiAnalysis,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Lead submitted successfully! We\'ll be in touch soon.',
      data: lead,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
      });
      return;
    }
    throw error;
  }
};

// GET /api/leads — Protected
export const getLeads = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      page = '1',
      limit = '10',
      search = '',
      status,
      priority,
      budget,
      projectType,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query as Record<string, string>;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { company: { contains: search, mode: 'insensitive' } },
        { projectType: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (budget) where.budget = budget;
    if (projectType) where.projectType = projectType;

    const validSortFields = ['createdAt', 'updatedAt', 'name', 'leadScore', 'budget'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';

    const [leads, total] = await Promise.all([
      prisma.lead.findMany({
        where,
        skip,
        take,
        orderBy: { [sortField]: sortOrder === 'asc' ? 'asc' : 'desc' },
      }),
      prisma.lead.count({ where }),
    ]);

    res.json({
      success: true,
      data: leads,
      pagination: {
        page: parseInt(page),
        limit: take,
        total,
        totalPages: Math.ceil(total / take),
      },
    });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch leads' });
  }
};

// GET /api/leads/:id — Protected
export const getLeadById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const lead = await prisma.lead.findUnique({ where: { id: req.params.id as string } });

    if (!lead) {
      res.status(404).json({ success: false, message: 'Lead not found' });
      return;
    }

    res.json({ success: true, data: lead });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch lead' });
  }
};

// PUT /api/leads/:id — Protected
export const updateLead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = updateLeadSchema.parse(req.body);

    const existing = await prisma.lead.findUnique({ where: { id: req.params.id as string } });
    if (!existing) {
      res.status(404).json({ success: false, message: 'Lead not found' });
      return;
    }

    // Re-run AI analysis if message or key fields changed
    let aiUpdates = {};
    if (data.message || data.budget || data.projectType || data.phone || data.company) {
      const mergedLead = { ...existing, ...data };
      const ai = analyzeLeadWithAI({
        name: mergedLead.name,
        email: mergedLead.email,
        phone: mergedLead.phone,
        company: mergedLead.company,
        budget: mergedLead.budget,
        projectType: mergedLead.projectType,
        message: mergedLead.message,
      });
      aiUpdates = ai;
    }

    const lead = await prisma.lead.update({
      where: { id: req.params.id as string },
      data: { ...data, ...aiUpdates },
    });

    res.json({ success: true, data: lead });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.errors,
      });
      return;
    }
    throw error;
  }
};

// DELETE /api/leads/:id — Protected Admin
export const deleteLead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const existing = await prisma.lead.findUnique({ where: { id: req.params.id as string } });
    if (!existing) {
      res.status(404).json({ success: false, message: 'Lead not found' });
      return;
    }

    await prisma.lead.delete({ where: { id: req.params.id as string } });
    res.json({ success: true, message: 'Lead deleted successfully' });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to delete lead' });
  }
};
