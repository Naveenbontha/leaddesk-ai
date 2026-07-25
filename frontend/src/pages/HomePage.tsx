import React, { useState, useRef, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Zap, ArrowRight, Star, CheckCircle, Mail, Phone, Building,
  MessageSquare, ChevronDown, BarChart3, Users, TrendingUp,
  Shield, Clock, Sparkles, Globe,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { leadsApi } from '../services/api';
import { toast } from 'sonner';

// ─── Validation schema ────────────────────────────────────────────────────────
const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  company: z.string().optional(),
  budget: z.string().min(1, 'Please select a budget range'),
  projectType: z.string().min(1, 'Please select a project type'),
  message: z.string().min(20, 'Message must be at least 20 characters'),
});
type ContactFormData = z.infer<typeof contactSchema>;

// ─── Animation variants ───────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] as any },
  }),
};

// ─── Navbar ───────────────────────────────────────────────────────────────────
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('theme');
    const isDark = stored ? stored === 'dark' : true;
    setDark(isDark);
    document.documentElement.classList.toggle('dark', isDark);
  }, []);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', next);
  };

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Testimonials', href: '#testimonials' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] as any }}
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        background: scrolled ? 'rgba(10,10,20,0.88)' : 'transparent',
        borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : 'none',
        transition: 'all 0.3s ease',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 72 }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(99,102,241,0.4)' }}>
            <Zap size={20} color="#fff" />
          </div>
          <span style={{ fontSize: 20, fontWeight: 800, background: 'linear-gradient(135deg, #6366f1, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            LeadDesk AI
          </span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              style={{ color: 'rgba(255,255,255,0.75)', textDecoration: 'none', fontSize: 14, fontWeight: 500, transition: 'color 0.2s' }}
              onMouseEnter={(e) => { (e.target as HTMLElement).style.color = '#fff'; }}
              onMouseLeave={(e) => { (e.target as HTMLElement).style.color = 'rgba(255,255,255,0.75)'; }}
            >
              {link.label}
            </a>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            style={{ width: 36, height: 36, borderRadius: 8, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.05)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}
          >
            {dark ? '☀️' : '🌙'}
          </button>
          <Link
            to="/login"
            style={{ padding: '10px 22px', borderRadius: 10, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', fontWeight: 700, fontSize: 14, textDecoration: 'none', boxShadow: '0 4px 20px rgba(99,102,241,0.35)' }}
          >
            Get Started
          </Link>
        </div>
      </div>
    </motion.nav>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function HeroSection() {
  const stats = [
    { icon: <Users size={18} />, label: '500+ Leads Captured', color: '#6366f1' },
    { icon: <Star size={18} />, label: '98% Client Satisfaction', color: '#f59e0b' },
    { icon: <TrendingUp size={18} />, label: '3x Faster Response', color: '#10b981' },
  ];

  return (
    <section style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '120px 24px 80px', position: 'relative', overflow: 'hidden', background: 'radial-gradient(ellipse 80% 80% at 50% -20%, rgba(99,102,241,0.25) 0%, rgba(10,10,20,0) 70%), #0a0a14' }}>
      {/* Animated background orbs */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        <motion.div animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ position: 'absolute', top: '15%', left: '10%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)', filter: 'blur(40px)' }} />
        <motion.div animate={{ x: [0, -50, 0], y: [0, 40, 0] }} transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }} style={{ position: 'absolute', top: '40%', right: '5%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)', filter: 'blur(60px)' }} />
        <motion.div animate={{ x: [0, 30, 0], y: [0, 50, 0] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }} style={{ position: 'absolute', bottom: '10%', left: '30%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(236,72,153,0.08) 0%, transparent 70%)', filter: 'blur(40px)' }} />
      </div>

      <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={0}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', borderRadius: 999, border: '1px solid rgba(99,102,241,0.4)', background: 'rgba(99,102,241,0.1)', color: '#a78bfa', fontSize: 13, fontWeight: 600, marginBottom: 32 }}>
          <Sparkles size={14} /> AI-Powered Lead Management
        </span>
      </motion.div>

      <motion.h1 variants={fadeUp} initial="hidden" animate="visible" custom={1} style={{ fontSize: 'clamp(42px, 7vw, 84px)', fontWeight: 900, lineHeight: 1.08, marginBottom: 28, maxWidth: 880, color: '#fff', letterSpacing: '-2px' }}>
        Convert More Leads{' '}
        <span style={{ background: 'linear-gradient(135deg, #6366f1 0%, #a78bfa 50%, #ec4899 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          with AI
        </span>
      </motion.h1>

      <motion.p variants={fadeUp} initial="hidden" animate="visible" custom={2} style={{ fontSize: 'clamp(16px, 2.2vw, 22px)', color: 'rgba(255,255,255,0.6)', maxWidth: 640, lineHeight: 1.7, marginBottom: 48 }}>
        LeadDesk AI helps agencies collect, analyse and manage customer enquiries using AI-powered insights.
      </motion.p>

      <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3} style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 80 }}>
        <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '16px 36px', borderRadius: 14, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', fontWeight: 700, fontSize: 16, textDecoration: 'none', boxShadow: '0 8px 32px rgba(99,102,241,0.4)' }}>
          Get Started <ArrowRight size={18} />
        </Link>
        <Link to="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '16px 36px', borderRadius: 14, border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.05)', color: '#fff', fontWeight: 700, fontSize: 16, textDecoration: 'none', backdropFilter: 'blur(10px)' }}>
          View Demo
        </Link>
      </motion.div>

      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', justifyContent: 'center' }}>
        {stats.map((stat, i) => (
          <motion.div key={stat.label} variants={fadeUp} initial="hidden" animate="visible" custom={4 + i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 24px', borderRadius: 14, border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(20px)' }}>
            <span style={{ color: stat.color }}>{stat.icon}</span>
            <span style={{ color: '#fff', fontWeight: 600, fontSize: 14 }}>{stat.label}</span>
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }} style={{ position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)' }}>
        <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 2, repeat: Infinity }}>
          <ChevronDown size={24} color="rgba(255,255,255,0.3)" />
        </motion.div>
      </motion.div>
    </section>
  );
}

