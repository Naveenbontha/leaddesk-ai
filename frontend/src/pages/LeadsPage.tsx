import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Search,
  Filter,
  Download,
  Plus,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Eye,
  Edit,
  MoreVertical,
} from 'lucide-react';

import { leadsApi } from '../services/api';
import type { Lead, LeadFilters, PaginationMeta } from '../types';
import { AppHeader } from '../components/layout/Sidebar';
import {
  formatDate,
  getStatusColor,
  getPriorityColor,
  getScoreColor,
  exportToCSV,
  cn,
} from '../lib/utils';

// ─── Constants ───────────────────────────────────────────────────────────────
const STATUSES = ['ALL', 'NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'CLOSED', 'LOST'] as const;
const PRIORITIES = ['ALL', 'HIGH', 'MEDIUM', 'LOW'] as const;
const BUDGETS = ['ALL', '<£1,000', '£1,000–£5,000', '£5,000–£10,000', '£10,000+'] as const;

const DEFAULT_FILTERS: LeadFilters = {
  search: '',
  status: '',
  priority: '',
  budget: '',
  projectType: '',
  sortBy: 'createdAt',
  sortOrder: 'desc',
  page: 1,
  limit: 10,
};

// ─── Skeleton ────────────────────────────────────────────────────────────────
const SkeletonRow: React.FC = () => (
  <tr className="animate-pulse border-b border-border/30">
    {[...Array(8)].map((_, i) => (
      <td key={i} className="px-4 py-3">
        <div
          className="h-4 rounded bg-muted"
          style={{ width: `${60 + Math.random() * 40}%` }}
        />
      </td>
    ))}
  </tr>
);

// ─── Sort icon ───────────────────────────────────────────────────────────────
const SortIcon: React.FC<{ field: string; sortBy: string; sortOrder: 'asc' | 'desc' }> = ({
  field,
  sortBy,
  sortOrder,
}) => {
  if (sortBy !== field) {
    return (
      <span className="ml-1 inline-flex flex-col gap-0.5 opacity-30">
        <ChevronUp className="h-2.5 w-2.5" />
        <ChevronDown className="h-2.5 w-2.5" />
      </span>
    );
  }
  return sortOrder === 'asc' ? (
    <ChevronUp className="ml-1 h-3 w-3 text-indigo-500" />
  ) : (
    <ChevronDown className="ml-1 h-3 w-3 text-indigo-500" />
  );
};

// ─── Status select dropdown ───────────────────────────────────────────────────
const StatusDropdown: React.FC<{
  current: string;
  leadId: string;
  onUpdate: (id: string, status: string) => Promise<void>;
}> = ({ current, leadId, onUpdate }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative inline-block">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          'px-2 py-0.5 rounded-full text-xs font-medium cursor-pointer transition-opacity hover:opacity-80',
          getStatusColor(current as any),
        )}
      >
        {current}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 top-full left-0 mt-1 bg-popover border border-border rounded-lg shadow-xl min-w-[130px] overflow-hidden"
          >
            {STATUSES.filter((s) => s !== 'ALL').map((s) => (
              <button
                key={s}
                onClick={async () => {
                  await onUpdate(leadId, s);
                  setOpen(false);
                }}
                className={cn(
                  'w-full text-left px-3 py-1.5 text-xs hover:bg-accent transition-colors',
                  s === current && 'font-semibold',
                )}
              >
                {s}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ─── Delete confirm ───────────────────────────────────────────────────────────
const DeleteConfirm: React.FC<{
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ onConfirm, onCancel }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.9 }}
    className="flex items-center gap-2 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg px-3 py-1.5"
  >
    <span className="text-xs text-red-600 dark:text-red-400 font-medium">Sure?</span>
    <button
      onClick={onConfirm}
      className="text-xs bg-red-500 text-white px-2 py-0.5 rounded font-medium hover:bg-red-600 transition-colors"
    >
      Yes
    </button>
    <button
      onClick={onCancel}
      className="text-xs text-muted-foreground hover:text-foreground transition-colors"
    >
      No
    </button>
  </motion.div>
);

