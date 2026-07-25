import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';

export const getDashboardStats = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalLeads,
      todayLeads,
      newLeads,
      contactedLeads,
      closedLeads,
      highPriorityLeads,
      monthlyData,
      statusBreakdown,
      budgetBreakdown,
      priorityBreakdown,
      projectTypeBreakdown,
      recentLeads,
    ] = await Promise.all([
      prisma.lead.count(),
      prisma.lead.count({ where: { createdAt: { gte: todayStart } } }),
      prisma.lead.count({ where: { status: 'NEW' } }),
      prisma.lead.count({ where: { status: 'CONTACTED' } }),
      prisma.lead.count({ where: { status: 'CLOSED' } }),
      prisma.lead.count({ where: { priority: 'HIGH' } }),
      prisma.lead.findMany({
        where: {
          createdAt: {
            gte: new Date(new Date().setMonth(new Date().getMonth() - 6)),
          },
        },
        select: {
          createdAt: true,
        },
      }),
      // Status breakdown
      prisma.lead.groupBy({ by: ['status'], _count: { id: true } }),
      // Budget breakdown
      prisma.lead.groupBy({ by: ['budget'], _count: { id: true } }),
      // Priority breakdown
      prisma.lead.groupBy({ by: ['priority'], _count: { id: true } }),
      // Project type breakdown
      prisma.lead.groupBy({ by: ['projectType'], _count: { id: true } }),
      // Recent leads
      prisma.lead.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          id: true,
          name: true,
          email: true,
          budget: true,
          status: true,
          leadScore: true,
          priority: true,
          createdAt: true,
        },
      }),
    ]);

    // Process monthlyData in JS to be database-agnostic
    const monthlyGroups: Record<string, number> = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const label = d.toLocaleString('en-US', { month: 'short', year: 'numeric' });
      monthlyGroups[label] = 0;
    }

    (monthlyData as { createdAt: Date }[]).forEach((lead) => {
      const label = new Date(lead.createdAt).toLocaleString('en-US', { month: 'short', year: 'numeric' });
      if (monthlyGroups[label] !== undefined) {
        monthlyGroups[label]++;
      }
    });

    const processedMonthlyLeads = Object.entries(monthlyGroups).map(([month, count]) => ({
      month,
      count,
    }));

    const thisMonthLeads = await prisma.lead.count({
      where: { createdAt: { gte: monthStart } },
    });

    res.json({
      success: true,
      data: {
        stats: {
          totalLeads,
          todayLeads,
          newLeads,
          contactedLeads,
          closedLeads,
          highPriorityLeads,
          thisMonthLeads,
        },
        charts: {
          monthlyLeads: processedMonthlyLeads,
          statusBreakdown: statusBreakdown.map((d) => ({
            status: d.status,
            count: d._count.id,
          })),
          budgetBreakdown: budgetBreakdown.map((d) => ({
            budget: d.budget,
            count: d._count.id,
          })),
          priorityBreakdown: priorityBreakdown.map((d) => ({
            priority: d.priority,
            count: d._count.id,
          })),
          projectTypeBreakdown: projectTypeBreakdown.map((d) => ({
            type: d.projectType,
            count: d._count.id,
          })),
        },
        recentLeads,
      },
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard data' });
  }
};
