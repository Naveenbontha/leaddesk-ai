import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  Users,
  Star,
  Zap,
  Calendar,
  ArrowUpRight,
  Clock,
} from 'lucide-react';

import { dashboardApi } from '../services/api';
import type { DashboardData, DashboardStats, Lead } from '../types';
import { AppHeader } from '../components/layout/Sidebar';
import {
  formatDate,
  formatRelative,
  getStatusColor,
  getPriorityColor,
  cn,
} from '../lib/utils';

// ─── Colour maps ────────────────────────────────────────────────────────────
const STATUS_COLORS: Record<string, string> = {
  NEW: '#6366F1',
  CONTACTED: '#F59E0B',
  QUALIFIED: '#8B5CF6',
  PROPOSAL: '#06B6D4',
  CLOSED: '#10B981',
  LOST: '#EF4444',
};

const BUDGET_COLORS = ['#6366F1', '#8B5CF6', '#06B6D4', '#10B981'];

// ─── Animation variants ──────────────────────────────────────────────────────
const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

// ─── Animated Counter ────────────────────────────────────────────────────────
function useCounter(target: number, duration = 1200) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (target === 0) return;
    const steps = 40;
    const increment = target / steps;
    const interval = duration / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, interval);
    return () => clearInterval(timer);
  }, [target, duration]);
  return count;
}

// ─── Skeleton ────────────────────────────────────────────────────────────────
const SkeletonCard: React.FC = () => (
  <div className="bg-card border border-border/50 rounded-xl p-6 shadow-sm animate-pulse">
    <div className="flex items-center justify-between mb-4">
      <div className="h-10 w-10 rounded-full bg-muted" />
      <div className="h-4 w-16 rounded bg-muted" />
    </div>
    <div className="h-8 w-20 rounded bg-muted mb-2" />
    <div className="h-3 w-24 rounded bg-muted" />
  </div>
);

const SkeletonChart: React.FC = () => (
  <div className="bg-card border border-border/50 rounded-xl p-6 shadow-sm animate-pulse">
    <div className="h-5 w-32 rounded bg-muted mb-4" />
    <div className="h-48 rounded bg-muted" />
  </div>
);

const SkeletonRow: React.FC = () => (
  <tr className="animate-pulse">
    {[...Array(6)].map((_, i) => (
      <td key={i} className="px-4 py-3">
        <div className="h-4 rounded bg-muted" />
      </td>
    ))}
  </tr>
);

// ─── Stat Card ───────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: number;
  change: string;
  positive: boolean;
  icon: React.ElementType;
  accentColor: string;
  glowClass?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  change,
  positive,
  icon: Icon,
  accentColor,
  glowClass,
}) => {
  const displayed = useCounter(value);
  return (
    <motion.div
      variants={item}
      className={cn(
        'bg-card border border-border/50 rounded-xl p-6 shadow-sm relative overflow-hidden',
        'hover:shadow-lg transition-shadow duration-300',
        'border-l-4',
      )}
      style={{ borderLeftColor: accentColor }}
    >
      {/* background glow */}
      <div
        className="absolute -top-6 -right-6 h-24 w-24 rounded-full opacity-10 blur-2xl"
        style={{ backgroundColor: accentColor }}
      />
      <div className="flex items-start justify-between mb-4">
        <div
          className={cn(
            'h-10 w-10 rounded-full flex items-center justify-center',
            glowClass,
          )}
          style={{ background: `${accentColor}22` }}
        >
          <Icon className="h-5 w-5" style={{ color: accentColor }} />
        </div>
        <span
          className={cn(
            'flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full',
            positive
              ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40'
              : 'text-red-500 bg-red-50 dark:bg-red-950/40',
          )}
        >
          <ArrowUpRight
            className={cn('h-3 w-3', !positive && 'rotate-180')}
          />
          {change}
        </span>
      </div>
      <p className="text-3xl font-bold text-foreground tabular-nums">
        {displayed.toLocaleString()}
      </p>
      <p className="text-sm text-muted-foreground mt-1">{label}</p>
    </motion.div>
  );
};