// ─── Main Page ───────────────────────────────────────────────────────────────
const LeadsPage: React.FC = () => {
  const navigate = useNavigate();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [filters, setFilters] = useState<LeadFilters>(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [projectTypes, setProjectTypes] = useState<string[]>([]);

  // debounce search
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Fetch ────────────────────────────────────────────────────────────────
  const fetchLeads = useCallback(async (f: LeadFilters) => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = {
        page: f.page,
        limit: f.limit,
        sortBy: f.sortBy,
        sortOrder: f.sortOrder,
      };
      if (f.search) params.search = f.search;
      if (f.status) params.status = f.status;
      if (f.priority) params.priority = f.priority;
      if (f.budget) params.budget = f.budget;
      if (f.projectType) params.projectType = f.projectType;

      const res = await leadsApi.getAll(params);
      const payload = res.data?.data ?? res.data;
      const meta = res.data?.pagination ?? { page: 1, limit: 10, total: 0, totalPages: 1 };
      const items: Lead[] = Array.isArray(payload) ? payload : payload?.leads ?? [];
      setLeads(items);
      setPagination(meta);

      // collect unique project types for filter dropdown
      if (projectTypes.length === 0 && items.length > 0) {
        const types = [...new Set(items.map((l) => l.projectType).filter(Boolean))];
        setProjectTypes(types);
      }
    } catch {
      toast.error('Failed to fetch leads');
    } finally {
      setLoading(false);
    }
  }, [projectTypes.length]);

  useEffect(() => {
    fetchLeads(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  // ── Search debounce ──────────────────────────────────────────────────────
  const handleSearch = (value: string) => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setFilters((f) => ({ ...f, search: value, page: 1 }));
    }, 300);
  };

  // ── Sort ─────────────────────────────────────────────────────────────────
  const handleSort = (field: string) => {
    setFilters((f) => ({
      ...f,
      sortBy: field,
      sortOrder: f.sortBy === field && f.sortOrder === 'asc' ? 'desc' : 'asc',
      page: 1,
    }));
  };

  // ── Status update inline ─────────────────────────────────────────────────
  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      await leadsApi.update(id, { status });
      setLeads((prev) =>
        prev.map((l) => (l.id === id ? { ...l, status: status as any } : l)),
      );
      toast.success('Status updated');
    } catch {
      toast.error('Failed to update status');
    }
  };

  // ── Delete ───────────────────────────────────────────────────────────────
  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await leadsApi.delete(id);
      toast.success('Lead deleted');
      setConfirmDeleteId(null);
      fetchLeads(filters);
    } catch {
      toast.error('Failed to delete lead');
    } finally {
      setDeletingId(null);
    }
  };

  // ── Export ───────────────────────────────────────────────────────────────
  const handleExport = async () => {
    try {
      const res = await leadsApi.getAll({ ...filters, limit: 10000, page: 1 });
      const payload = res.data?.data ?? res.data;
      const items: Lead[] = Array.isArray(payload) ? payload : payload?.leads ?? [];
      exportToCSV(items as unknown as Record<string, unknown>[], 'leads_export');
      toast.success('CSV exported');
    } catch {
      toast.error('Export failed');
    }
  };

  // ── Pagination helpers ────────────────────────────────────────────────────
  const start = (pagination.page - 1) * pagination.limit + 1;
  const end = Math.min(pagination.page * pagination.limit, pagination.total);

  const columns: { label: string; field: string; sortable: boolean }[] = [
    { label: 'Lead', field: 'name', sortable: true },
    { label: 'Company', field: 'company', sortable: true },
    { label: 'Budget', field: 'budget', sortable: false },
    { label: 'Status', field: 'status', sortable: true },
    { label: 'Priority', field: 'priority', sortable: true },
    { label: 'Score', field: 'leadScore', sortable: true },
    { label: 'Created', field: 'createdAt', sortable: true },
    { label: 'Actions', field: '', sortable: false },
  ];

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-background">
      <AppHeader title="Leads" subtitle={`${pagination.total} total leads`} />

      <main className="flex-1 p-6 space-y-4 overflow-auto">
        {/* ── Top bar ── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center gap-3"
        >
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search leads…"
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-card border border-border/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/40 placeholder:text-muted-foreground transition-all"
            />
          </div>

          {/* Status filter */}
          <select
            value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value === 'ALL' ? '' : e.target.value, page: 1 }))}
            className="text-sm bg-card border border-border/50 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 text-foreground cursor-pointer"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s === 'ALL' ? '' : s}>
                {s === 'ALL' ? 'All Status' : s}
              </option>
            ))}
          </select>

          {/* Priority filter */}
          <select
            value={filters.priority}
            onChange={(e) => setFilters((f) => ({ ...f, priority: e.target.value === 'ALL' ? '' : e.target.value, page: 1 }))}
            className="text-sm bg-card border border-border/50 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 text-foreground cursor-pointer"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p === 'ALL' ? '' : p}>
                {p === 'ALL' ? 'All Priority' : p}
              </option>
            ))}
          </select>

          {/* Budget filter */}
          <select
            value={filters.budget}
            onChange={(e) => setFilters((f) => ({ ...f, budget: e.target.value === 'ALL' ? '' : e.target.value, page: 1 }))}
            className="text-sm bg-card border border-border/50 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 text-foreground cursor-pointer"
          >
            {BUDGETS.map((b) => (
              <option key={b} value={b === 'ALL' ? '' : b}>
                {b === 'ALL' ? 'All Budget' : b}
              </option>
            ))}
          </select>

          {/* Export */}
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-2 text-sm bg-card border border-border/50 rounded-xl hover:bg-accent transition-colors"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
        </motion.div>

        {/* ── Table ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border/50 rounded-xl shadow-sm overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50 bg-muted/30">
                  {columns.map(({ label, field, sortable }) => (
                    <th
                      key={label}
                      className={cn(
                        'px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider',
                        sortable && 'cursor-pointer select-none hover:text-foreground transition-colors',
                      )}
                      onClick={() => sortable && handleSort(field)}
                    >
                      <span className="flex items-center">
                        {label}
                        {sortable && (
                          <SortIcon
                            field={field}
                            sortBy={filters.sortBy}
                            sortOrder={filters.sortOrder}
                          />
                        )}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {loading ? (
                  [...Array(10)].map((_, i) => <SkeletonRow key={i} />)
                ) : leads.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-20 text-center">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center gap-3"
                      >
                        <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                          <Search className="h-7 w-7 text-muted-foreground/50" />
                        </div>
                        <p className="font-semibold text-foreground">No leads found</p>
                        <p className="text-xs text-muted-foreground">
                          Try adjusting your filters or search query
                        </p>
                      </motion.div>
                    </td>
                  </tr>
                ) : (
                  <AnimatePresence mode="popLayout">
                    {leads.map((lead, idx) => (
                      <motion.tr
                        key={lead.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        transition={{ delay: idx * 0.03 }}
                        className="hover:bg-muted/40 transition-colors group"
                      >
                        {/* Lead / Name */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center flex-shrink-0 text-white text-xs font-bold">
                              {lead.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <Link
                                to={`/leads/${lead.id}`}
                                className="font-medium text-foreground hover:text-indigo-500 transition-colors"
                              >
                                {lead.name}
                              </Link>
                              <p className="text-xs text-muted-foreground">{lead.email}</p>
                            </div>
                          </div>
                        </td>

                        {/* Company */}
                        <td className="px-4 py-3 text-muted-foreground">
                          {lead.company || <span className="text-muted-foreground/40">—</span>}
                        </td>

                        {/* Budget */}
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400">
                            {lead.budget}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3">
                          <StatusDropdown
                            current={lead.status}
                            leadId={lead.id}
                            onUpdate={handleStatusUpdate}
                          />
                        </td>

                        {/* Priority */}
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              'px-2 py-0.5 rounded-full text-xs font-medium',
                              getPriorityColor(lead.priority),
                            )}
                          >
                            {lead.priority}
                          </span>
                        </td>

                        {/* Score */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                'text-xs font-bold tabular-nums',
                                getScoreColor(lead.leadScore),
                              )}
                            >
                              {lead.leadScore}
                            </span>
                            <div className="h-1.5 w-14 bg-muted rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{
                                  width: `${lead.leadScore}%`,
                                  backgroundColor:
                                    lead.leadScore >= 70
                                      ? '#10B981'
                                      : lead.leadScore >= 40
                                      ? '#F59E0B'
                                      : '#EF4444',
                                }}
                              />
                            </div>
                          </div>
                        </td>

                        {/* Date */}
                        <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                          {formatDate(lead.createdAt)}
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3">
                          <AnimatePresence mode="wait">
                            {confirmDeleteId === lead.id ? (
                              <DeleteConfirm
                                key="confirm"
                                onConfirm={() => handleDelete(lead.id)}
                                onCancel={() => setConfirmDeleteId(null)}
                              />
                            ) : (
                              <motion.div
                                key="actions"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <Link
                                  to={`/leads/${lead.id}`}
                                  className="p-1.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950/30 text-muted-foreground hover:text-indigo-500 transition-colors"
                                  title="View"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </Link>
                                <button
                                  onClick={() => setConfirmDeleteId(lead.id)}
                                  disabled={deletingId === lead.id}
                                  className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-muted-foreground hover:text-red-500 transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                )}
              </tbody>
            </table>
          </div>

          {/* ── Pagination ── */}
          {!loading && leads.length > 0 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-border/50 bg-muted/20">
              <p className="text-xs text-muted-foreground">
                Showing <span className="font-semibold text-foreground">{start}–{end}</span> of{' '}
                <span className="font-semibold text-foreground">{pagination.total}</span> leads
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
                  disabled={pagination.page === 1}
                  className="p-1.5 rounded-lg hover:bg-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                {[...Array(pagination.totalPages)].map((_, i) => {
                  const p = i + 1;
                  if (
                    pagination.totalPages > 7 &&
                    Math.abs(p - pagination.page) > 2 &&
                    p !== 1 &&
                    p !== pagination.totalPages
                  ) {
                    if (p === 2 || p === pagination.totalPages - 1) {
                      return <span key={p} className="px-1 text-xs text-muted-foreground">…</span>;
                    }
                    return null;
                  }
                  return (
                    <button
                      key={p}
                      onClick={() => setFilters((f) => ({ ...f, page: p }))}
                      className={cn(
                        'h-7 w-7 rounded-lg text-xs font-medium transition-colors',
                        p === pagination.page
                          ? 'gradient-primary text-white shadow-sm'
                          : 'hover:bg-accent text-muted-foreground',
                      )}
                    >
                      {p}
                    </button>
                  );
                })}

                <button
                  onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
                  disabled={pagination.page === pagination.totalPages}
                  className="p-1.5 rounded-lg hover:bg-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
};

export default LeadsPage;
