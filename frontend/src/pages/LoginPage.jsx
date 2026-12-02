import React, { useState } from 'react';
import { Zap, Lock, User, ArrowRight, ShieldCheck, Play } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { useBusinessProfile } from '../hooks/useBusinessProfile';

export default function LoginPage({ onWatchIntro }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { profile } = useBusinessProfile();
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      toast.error('Please enter both username and password.');
      return;
    }

    setLoading(true);
    try {
      await login(username.trim(), password);
      toast.success('Login successful! Welcome back, Admin.');
    } catch (err) {
      toast.error(err.message || 'Invalid admin credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAdmin = () => {
    setUsername('admin');
    setPassword('admin123');
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 16px',
      background: 'radial-gradient(ellipse at top, #1E293B 0%, #0B0F19 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative background glows */}
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '20%',
        width: 350,
        height: 350,
        background: 'radial-gradient(circle, rgba(245, 158, 11, 0.12) 0%, transparent 70%)',
        borderRadius: '50%',
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '10%',
        right: '20%',
        width: 400,
        height: 400,
        background: 'radial-gradient(circle, rgba(14, 165, 233, 0.08) 0%, transparent 70%)',
        borderRadius: '50%',
        pointerEvents: 'none'
      }} />

      <div style={{
        width: '100%',
        maxWidth: '430px',
        background: 'rgba(17, 24, 39, 0.88)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid var(--border-color)',
        borderRadius: '24px',
        padding: '36px 32px',
        boxShadow: 'var(--shadow-lg), 0 0 50px rgba(0,0,0,0.6)',
        position: 'relative',
        zIndex: 10
      }}>
        {/* Logo and title */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{
            width: 56,
            height: 56,
            background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
            boxShadow: '0 0 25px rgba(245, 158, 11, 0.45)'
          }}>
            <Zap size={32} fill="#0B0F19" />
          </div>
          <h2 style={{ fontSize: '1.75rem', marginBottom: 6, fontWeight: 800, letterSpacing: '0.03em' }}>
            {profile?.businessName || 'R. NIPEKSHA'}
          </h2>
          <p style={{ color: 'var(--primary)', fontSize: '0.9rem', fontWeight: 600, marginBottom: 6 }}>
            Owner: {profile?.ownerName || 'J. RAJAMANICKAM'}
          </p>
          <div style={{
            display: 'inline-block',
            padding: '3px 12px',
            borderRadius: 'var(--radius-full)',
            background: 'rgba(245, 158, 11, 0.12)',
            border: '1px solid rgba(245, 158, 11, 0.25)',
            color: 'var(--primary)',
            fontSize: '0.76rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            Admin Management Portal
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: 8 }}>
            Manual Worker, Shift, Salary & Work Management
          </p>
        </div>

        {/* Login form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-username">Admin Username</label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
              <input
                id="login-username"
                type="text"
                className="form-input"
                style={{ paddingLeft: 42 }}
                placeholder="admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 24 }}>
            <label className="form-label" htmlFor="login-password">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
              <input
                id="login-password"
                type="password"
                className="form-input"
                style={{ paddingLeft: 42 }}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            disabled={loading}
            style={{ marginBottom: 20 }}
          >
            {loading ? 'Signing in...' : (
              <>
                <span>Sign In to Admin Portal</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        {/* Quick Admin Demo Fill */}
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 16 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm btn-full"
            onClick={handleQuickAdmin}
            style={{ padding: '10px 14px', marginBottom: 12 }}
          >
            <ShieldCheck size={16} color="var(--primary)" />
            <div style={{ textAlign: 'left', flex: 1 }}>
              <span style={{ fontWeight: 700, color: 'var(--text-main)', display: 'block', fontSize: '0.84rem' }}>
                Quick Fill Owner Credentials
              </span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>admin / admin123 • Full Control</span>
            </div>
          </button>

          {onWatchIntro && (
            <button
              type="button"
              className="btn-watch-intro"
              onClick={onWatchIntro}
              style={{ width: '100%', justifyContent: 'center', padding: '10px 14px' }}
            >
              <Play size={16} fill="#FBBF24" />
              <span>🎬 Watch Intro Video (Our Tools & Work)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
