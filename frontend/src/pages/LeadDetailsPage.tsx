import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Mail,
  Phone,
  Building,
  Calendar,
  Star,
  Zap,
  MessageSquare,
  Edit,
  Trash2,
  Copy,
  CheckCircle,
  Clock,
  TrendingUp,
  Brain,
  Send,
} from 'lucide-react';

import { leadsApi } from '../services/api';
import type { Lead, LeadStatus } from '../types';
import { AppHeader } from '../components/layout/Sidebar';
import {
  formatDateTime,
  formatRelative,
  getStatusColor,
  getPriorityColor,
  getScoreColor,
  getScoreGradient,
  cn,
} from '../lib/utils';

// ─── Constants ───────────────────────────────────────────────────────────────
const STATUSES: LeadStatus[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'CLOSED', 'LOST'];

// ─── SVG Score Ring ───────────────────────────────────────────────────────────
const ScoreRing: React.FC<{ score: number }> = ({ score }) => {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const gradient = getScoreGradient(score);
  const colorClass = getScoreColor(score);
  const strokeColor =
    score >= 70 ? '#10B981' : score >= 40 ? '#F59E0B' : '#EF4444';

  return (
    <div className="relative flex items-center justify-center">
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth="8"
        />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={strokeColor}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 60 60)"
          className="transition-all duration-1000"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn('text-3xl font-extrabold tabular-nums', colorClass)}>
          {score}
        </span>
        <span className="text-xs text-muted-foreground">/ 100</span>
      </div>
    </div>
  );
};

// ─── Info row ────────────────────────────────────────────────────────────────
const InfoRow: React.FC<{
  icon: React.ElementType;
  label: string;
  value?: string | null;
  iconColor?: string;
}> = ({ icon: Icon, label, value, iconColor = '#6366F1' }) => {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-border/30 last:border-0">
      <div
        className="h-7 w-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
        style={{ background: `${iconColor}18` }}
      >
        <Icon className="h-3.5 w-3.5" style={{ color: iconColor }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground break-all">{value}</p>
      </div>
    </div>
  );
};

// ─── Loading Skeleton ─────────────────────────────────────────────────────────
const LoadingSkeleton: React.FC = () => (
  <div className="flex flex-col flex-1 min-h-screen bg-background">
    <div className="h-14 bg-card border-b border-border/50 animate-pulse" />
    <div className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-card border border-border/50 rounded-xl p-6 animate-pulse">
            <div className="h-4 w-1/3 bg-muted rounded mb-4" />
            {[...Array(4)].map((_, j) => (
              <div key={j} className="h-3 bg-muted rounded mb-2" />
            ))}
          </div>
        ))}
      </div>
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-card border border-border/50 rounded-xl p-6 animate-pulse">
            <div className="h-4 w-1/2 bg-muted rounded mb-4" />
            <div className="h-20 bg-muted rounded" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ─── Main Page ───────────────────────────────────────────────────────────────
const LeadDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [notes, setNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  const [selectedStatus, setSelectedStatus] = useState<LeadStatus>('NEW');
  const [savingStatus, setSavingStatus] = useState(false);

  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [copied, setCopied] = useState(false);

  // ── Fetch ────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!id) return;
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await leadsApi.getById(id);
        const data: Lead = res.data?.data ?? res.data;
        setLead(data);
        setNotes(data.notes ?? '');
        setSelectedStatus(data.status);
      } catch (err: any) {
        if (err?.response?.status === 404) {
          setNotFound(true);
        } else {
          toast.error('Failed to load lead');
        }
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  // ── Save Notes ────────────────────────────────────────────────────────────
  const handleSaveNotes = async () => {
    if (!id) return;
    setSavingNotes(true);
    try {
      const res = await leadsApi.update(id, { notes });
      const data: Lead = res.data?.data ?? res.data;
      setLead(data);
      toast.success('Notes saved');
    } catch {
      toast.error('Failed to save notes');
    } finally {
      setSavingNotes(false);
    }
  };

  // ── Save Status ───────────────────────────────────────────────────────────
  const handleSaveStatus = async () => {
    if (!id) return;
    setSavingStatus(true);
    try {
      const res = await leadsApi.update(id, { status: selectedStatus });
      const data: Lead = res.data?.data ?? res.data;
      setLead(data);
      toast.success('Status updated');
    } catch {
      toast.error('Failed to update status');
    } finally {
      setSavingStatus(false);
    }
  };

  // ── Delete ────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await leadsApi.delete(id);
      toast.success('Lead deleted');
      navigate('/leads');
    } catch {
      toast.error('Failed to delete lead');
      setDeleting(false);
    }
  };

  // ── Copy email ────────────────────────────────────────────────────────────
  const handleCopy = () => {
    if (!lead?.suggestedEmail) return;
    navigator.clipboard.writeText(lead.suggestedEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Copied to clipboard');
  };

  // ── Render ────────────────────────────────────────────────────────────────
  if (loading) return <LoadingSkeleton />;

  if (notFound || !lead) {
    return (
      <div className="flex flex-col flex-1 min-h-screen bg-background items-center justify-center gap-4">
        <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center">
          <Brain className="h-9 w-9 text-muted-foreground/40" />
        </div>
        <p className="text-xl font-bold text-foreground">Lead not found</p>
        <Link to="/leads" className="text-sm text-indigo-500 hover:underline">
          ← Back to Leads
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-background">
      <AppHeader title="Lead Details" subtitle={lead.name} />

      <main className="flex-1 p-6 overflow-auto">
        <div className="max-w-7xl mx-auto">
          {/* ── Back + title bar ── */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-6"
          >
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate(-1)}
                className="p-2 rounded-xl hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-foreground">{lead.name}</h1>
                <p className="text-xs text-muted-foreground">
                  Added {formatRelative(lead.createdAt)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {confirmDelete ? (
                <div className="flex items-center gap-2 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl px-3 py-1.5">
                  <span className="text-xs text-red-600 dark:text-red-400 font-medium">
                    Delete this lead?
                  </span>
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="text-xs bg-red-500 text-white px-3 py-1 rounded-lg font-medium hover:bg-red-600 transition-colors disabled:opacity-60"
                  >
                    {deleting ? 'Deleting…' : 'Yes, Delete'}
                  </button>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 border border-transparent hover:border-red-200 dark:hover:border-red-800 transition-all"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              )}
            </div>
          </motion.div>

          {/* ── 2-column layout ── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* ── LEFT: 2/3 ── */}
            <div className="lg:col-span-2 space-y-4">
              {/* Customer Details */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-card border border-border/50 rounded-xl p-6 shadow-sm"
              >
                <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                  <div className="h-6 w-6 rounded-lg gradient-primary flex items-center justify-center">
                    <Star className="h-3 w-3 text-white" />
                  </div>
                  Customer Details
                </h2>
                <div className="space-y-0">
                  <InfoRow icon={Mail} label="Email" value={lead.email} iconColor="#6366F1" />
                  <InfoRow icon={Phone} label="Phone" value={lead.phone} iconColor="#10B981" />
                  <InfoRow icon={Building} label="Company" value={lead.company} iconColor="#8B5CF6" />
                  <InfoRow icon={TrendingUp} label="Budget" value={lead.budget} iconColor="#F59E0B" />
                  <InfoRow icon={Zap} label="Project Type" value={lead.projectType} iconColor="#06B6D4" />
                  <InfoRow
                    icon={Calendar}
                    label="Submitted"
                    value={formatDateTime(lead.createdAt)}
                    iconColor="#6366F1"
                  />
                </div>
              </motion.div>

              {/* Original Message */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-card border border-border/50 rounded-xl p-6 shadow-sm"
              >
                <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                  <div className="h-6 w-6 rounded-lg bg-indigo-100 dark:bg-indigo-950/40 flex items-center justify-center">
                    <MessageSquare className="h-3 w-3 text-indigo-500" />
                  </div>
                  Original Message
                </h2>
                <blockquote className="border-l-4 border-indigo-500/50 pl-4 py-1 bg-muted/30 rounded-r-xl">
                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                    {lead.message}
                  </p>
                </blockquote>
              </motion.div>

              {/* Notes */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-card border border-border/50 rounded-xl p-6 shadow-sm"
              >
                <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                  <div className="h-6 w-6 rounded-lg bg-amber-100 dark:bg-amber-950/40 flex items-center justify-center">
                    <Edit className="h-3 w-3 text-amber-500" />
                  </div>
                  Notes
                </h2>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add private notes about this lead…"
                  rows={5}
                  className="w-full text-sm bg-muted/30 border border-border/50 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 resize-none placeholder:text-muted-foreground transition-all"
                />
                <div className="flex justify-end mt-3">
                  <button
                    onClick={handleSaveNotes}
                    disabled={savingNotes}
                    className="flex items-center gap-1.5 px-4 py-2 text-sm gradient-primary text-white rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-60 shadow-sm shadow-indigo-500/25"
                  >
                    {savingNotes ? (
                      <span className="h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    ) : (
                      <CheckCircle className="h-3.5 w-3.5" />
                    )}
                    {savingNotes ? 'Saving…' : 'Save Notes'}
                  </button>
                </div>
              </motion.div>
            </div>

            {/* ── RIGHT: 1/3 ── */}
            <div className="space-y-4">
              {/* Lead Score */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-card border border-border/50 rounded-xl p-6 shadow-sm"
              >
                <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Star className="h-4 w-4 text-amber-500" />
                  Lead Score
                </h2>
                <div className="flex flex-col items-center gap-4">
                  <ScoreRing score={lead.leadScore} />
                  <div className="flex gap-2 flex-wrap justify-center">
                    <span
                      className={cn(
                        'px-2.5 py-0.5 rounded-full text-xs font-medium',
                        getPriorityColor(lead.priority),
                      )}
                    >
                      {lead.priority} Priority
                    </span>
                    {lead.category && (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400">
                        {lead.category}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* Status */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-card border border-border/50 rounded-xl p-6 shadow-sm"
              >
                <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-indigo-500" />
                  Status
                </h2>
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className={cn(
                      'px-2.5 py-1 rounded-full text-xs font-semibold',
                      getStatusColor(lead.status),
                    )}
                  >
                    {lead.status}
                  </span>
                  <span className="text-xs text-muted-foreground">current</span>
                </div>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as LeadStatus)}
                  className="w-full text-sm bg-muted/30 border border-border/50 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 text-foreground cursor-pointer mb-3"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  onClick={handleSaveStatus}
                  disabled={savingStatus || selectedStatus === lead.status}
                  className="w-full flex items-center justify-center gap-1.5 py-2 text-sm gradient-primary text-white rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50 shadow-sm shadow-indigo-500/25"
                >
                  {savingStatus ? (
                    <span className="h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  ) : (
                    <CheckCircle className="h-3.5 w-3.5" />
                  )}
                  {savingStatus ? 'Updating…' : 'Update Status'}
                </button>
              </motion.div>

              {/* AI Summary */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-card border border-border/50 rounded-xl p-6 shadow-sm"
              >
                <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                  <div className="h-6 w-6 rounded-lg gradient-primary flex items-center justify-center">
                    <Brain className="h-3 w-3 text-white" />
                  </div>
                  AI Summary
                </h2>
                {lead.summary ? (
                  <p className="text-sm text-foreground leading-relaxed">{lead.summary}</p>
                ) : (
                  <div className="space-y-2">
                    <div className="h-3 bg-muted rounded animate-pulse w-full" />
                    <div className="h-3 bg-muted rounded animate-pulse w-4/5" />
                    <div className="h-3 bg-muted rounded animate-pulse w-3/4" />
                    <p className="text-xs text-muted-foreground pt-1">Generating AI summary…</p>
                  </div>
                )}
              </motion.div>

              {/* AI Recommendation */}
              {lead.recommendation && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 }}
                  className="bg-card border border-border/50 rounded-xl p-6 shadow-sm"
                >
                  <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                    <div className="h-6 w-6 rounded-lg bg-amber-100 dark:bg-amber-950/40 flex items-center justify-center">
                      <Zap className="h-3 w-3 text-amber-500" />
                    </div>
                    AI Recommendation
                  </h2>
                  <p className="text-sm text-foreground leading-relaxed">
                    {lead.recommendation}
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <div
                      className={cn(
                        'h-2 w-2 rounded-full animate-pulse',
                        lead.priority === 'HIGH'
                          ? 'bg-red-500'
                          : lead.priority === 'MEDIUM'
                          ? 'bg-amber-500'
                          : 'bg-emerald-500',
                      )}
                    />
                    <span className="text-xs text-muted-foreground">
                      {lead.priority === 'HIGH'
                        ? 'Urgent — respond within 24h'
                        : lead.priority === 'MEDIUM'
                        ? 'Moderate urgency'
                        : 'Low urgency'}
                    </span>
                  </div>
                </motion.div>
              )}

              {/* Suggested Email */}
              {lead.suggestedEmail && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-card border border-border/50 rounded-xl p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
                      <div className="h-6 w-6 rounded-lg bg-emerald-100 dark:bg-emerald-950/40 flex items-center justify-center">
                        <Send className="h-3 w-3 text-emerald-500" />
                      </div>
                      Suggested Email
                    </h2>
                    <button
                      onClick={handleCopy}
                      className={cn(
                        'flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg border transition-all duration-200',
                        copied
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-600 dark:bg-emerald-950/30 dark:border-emerald-800'
                          : 'bg-muted border-border hover:bg-accent text-muted-foreground',
                      )}
                    >
                      {copied ? (
                        <>
                          <CheckCircle className="h-3 w-3" /> Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="text-xs text-foreground font-mono leading-relaxed whitespace-pre-wrap bg-muted/40 rounded-xl p-4 border border-border/30 overflow-auto max-h-56">
                    {lead.suggestedEmail}
                  </pre>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LeadDetailsPage;
