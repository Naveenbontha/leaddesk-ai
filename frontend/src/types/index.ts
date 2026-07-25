export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'PROPOSAL' | 'CLOSED' | 'LOST';
export type LeadPriority = 'LOW' | 'MEDIUM' | 'HIGH';
export type UserRole = 'ADMIN' | 'USER';

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  budget: string;
  projectType: string;
  message: string;
  status: LeadStatus;
  leadScore: number;
  priority: LeadPriority;
  category?: string;
  summary?: string;
  suggestedEmail?: string;
  recommendation?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: { field: string; message: string }[];
  pagination?: PaginationMeta;
}

export interface LeadFormData {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  budget: string;
  projectType: string;
  message: string;
}

export interface DashboardStats {
  totalLeads: number;
  todayLeads: number;
  newLeads: number;
  contactedLeads: number;
  closedLeads: number;
  highPriorityLeads: number;
  thisMonthLeads: number;
}

export interface ChartData {
  monthlyLeads: { month: string; count: number }[];
  statusBreakdown: { status: string; count: number }[];
  budgetBreakdown: { budget: string; count: number }[];
  priorityBreakdown: { priority: string; count: number }[];
  projectTypeBreakdown: { type: string; count: number }[];
}

export interface DashboardData {
  stats: DashboardStats;
  charts: ChartData;
  recentLeads: Partial<Lead>[];
}

export interface LeadFilters {
  search: string;
  status: string;
  priority: string;
  budget: string;
  projectType: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  page: number;
  limit: number;
}