// ─── Features ─────────────────────────────────────────────────────────────────
function FeaturesSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  const features = [
    { icon: <Sparkles size={24} />, color: '#6366f1', title: 'AI Lead Scoring', desc: 'Automatically score leads 0–100 based on budget, message quality, and engagement signals.' },
    { icon: <TrendingUp size={24} />, color: '#8b5cf6', title: 'Smart Prioritisation', desc: 'High/Medium/Low priority tagging so your team focuses on the highest-value opportunities first.' },
    { icon: <BarChart3 size={24} />, color: '#ec4899', title: 'Instant Analytics', desc: 'Real-time charts and dashboards showing lead trends, status breakdowns, and budget distributions.' },
    { icon: <Mail size={24} />, color: '#f59e0b', title: 'Auto Email Generation', desc: "AI-crafted professional reply emails personalised to each lead's project type and budget." },
    { icon: <Users size={24} />, color: '#10b981', title: 'CRM Pipeline', desc: 'Track every lead from New → Contacted → Qualified → Proposal → Closed with status management.' },
    { icon: <Globe size={24} />, color: '#3b82f6', title: 'Export & Reports', desc: 'Export your lead data to CSV and generate reports to share with your team.' },
  ];

  return (
    <section id="features" style={{ padding: '120px 24px', background: '#0a0a14' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <motion.div ref={ref} initial={{ opacity: 0, y: 30 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} style={{ textAlign: 'center', marginBottom: 80 }}>
          <span style={{ display: 'inline-block', padding: '6px 16px', borderRadius: 999, border: '1px solid rgba(99,102,241,0.4)', background: 'rgba(99,102,241,0.08)', color: '#a78bfa', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 20 }}>Features</span>
          <h2 style={{ fontSize: 'clamp(32px, 5vw, 56px)', fontWeight: 900, color: '#fff', marginBottom: 20, letterSpacing: '-1px' }}>
            Everything you need to{' '}
            <span style={{ background: 'linear-gradient(135deg, #6366f1, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>close more deals</span>
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 18, maxWidth: 560, margin: '0 auto', lineHeight: 1.7 }}>Powerful AI features built specifically for digital agencies and consultants.</p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 24 }}>
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 50 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -6 }}
              style={{ padding: 32, borderRadius: 20, border: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)' }}
            >
              <div style={{ width: 52, height: 52, borderRadius: 14, background: `${f.color}20`, border: `1px solid ${f.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20, color: f.color }}>
                {f.icon}
              </div>
              <h3 style={{ fontSize: 19, fontWeight: 700, color: '#fff', marginBottom: 12 }}>{f.title}</h3>
              <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 15, lineHeight: 1.7 }}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── How It Works ─────────────────────────────────────────────────────────────
function HowItWorksSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  const steps = [
    { num: '01', icon: <MessageSquare size={28} />, title: 'Capture', desc: 'Visitors fill in your AI-powered lead form. Instant validation ensures clean data every time.', color: '#6366f1' },
    { num: '02', icon: <Sparkles size={28} />, title: 'Analyse', desc: 'Our AI engine scores, categorises, and prioritises every lead automatically.', color: '#8b5cf6' },
    { num: '03', icon: <TrendingUp size={28} />, title: 'Convert', desc: 'Your team gets notified with AI-generated insights and suggested email replies to close faster.', color: '#ec4899' },
  ];

  return (
    <section id="how-it-works" style={{ padding: '120px 24px', background: 'linear-gradient(180deg, #0a0a14 0%, #0d0d1f 100%)' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }} ref={ref}>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} style={{ textAlign: 'center', marginBottom: 80 }}>
          <span style={{ display: 'inline-block', padding: '6px 16px', borderRadius: 999, border: '1px solid rgba(139,92,246,0.4)', background: 'rgba(139,92,246,0.08)', color: '#c4b5fd', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 20 }}>How It Works</span>
          <h2 style={{ fontSize: 'clamp(32px, 5vw, 56px)', fontWeight: 900, color: '#fff', marginBottom: 20, letterSpacing: '-1px' }}>
            Three steps to{' '}
            <span style={{ background: 'linear-gradient(135deg, #8b5cf6, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>smarter leads</span>
          </h2>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 0, position: 'relative' }}>
          <div style={{ position: 'absolute', top: 60, left: '16.67%', right: '16.67%', height: 2, borderTop: '2px dashed rgba(99,102,241,0.3)', zIndex: 0 }} />
          {steps.map((step, i) => (
            <motion.div key={step.title} initial={{ opacity: 0, y: 40 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5, delay: i * 0.15 }} style={{ padding: '0 32px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
              <div style={{ width: 80, height: 80, borderRadius: '50%', background: `linear-gradient(135deg, ${step.color}30, ${step.color}15)`, border: `2px solid ${step.color}50`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px', position: 'relative', color: step.color, boxShadow: `0 0 40px ${step.color}25` }}>
                {step.icon}
                <span style={{ position: 'absolute', top: -10, right: -10, fontSize: 11, fontWeight: 800, color: step.color, background: '#0a0a14', padding: '2px 6px', borderRadius: 6, border: `1px solid ${step.color}40` }}>{step.num}</span>
              </div>
              <h3 style={{ fontSize: 24, fontWeight: 800, color: '#fff', marginBottom: 16 }}>{step.title}</h3>
              <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 15, lineHeight: 1.8, maxWidth: 280, margin: '0 auto' }}>{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Testimonials ─────────────────────────────────────────────────────────────
function TestimonialsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  const testimonials = [
    { name: 'Sarah K.', role: 'Marketing Director', company: 'GrowthLab', initials: 'SK', color: '#6366f1', quote: 'LeadDesk AI transformed how we manage client enquiries. We went from losing leads in spreadsheets to closing deals faster than ever.' },
    { name: 'James O.', role: 'Agency Owner', company: 'Orbit Digital', initials: 'JO', color: '#ec4899', quote: 'The AI lead scoring is genuinely impressive. I know exactly which leads to prioritise without spending hours going through each one.' },
    { name: 'Priya M.', role: 'Consultant', company: 'Priya & Co.', initials: 'PM', color: '#f59e0b', quote: 'The suggested email replies alone save me 2 hours a day. Setup took 10 minutes. Worth every penny.' },
  ];

  return (
    <section id="testimonials" style={{ padding: '120px 24px', background: '#0a0a14' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }} ref={ref}>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} style={{ textAlign: 'center', marginBottom: 80 }}>
          <span style={{ display: 'inline-block', padding: '6px 16px', borderRadius: 999, border: '1px solid rgba(236,72,153,0.4)', background: 'rgba(236,72,153,0.08)', color: '#f9a8d4', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 20 }}>Testimonials</span>
          <h2 style={{ fontSize: 'clamp(32px, 5vw, 56px)', fontWeight: 900, color: '#fff', letterSpacing: '-1px' }}>
            Loved by{' '}
            <span style={{ background: 'linear-gradient(135deg, #ec4899, #f59e0b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>agencies everywhere</span>
          </h2>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
          {testimonials.map((t, i) => (
            <motion.div key={t.name} initial={{ opacity: 0, y: 50 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5, delay: i * 0.12 }} whileHover={{ y: -4 }} style={{ padding: 32, borderRadius: 20, border: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)', display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', gap: 4 }}>
                {[1,2,3,4,5].map((s) => <Star key={s} size={16} fill="#f59e0b" color="#f59e0b" />)}
              </div>
              <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 15, lineHeight: 1.8, fontStyle: 'italic', flex: 1 }}>"{t.quote}"</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 46, height: 46, borderRadius: '50%', background: `linear-gradient(135deg, ${t.color}, ${t.color}80)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 15, flexShrink: 0 }}>{t.initials}</div>
                <div>
                  <div style={{ color: '#fff', fontWeight: 700, fontSize: 15 }}>{t.name}</div>
                  <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 13 }}>{t.role} · {t.company}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Contact / Lead Capture ───────────────────────────────────────────────────
function ContactSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const [submitted, setSubmitted] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ContactFormData>({ resolver: zodResolver(contactSchema) });

  const onSubmit = async (data: ContactFormData) => {
    try {
      await leadsApi.create({
        name: data.name,
        email: data.email,
        phone: data.phone ?? '',
        company: data.company ?? '',
        budget: data.budget,
        projectType: data.projectType,
        message: data.message,
      });
      setSubmitted(true);
      reset();
      toast.success("Lead submitted successfully! We'll be in touch soon.");
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to submit. Please try again.');
    }
  };

  const inputStyle: React.CSSProperties = { width: '100%', padding: '14px 16px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)', color: '#fff', fontSize: 15, outline: 'none', transition: 'border-color 0.2s', boxSizing: 'border-box', fontFamily: 'inherit' };
  const labelStyle: React.CSSProperties = { display: 'block', color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: 600, marginBottom: 8 };
  const errorStyle: React.CSSProperties = { color: '#f87171', fontSize: 12, marginTop: 6 };

  return (
    <section id="contact" style={{ padding: '120px 24px', background: 'linear-gradient(180deg, #0a0a14 0%, #0d0d1f 100%)' }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }} ref={ref}>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} style={{ textAlign: 'center', marginBottom: 60 }}>
          <span style={{ display: 'inline-block', padding: '6px 16px', borderRadius: 999, border: '1px solid rgba(16,185,129,0.4)', background: 'rgba(16,185,129,0.08)', color: '#6ee7b7', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 20 }}>Get Started</span>
          <h2 style={{ fontSize: 'clamp(32px, 5vw, 52px)', fontWeight: 900, color: '#fff', marginBottom: 16, letterSpacing: '-1px' }}>
            Start Capturing{' '}
            <span style={{ background: 'linear-gradient(135deg, #10b981, #6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Better Leads Today</span>
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 17, lineHeight: 1.7 }}>Fill in the form below and our AI will handle the rest.</p>
        </motion.div>

        {submitted ? (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center', padding: '60px 40px', borderRadius: 24, border: '1px solid rgba(16,185,129,0.3)', background: 'rgba(16,185,129,0.06)' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
              <CheckCircle size={36} color="#10b981" />
            </div>
            <h3 style={{ fontSize: 26, fontWeight: 800, color: '#fff', marginBottom: 12 }}>{"You're on the list!"}</h3>
            <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 16, marginBottom: 32, lineHeight: 1.7 }}>Thanks for reaching out. Our team will review your enquiry and get back to you within 24 hours.</p>
            <button onClick={() => setSubmitted(false)} style={{ padding: '12px 28px', borderRadius: 12, background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', fontWeight: 700, fontSize: 15, border: 'none', cursor: 'pointer' }}>Submit Another</button>
          </motion.div>
        ) : (
          <motion.form initial={{ opacity: 0, y: 30 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.2 }} onSubmit={handleSubmit(onSubmit)} style={{ padding: 48, borderRadius: 24, border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)', display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Row 1: name + email */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div>
                <label style={labelStyle}>Full Name *</label>
                <input {...register('name')} placeholder="Jane Smith" style={inputStyle} />
                {errors.name && <p style={errorStyle}>{errors.name.message}</p>}
              </div>
              <div>
                <label style={labelStyle}>Email Address *</label>
                <input {...register('email')} type="email" placeholder="jane@agency.com" style={inputStyle} />
                {errors.email && <p style={errorStyle}>{errors.email.message}</p>}
              </div>
            </div>

            {/* Row 2: phone + company */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div>
                <label style={labelStyle}>Phone Number</label>
                <input {...register('phone')} placeholder="+44 7700 000000" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Company</label>
                <input {...register('company')} placeholder="Your Agency Ltd." style={inputStyle} />
              </div>
            </div>

            {/* Row 3: budget + projectType */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div>
                <label style={labelStyle}>Budget Range *</label>
                <select {...register('budget')} style={{ ...inputStyle, cursor: 'pointer' }}>
                  <option value="" style={{ background: '#0d0d1f' }}>Select budget...</option>
                  <option value="<£1,000" style={{ background: '#0d0d1f' }}>{'<£1,000'}</option>
                  <option value="£1,000–£5,000" style={{ background: '#0d0d1f' }}>£1,000–£5,000</option>
                  <option value="£5,000–£10,000" style={{ background: '#0d0d1f' }}>£5,000–£10,000</option>
                  <option value="£10,000+" style={{ background: '#0d0d1f' }}>£10,000+</option>
                </select>
                {errors.budget && <p style={errorStyle}>{errors.budget.message}</p>}
              </div>
              <div>
                <label style={labelStyle}>Project Type *</label>
                <select {...register('projectType')} style={{ ...inputStyle, cursor: 'pointer' }}>
                  <option value="" style={{ background: '#0d0d1f' }}>Select type...</option>
                  <option value="Website" style={{ background: '#0d0d1f' }}>Website</option>
                  <option value="Shopify" style={{ background: '#0d0d1f' }}>Shopify</option>
                  <option value="SEO" style={{ background: '#0d0d1f' }}>SEO</option>
                  <option value="Marketing" style={{ background: '#0d0d1f' }}>Marketing</option>
                  <option value="Custom Software" style={{ background: '#0d0d1f' }}>Custom Software</option>
                </select>
                {errors.projectType && <p style={errorStyle}>{errors.projectType.message}</p>}
              </div>
            </div>

            {/* Message */}
            <div>
              <label style={labelStyle}>Your Message *</label>
              <textarea {...register('message')} rows={5} placeholder="Tell us about your project, goals, and what you're looking for..." style={{ ...inputStyle, resize: 'vertical', minHeight: 120 }} />
              {errors.message && <p style={errorStyle}>{errors.message.message}</p>}
            </div>

            {/* Submit button */}
            <button type="submit" disabled={isSubmitting} style={{ padding: '16px 32px', borderRadius: 14, background: isSubmitting ? 'rgba(99,102,241,0.5)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', fontWeight: 700, fontSize: 16, border: 'none', cursor: isSubmitting ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, boxShadow: '0 8px 32px rgba(99,102,241,0.3)' }}>
              {isSubmitting ? (
                <>
                  <span style={{ width: 20, height: 20, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                  Submitting...
                </>
              ) : (
                <>Send Enquiry <ArrowRight size={18} /></>
              )}
            </button>
          </motion.form>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer style={{ background: '#060610', borderTop: '1px solid rgba(255,255,255,0.06)', padding: '64px 24px 0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 48, paddingBottom: 64 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Zap size={18} color="#fff" /></div>
              <span style={{ fontSize: 18, fontWeight: 800, background: 'linear-gradient(135deg, #6366f1, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>LeadDesk AI</span>
            </div>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, lineHeight: 1.8, maxWidth: 280 }}>AI-powered lead management for modern digital agencies. Capture, score, and convert leads at scale.</p>
          </div>
          {[
            { title: 'Product', links: ['Features', 'How It Works', 'Pricing', 'Changelog'] },
            { title: 'Company', links: ['About', 'Blog', 'Careers', 'Contact'] },
            { title: 'Legal', links: ['Privacy Policy', 'Terms of Service', 'Cookie Policy'] },
          ].map((col) => (
            <div key={col.title}>
              <h4 style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 20, letterSpacing: '0.5px' }}>{col.title}</h4>
              {col.links.map((l) => (
                <div key={l} style={{ marginBottom: 12 }}>
                  <a href="#" style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, textDecoration: 'none' }}>{l}</a>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '24px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13 }}>© 2024 LeadDesk AI. All rights reserved.</span>
          <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13 }}>
            Built for{' '}
            <a href="https://digitalheroesco.com" target="_blank" rel="noopener noreferrer" style={{ color: '#6366f1', textDecoration: 'none', fontWeight: 600 }}>
              Digital Heroes Training Task
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────
export default function HomePage() {
  return (
    <div style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", background: '#0a0a14', minHeight: '100vh' }}>
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <TestimonialsSection />
      <ContactSection />
      <Footer />
    </div>
  );
}
