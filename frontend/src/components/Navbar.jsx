import React, { useState, useEffect } from 'react';
import { Zap, Clock, LogOut, User, Play } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useBusinessProfile } from '../hooks/useBusinessProfile';
import { formatDateIndian, getDayName } from '../utils/dateUtils';

export default function Navbar({ onNavigate, currentTab, onWatchIntro }) {
  const { user, logout, isAdmin } = useAuth();
  const { profile } = useBusinessProfile();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  return (
    <header className="top-navbar">
      <div className="nav-brand">
        <div className="brand-icon">
          <Zap size={22} fill="#0B0F19" />
        </div>
        <div className="brand-title">
          <span>{profile?.businessName || 'R. NIPEKSHA'}</span>
          <span className="brand-subtitle">Owner: {profile?.ownerName || 'J. RAJAMANICKAM'}</span>
        </div>
      </div>

      <div className="nav-actions">
        {/* Watch Intro Button */}
        {onWatchIntro && (
          <button
            type="button"
            className="btn-watch-intro"
            onClick={onWatchIntro}
            style={{ padding: '6px 12px', fontSize: '0.78rem' }}
            title="Replay Electrician Tools & Craft Intro Video"
          >
            <Play size={13} fill="#FBBF24" />
            <span>🎬 Intro Video</span>
          </button>
        )}

        {/* Live Indian Clock */}
        <div className="live-clock-badge" title="Live Server Time (Asia/Kolkata)">
          <span className="live-pulse" />
          <Clock size={15} style={{ color: 'var(--primary)' }} />
          <span>{getDayName(currentTime)}, {formatDateIndian(currentTime)}</span>
          <span style={{ color: 'var(--text-main)', marginLeft: 4 }}>{formattedTime}</span>
        </div>

        {/* User Badge & Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            onClick={() => onNavigate('settings')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              cursor: 'pointer',
              background: 'var(--bg-card)',
              padding: '5px 12px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--border-color)'
            }}
            title="Admin Settings & Profile"
          >
            <div className="user-avatar" style={{ width: 28, height: 28, fontSize: '0.8rem' }}>
              {profile?.ownerName ? profile.ownerName.charAt(0) : 'A'}
            </div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>
              {profile?.ownerName || 'Admin'}
            </div>
          </div>

          <button
            onClick={logout}
            className="btn btn-secondary btn-sm"
            title="Log out"
            style={{ padding: '7px 12px' }}
          >
            <LogOut size={16} />
            <span style={{ display: 'none', '@media (min-width: 640px)': { display: 'inline' } }}>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
