import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  User,
  Lock,
  Bell,
  Palette,
  Save,
  Eye,
  EyeOff,
  Check,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react';

import { authApi } from '../services/api';
import { useAuth } from '../store/AuthContext';
import { AppHeader } from '../components/layout/Sidebar';
import { cn } from '../lib/utils';

// ─── Types ────────────────────────────────────────────────────────────────────
type TabId = 'profile' | 'password' | 'theme' | 'notifications';
type ThemeOption = 'light' | 'dark' | 'system';

interface Tab {
  id: TabId;
  label: string;
  icon: React.ElementType;
}

const TABS: Tab[] = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'password', label: 'Password', icon: Lock },
  { id: 'theme', label: 'Theme', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
];

// ─── Toggle Switch ────────────────────────────────────────────────────────────
const Toggle: React.FC<{
  checked: boolean;
  onChange: (v: boolean) => void;
  id: string;
}> = ({ checked, onChange, id }) => (
  <button
    id={id}
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={cn(
      'relative inline-flex h-6 w-11 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:ring-offset-2 focus:ring-offset-background',
      checked ? 'gradient-primary' : 'bg-muted',
    )}
  >
    <span
      className={cn(
        'inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 mt-1',
        checked ? 'translate-x-6' : 'translate-x-1',
      )}
    />
  </button>
);

// ─── Password Input ───────────────────────────────────────────────────────────
const PasswordInput: React.FC<{
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  error?: string;
}> = ({ id, label, value, onChange, placeholder, error }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-foreground">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn(
            'w-full px-4 py-2.5 text-sm bg-muted/30 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/40 placeholder:text-muted-foreground transition-all pr-10',
            error ? 'border-red-400' : 'border-border/50',
          )}
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
};

// ─── Theme Preview Card ───────────────────────────────────────────────────────
const ThemeCard: React.FC<{
  option: ThemeOption;
  label: string;
  icon: React.ElementType;
  selected: boolean;
  onClick: () => void;
}> = ({ option, label, icon: Icon, selected, onClick }) => {
  const previewClasses: Record<ThemeOption, { bg: string; card: string; text: string; sub: string }> = {
    light: {
      bg: 'bg-gray-50',
      card: 'bg-white border-gray-200',
      text: 'bg-gray-800',
      sub: 'bg-gray-300',
    },
    dark: {
      bg: 'bg-gray-900',
      card: 'bg-gray-800 border-gray-700',
      text: 'bg-gray-100',
      sub: 'bg-gray-600',
    },
    system: {
      bg: 'bg-gradient-to-br from-gray-50 to-gray-900',
      card: 'bg-white/80 border-gray-300',
      text: 'bg-gray-700',
      sub: 'bg-gray-400',
    },
  };
  const p = previewClasses[option];

  return (
    <button
      onClick={onClick}
      className={cn(
        'flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-200 w-full',
        selected
          ? 'border-indigo-500 shadow-lg shadow-indigo-500/20'
          : 'border-border/50 hover:border-border',
      )}
    >
      {/* Mini preview */}
      <div className={cn('w-full h-20 rounded-xl overflow-hidden', p.bg)}>
        <div className="p-2 space-y-1.5">
          <div className={cn('h-2.5 rounded-full w-1/2', p.text)} />
          <div className={cn('rounded-lg border p-1.5 space-y-1', p.card)}>
            <div className={cn('h-1.5 rounded-full w-3/4', p.sub)} />
            <div className={cn('h-1.5 rounded-full w-1/2', p.sub)} />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Icon
          className={cn(
            'h-4 w-4',
            selected ? 'text-indigo-500' : 'text-muted-foreground',
          )}
        />
        <span
          className={cn(
            'text-sm font-medium',
            selected ? 'text-indigo-500' : 'text-foreground',
          )}
        >
          {label}
        </span>
        {selected && (
          <div className="h-4 w-4 rounded-full gradient-primary flex items-center justify-center">
            <Check className="h-2.5 w-2.5 text-white" />
          </div>
        )}
      </div>
    </button>
  );
};

// ─── Tab content wrapper ──────────────────────────────────────────────────────
const TabContent: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.25 }}
  >
    {children}
  </motion.div>
);