// ─── Custom tooltip ───────────────────────────────────────────────────────────
const CustomTooltip: React.FC<{
  active?: boolean;
  payload?: { value: number; name: string }[];
  label?: string;
}> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-lg text-xs">
      {label && <p className="font-semibold text-foreground mb-1">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="text-muted-foreground">
          {p.name}: <span className="font-bold text-foreground">{p.value}</span>
        </p>
      ))}
    </div>
  );
};

// ─── Score bar ───────────────────────────────────────────────────────────────
const ScoreBar: React.FC<{ score: number }> = ({ score }) => {
  const color =
    score >= 70
      ? '#10B981'
      : score >= 40
      ? '#F59E0B'
      : '#EF4444';
  return (
    <div className="flex items-center gap-2">
      <span
        className="text-xs font-bold tabular-nums"
        style={{ color }}
      >
        {score}
      </span>
      <div className="h-1.5 w-16 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${score}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
};

// ─── Main Page ───────────────────────────────────────────────────────────────
const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await dashboardApi.getStats();
        const payload = res.data?.data ?? res.data;
        setData(payload as DashboardData);
      } catch {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const stats = data?.stats;
  const charts = data?.charts;
  const recent = data?.recentLeads ?? [];

  const statCards: StatCardProps[] = [
    {
      label: 'Total Leads',
      value: stats?.totalLeads ?? 0,
      change: '+12%',
      positive: true,
      icon: Users,
      accentColor: '#6366F1',
    },
    {
      label: "Today's Leads",
      value: stats?.todayLeads ?? 0,
      change: '+5%',
      positive: true,
      icon: Zap,
      accentColor: '#10B981',
    },
    {
      label: 'High Priority',
      value: stats?.highPriorityLeads ?? 0,
      change: '-3%',
      positive: false,
      icon: Star,
      accentColor: '#F59E0B',
    },
    {
      label: 'This Month',
      value: stats?.thisMonthLeads ?? 0,
      change: '+18%',
      positive: true,
      icon: Calendar,
      accentColor: '#8B5CF6',
    },
  ];

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-background">
      <AppHeader
        title="Dashboard"
        subtitle="Welcome back — here's your lead overview"
      />

      <main className="flex-1 p-6 space-y-6 overflow-auto">
        {/* ── Stat Cards ── */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
          >
            {statCards.map((c) => (
              <StatCard key={c.label} {...c} />
            ))}
          </motion.div>
        )}

        {/* ── Status row ── */}
        {loading ? (
          <div className="grid grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            {[
              { label: 'New', value: stats?.newLeads ?? 0, color: '#6366F1', bg: 'bg-indigo-50 dark:bg-indigo-950/30' },
              { label: 'Contacted', value: stats?.contactedLeads ?? 0, color: '#F59E0B', bg: 'bg-amber-50 dark:bg-amber-950/30' },
              { label: 'Closed', value: stats?.closedLeads ?? 0, color: '#10B981', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
            ].map(({ label, value, color, bg }) => (
              <motion.div
                key={label}
                variants={item}
                className="bg-card border border-border/50 rounded-xl p-5 shadow-sm flex items-center gap-4"
              >
                <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center', bg)}>
                  <TrendingUp className="h-5 w-5" style={{ color }} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{value}</p>
                  <p className="text-sm text-muted-foreground">{label} Leads</p>
                </div>
                <span
                  className="ml-auto text-xs font-semibold px-2.5 py-1 rounded-full"
                  style={{ background: `${color}22`, color }}
                >
                  {label}
                </span>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* ── Charts Row 1 ── */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SkeletonChart /><SkeletonChart />
          </div>
        ) : (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 lg:grid-cols-2 gap-4"
          >
            {/* Monthly Leads Bar */}
            <motion.div variants={item} className="bg-card border border-border/50 rounded-xl p-6 shadow-sm">
              <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-indigo-500" />
                Monthly Leads
              </h2>
              {charts?.monthlyLeads?.length ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={charts.monthlyLeads} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count" name="Leads" fill="#6366F1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">No data yet</div>
              )}
            </motion.div>

            {/* Status Pie */}
            <motion.div variants={item} className="bg-card border border-border/50 rounded-xl p-6 shadow-sm">
              <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-purple-500" />
                Lead Status
              </h2>
              {charts?.statusBreakdown?.length ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={charts.statusBreakdown}
                      dataKey="count"
                      nameKey="status"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                      labelLine={false}
                    >
                      {charts.statusBreakdown.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={STATUS_COLORS[entry.status] ?? '#6366F1'}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      formatter={(val) => (
                        <span className="text-xs text-muted-foreground">{val}</span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">No data yet</div>
              )}
            </motion.div>
          </motion.div>
        )}

        {/* ── Charts Row 2 ── */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SkeletonChart /><SkeletonChart />
          </div>
        ) : (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 lg:grid-cols-2 gap-4"
          >
            {/* Budget Pie */}
            <motion.div variants={item} className="bg-card border border-border/50 rounded-xl p-6 shadow-sm">
              <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-cyan-500" />
                Budget Distribution
              </h2>
              {charts?.budgetBreakdown?.length ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={charts.budgetBreakdown}
                      dataKey="count"
                      nameKey="budget"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {charts.budgetBreakdown.map((_, index) => (
                        <Cell
                          key={`budget-${index}`}
                          fill={BUDGET_COLORS[index % BUDGET_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      formatter={(val) => (
                        <span className="text-xs text-muted-foreground">{val}</span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">No data yet</div>
              )}
            </motion.div>

            {/* Project Types Bar */}
            <motion.div variants={item} className="bg-card border border-border/50 rounded-xl p-6 shadow-sm">
              <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Project Categories
              </h2>
              {charts?.projectTypeBreakdown?.length ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart
                    data={charts.projectTypeBreakdown}
                    layout="vertical"
                    margin={{ top: 4, right: 4, left: 40, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis dataKey="type" type="category" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} width={70} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count" name="Projects" fill="#10B981" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">No data yet</div>
              )}
            </motion.div>
          </motion.div>
        )}

        {/* ── Recent Activity ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-card border border-border/50 rounded-xl shadow-sm overflow-hidden"
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-border/50">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Clock className="h-4 w-4 text-indigo-500" />
              Recent Activity
            </h2>
            <Link
              to="/leads"
              className="text-xs text-indigo-500 hover:text-indigo-600 font-medium flex items-center gap-1 transition-colors"
            >
              View all <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50 bg-muted/30">
                  {['Lead', 'Status', 'Priority', 'Score', 'Date'].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {loading
                  ? [...Array(5)].map((_, i) => <SkeletonRow key={i} />)
                  : recent.length === 0
                  ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                        <div className="flex flex-col items-center gap-2">
                          <Users className="h-8 w-8 text-muted-foreground/40" />
                          <span>No recent leads</span>
                        </div>
                      </td>
                    </tr>
                  )
                  : recent.slice(0, 5).map((lead) => (
                    <tr
                      key={lead.id}
                      className="hover:bg-muted/40 transition-colors group"
                    >
                      <td className="px-4 py-3">
                        <Link
                          to={`/leads/${lead.id}`}
                          className="flex items-center gap-3 group-hover:text-indigo-500 transition-colors"
                        >
                          <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center flex-shrink-0">
                            <span className="text-white text-xs font-bold">
                              {(lead.name ?? 'U').charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-foreground text-xs">{lead.name}</p>
                            <p className="text-xs text-muted-foreground">{lead.email}</p>
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        {lead.status && (
                          <span
                            className={cn(
                              'px-2 py-0.5 rounded-full text-xs font-medium',
                              getStatusColor(lead.status),
                            )}
                          >
                            {lead.status}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {lead.priority && (
                          <span
                            className={cn(
                              'px-2 py-0.5 rounded-full text-xs font-medium',
                              getPriorityColor(lead.priority),
                            )}
                          >
                            {lead.priority}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <ScoreBar score={lead.leadScore ?? 0} />
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                        {lead.createdAt ? formatRelative(lead.createdAt) : '—'}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default DashboardPage;
