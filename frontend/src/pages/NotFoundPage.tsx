import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Zap, Home, LayoutDashboard, ArrowRight } from 'lucide-react';

// ─── Floating particle ────────────────────────────────────────────────────────
interface ParticleProps {
  x: number;
  y: number;
  size: number;
  color: string;
  duration: number;
  delay: number;
}
function Particle({ x, y, size, color, duration, delay }: ParticleProps) {
  return (
    <motion.div
      animate={{
        y: [0, -30, 0],
        x: [0, 15, 0],
        opacity: [0.3, 0.7, 0.3],
        scale: [1, 1.2, 1],
      }}
      transition={{ duration, repeat: Infinity, ease: 'easeInOut', delay }}
      style={{
        position: 'absolute',
        left: `${x}%`,
        top: `${y}%`,
        width: size,
        height: size,
        borderRadius: '50%',
        background: color,
        filter: 'blur(1px)',
        pointerEvents: 'none',
      }}
    />
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────
export default function NotFoundPage() {
  const particles: ParticleProps[] = [
    { x: 10, y: 20, size: 6, color: 'rgba(99,102,241,0.6)', duration: 4, delay: 0 },
    { x: 85, y: 15, size: 8, color: 'rgba(139,92,246,0.5)', duration: 5, delay: 0.5 },
    { x: 20, y: 75, size: 5, color: 'rgba(236,72,153,0.4)', duration: 6, delay: 1 },
    { x: 75, y: 70, size: 10, color: 'rgba(99,102,241,0.4)', duration: 4.5, delay: 0.3 },
    { x: 50, y: 10, size: 4, color: 'rgba(245,158,11,0.5)', duration: 5.5, delay: 0.8 },
    { x: 90, y: 50, size: 7, color: 'rgba(16,185,129,0.4)', duration: 4, delay: 1.2 },
    { x: 5, y: 55, size: 9, color: 'rgba(139,92,246,0.4)', duration: 6.5, delay: 0.2 },
    { x: 65, y: 85, size: 5, color: 'rgba(99,102,241,0.5)', duration: 5, delay: 0.7 },
    { x: 30, y: 40, size: 4, color: 'rgba(236,72,153,0.3)', duration: 7, delay: 1.5 },
    { x: 55, y: 60, size: 6, color: 'rgba(245,158,11,0.4)', duration: 4.5, delay: 0.4 },
  ];

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '40px 24px',
        background: 'radial-gradient(ellipse 80% 80% at 50% -10%, rgba(99,102,241,0.2) 0%, rgba(10,10,20,0) 60%), #0a0a14',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background orbs */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.6, 0.4] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ position: 'absolute', top: '20%', left: '20%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)', filter: 'blur(60px)' }}
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          style={{ position: 'absolute', bottom: '15%', right: '15%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)', filter: 'blur(50px)' }}
        />
        {/* Grid */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)', backgroundSize: '50px 50px' }} />
      </div>

      {/* Particles */}
      {particles.map((p, i) => <Particle key={i} {...p} />)}

      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        style={{ marginBottom: 64 }}
      >
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{ width: 40, height: 40, borderRadius: 11, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 25px rgba(99,102,241,0.5)' }}>
            <Zap size={20} color="#fff" />
          </div>
          <span style={{ fontSize: 20, fontWeight: 800, background: 'linear-gradient(135deg, #6366f1, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            LeadDesk AI
          </span>
        </Link>
      </motion.div>

      {/* 404 large text */}
      <motion.div
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        style={{ position: 'relative', marginBottom: 16 }}
      >
        <span
          style={{
            fontSize: 'clamp(120px, 22vw, 220px)',
            fontWeight: 900,
            letterSpacing: '-8px',
            lineHeight: 1,
            background: 'linear-gradient(135deg, rgba(99,102,241,0.6) 0%, rgba(167,139,250,0.4) 50%, rgba(236,72,153,0.3) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            display: 'block',
            userSelect: 'none',
          }}
        >
          404
        </span>
        {/* Glow under the 404 */}
        <div style={{ position: 'absolute', bottom: -10, left: '50%', transform: 'translateX(-50%)', width: '60%', height: 40, background: 'rgba(99,102,241,0.2)', filter: 'blur(30px)', borderRadius: '50%' }} />
      </motion.div>

      {/* Animated divider */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        style={{ width: 80, height: 2, background: 'linear-gradient(90deg, transparent, #6366f1, #a78bfa, transparent)', borderRadius: 2, marginBottom: 36 }}
      />

      {/* Heading */}
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        style={{ fontSize: 'clamp(24px, 4vw, 42px)', fontWeight: 800, color: '#fff', marginBottom: 16, letterSpacing: '-0.5px' }}
      >
        Page not found
      </motion.h1>

      {/* Description */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.5 }}
        style={{ color: 'rgba(255,255,255,0.5)', fontSize: 'clamp(15px, 2vw, 18px)', maxWidth: 480, lineHeight: 1.7, marginBottom: 56 }}
      >
        The page you&apos;re looking for doesn&apos;t exist or has been moved. Let&apos;s get you back on track.
      </motion.p>

      {/* CTA Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
        style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}
      >
        <Link
          to="/"
          id="not-found-go-home"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '14px 30px',
            borderRadius: 12,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            color: '#fff',
            fontWeight: 700,
            fontSize: 15,
            textDecoration: 'none',
            boxShadow: '0 8px 32px rgba(99,102,241,0.35)',
            transition: 'all 0.3s',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 12px 40px rgba(99,102,241,0.5)'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 32px rgba(99,102,241,0.35)'; }}
        >
          <Home size={18} />
          Go Home
        </Link>
        <Link
          to="/dashboard"
          id="not-found-go-dashboard"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '14px 30px',
            borderRadius: 12,
            border: '1px solid rgba(255,255,255,0.12)',
            background: 'rgba(255,255,255,0.04)',
            color: '#fff',
            fontWeight: 700,
            fontSize: 15,
            textDecoration: 'none',
            backdropFilter: 'blur(10px)',
            transition: 'all 0.3s',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.08)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.22)'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.12)'; }}
        >
          <LayoutDashboard size={18} />
          Go to Dashboard
          <ArrowRight size={16} />
        </Link>
      </motion.div>

      {/* Bottom hint */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.9 }}
        style={{ position: 'absolute', bottom: 28, color: 'rgba(255,255,255,0.2)', fontSize: 13 }}
      >
        © 2024 LeadDesk AI
      </motion.p>
    </div>
  );
}