// ─── Profile Tab ──────────────────────────────────────────────────────────────
const ProfileTab: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await authApi.updateProfile({ name, email });
      const updated = res.data?.data ?? res.data;
      updateUser({ name: updated.name ?? name, email: updated.email ?? email });
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <TabContent>
      <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm space-y-5 max-w-lg">
        {/* Avatar */}
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl gradient-primary flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <span className="text-white text-2xl font-bold">
              {name.charAt(0).toUpperCase() || 'U'}
            </span>
          </div>
          <div>
            <p className="font-semibold text-foreground">{name || 'Your Name'}</p>
            <p className="text-xs text-muted-foreground">{user?.role}</p>
          </div>
        </div>

        {/* Name */}
        <div className="space-y-1.5">
          <label htmlFor="profile-name" className="block text-sm font-medium text-foreground">
            Full Name
          </label>
          <input
            id="profile-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full px-4 py-2.5 text-sm bg-muted/30 border border-border/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/40 placeholder:text-muted-foreground transition-all"
          />
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label htmlFor="profile-email" className="block text-sm font-medium text-foreground">
            Email Address
          </label>
          <input
            id="profile-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="w-full px-4 py-2.5 text-sm bg-muted/30 border border-border/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/40 placeholder:text-muted-foreground transition-all"
          />
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 gradient-primary text-white text-sm font-medium rounded-xl hover:opacity-90 transition-opacity disabled:opacity-60 shadow-sm shadow-indigo-500/25"
        >
          {saving ? (
            <span className="h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          {saving ? 'Saving…' : 'Save Profile'}
        </button>
      </div>
    </TabContent>
  );
};

// ─── Password Tab ─────────────────────────────────────────────────────────────
const PasswordTab: React.FC = () => {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!current) e.current = 'Current password is required';
    if (next.length < 8) e.next = 'Password must be at least 8 characters';
    if (next !== confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await authApi.updatePassword({ currentPassword: current, newPassword: next });
      toast.success('Password updated successfully');
      setCurrent('');
      setNext('');
      setConfirm('');
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? 'Failed to update password';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <TabContent>
      <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm space-y-5 max-w-lg">
        <PasswordInput
          id="pw-current"
          label="Current Password"
          value={current}
          onChange={setCurrent}
          placeholder="Enter current password"
          error={errors.current}
        />
        <PasswordInput
          id="pw-new"
          label="New Password"
          value={next}
          onChange={setNext}
          placeholder="Min. 8 characters"
          error={errors.next}
        />
        <PasswordInput
          id="pw-confirm"
          label="Confirm New Password"
          value={confirm}
          onChange={setConfirm}
          placeholder="Repeat new password"
          error={errors.confirm}
        />

        {/* Strength indicator */}
        <div className="space-y-1.5">
          <p className="text-xs text-muted-foreground">Password strength</p>
          <div className="flex gap-1">
            {[1, 2, 3, 4].map((level) => {
              const strength = next.length >= 12 ? 4 : next.length >= 10 ? 3 : next.length >= 8 ? 2 : next.length >= 4 ? 1 : 0;
              return (
                <div
                  key={level}
                  className={cn(
                    'h-1.5 flex-1 rounded-full transition-colors duration-300',
                    level <= strength
                      ? strength >= 4
                        ? 'bg-emerald-500'
                        : strength >= 3
                        ? 'bg-indigo-500'
                        : strength >= 2
                        ? 'bg-amber-500'
                        : 'bg-red-400'
                      : 'bg-muted',
                  )}
                />
              );
            })}
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 gradient-primary text-white text-sm font-medium rounded-xl hover:opacity-90 transition-opacity disabled:opacity-60 shadow-sm shadow-indigo-500/25"
        >
          {saving ? (
            <span className="h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
          ) : (
            <Lock className="h-3.5 w-3.5" />
          )}
          {saving ? 'Updating…' : 'Update Password'}
        </button>
      </div>
    </TabContent>
  );
};

