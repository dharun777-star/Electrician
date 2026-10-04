import React from 'react';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  Clock,
  MapPin,
  Banknote,
  BarChart3,
  Settings,
  LogOut,
  Zap
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useBusinessProfile } from '../hooks/useBusinessProfile';

export default function Sidebar({ currentTab, onNavigate }) {
  const { user, logout } = useAuth();
  const { profile } = useBusinessProfile();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
    { id: 'work-logs', label: 'Work Logs', icon: Clock },
    { id: 'locations', label: 'Locations', icon: MapPin },
    { id: 'salary', label: 'Salary', icon: Banknote },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="brand-icon" style={{ width: 34, height: 34 }}>
            <Zap size={18} fill="#0B0F19" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.98rem', color: 'var(--text-main)', letterSpacing: '0.02em' }}>
              {profile?.businessName || 'R. NIPEKSHA'}
            </div>
            <div style={{ fontSize: '0.68rem', color: 'var(--primary)', fontWeight: 600 }}>
              OWNER: {profile?.ownerName || 'J. RAJAMANICKAM'}
            </div>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <div
              key={item.id}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </div>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="user-card-sm">
          <div className="user-avatar">
            {user?.username ? user.username.charAt(0).toUpperCase() : 'A'}
          </div>
          <div className="user-info">
            <div className="user-name">{profile?.ownerName || user?.username}</div>
            <span className="user-role-badge">
              ADMIN / OWNER
            </span>
          </div>
        </div>
        <button
          onClick={logout}
          className="btn btn-secondary btn-sm btn-full"
          style={{ marginTop: 12, justifyContent: 'flex-start' }}
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