// ─── Theme Tab ────────────────────────────────────────────────────────────────
const ThemeTab: React.FC = () => {
  const [theme, setTheme] = useState<ThemeOption>(() => {
    return (localStorage.getItem('leaddesk_theme') as ThemeOption) ?? 'system';
  });

  const applyTheme = (t: ThemeOption) => {
    const root = document.documentElement;
    if (t === 'dark') {
      root.classList.add('dark');
    } else if (t === 'light') {
      root.classList.remove('dark');
    } else {
      // system
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      prefersDark ? root.classList.add('dark') : root.classList.remove('dark');
    }
  };

  const handleSelect = (t: ThemeOption) => {
    setTheme(t);
    localStorage.setItem('leaddesk_theme', t);
    applyTheme(t);
    toast.success(`Theme set to ${t}`);
  };

  const themeOptions: { option: ThemeOption; label: string; icon: React.ElementType }[] = [
    { option: 'light', label: 'Light', icon: Sun },
    { option: 'dark', label: 'Dark', icon: Moon },
    { option: 'system', label: 'System', icon: Monitor },
  ];

  return (
    <TabContent>
      <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm max-w-lg">
        <p className="text-sm text-muted-foreground mb-5">
          Choose how LeadDesk AI looks to you. Select a theme or sync with your system setting.
        </p>
        <div className="grid grid-cols-3 gap-3">
          {themeOptions.map(({ option, label, icon }) => (
            <ThemeCard
              key={option}
              option={option}
              label={label}
              icon={icon}
              selected={theme === option}
              onClick={() => handleSelect(option)}
            />
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-4 text-center">
          Current: <span className="font-semibold text-foreground capitalize">{theme}</span>
        </p>
      </div>
    </TabContent>
  );
};

// ─── Notifications Tab ────────────────────────────────────────────────────────
interface NotifSetting {
  id: string;
  label: string;
  description: string;
  key: 'newLeadAlerts' | 'weeklySummary' | 'highPriorityAlerts';
}

const NOTIF_SETTINGS: NotifSetting[] = [
  {
    id: 'notif-new-lead',
    label: 'New Lead Alerts',
    description: 'Get notified whenever a new lead is submitted via the form.',
    key: 'newLeadAlerts',
  },
  {
    id: 'notif-weekly',
    label: 'Weekly Summary',
    description: 'Receive a weekly digest of your lead pipeline performance.',
    key: 'weeklySummary',
  },
  {
    id: 'notif-high-priority',
    label: 'High Priority Alerts',
    description: 'Instant alerts when a high-priority lead scores above 80.',
    key: 'highPriorityAlerts',
  },
];

const NotificationsTab: React.FC = () => {
  const [settings, setSettings] = useState(() => {
    const stored = localStorage.getItem('leaddesk_notif');
    return stored
      ? JSON.parse(stored)
      : { newLeadAlerts: true, weeklySummary: true, highPriorityAlerts: true };
  });
  const [saved, setSaved] = useState(false);

  const handleChange = (key: string, value: boolean) => {
    setSettings((prev: any) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    localStorage.setItem('leaddesk_notif', JSON.stringify(settings));
    setSaved(true);
    toast.success('Notification preferences saved');
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <TabContent>
      <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm max-w-lg space-y-5">
        {NOTIF_SETTINGS.map(({ id, label, description, key }) => (
          <div
            key={key}
            className="flex items-start justify-between gap-4 py-3 border-b border-border/30 last:border-0"
          >
            <div className="flex-1 min-w-0">
              <label
                htmlFor={id}
                className="block text-sm font-medium text-foreground cursor-pointer"
              >
                {label}
              </label>
              <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
            </div>
            <Toggle
              id={id}
              checked={settings[key]}
              onChange={(v) => handleChange(key, v)}
            />
          </div>
        ))}

        <button
          onClick={handleSave}
          className={cn(
            'flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 shadow-sm',
            saved
              ? 'bg-emerald-500 text-white shadow-emerald-500/25'
              : 'gradient-primary text-white shadow-indigo-500/25 hover:opacity-90',
          )}
        >
          {saved ? (
            <>
              <Check className="h-3.5 w-3.5" /> Saved!
            </>
          ) : (
            <>
              <Save className="h-3.5 w-3.5" /> Save Preferences
            </>
          )}
        </button>
      </div>
    </TabContent>
  );
};

// ─── Main Settings Page ───────────────────────────────────────────────────────
const SettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('profile');

  const tabContent: Record<TabId, React.ReactNode> = {
    profile: <ProfileTab />,
    password: <PasswordTab />,
    theme: <ThemeTab />,
    notifications: <NotificationsTab />,
  };

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-background">
      <AppHeader title="Settings" subtitle="Manage your account preferences" />

      <main className="flex-1 p-6 overflow-auto">
        <div className="max-w-3xl mx-auto">
          {/* ── Tab bar ── */}
          <div className="flex border-b border-border/50 mb-6 relative">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                id={`settings-tab-${id}`}
                onClick={() => setActiveTab(id)}
                className={cn(
                  'flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors relative',
                  activeTab === id
                    ? 'text-indigo-500'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{label}</span>

                {/* Active underline */}
                {activeTab === id && (
                  <motion.div
                    layoutId="settings-tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 gradient-primary rounded-t-full"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* ── Tab content ── */}
          <AnimatePresence mode="wait">
            <div key={activeTab}>{tabContent[activeTab]}</div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default SettingsPage;
