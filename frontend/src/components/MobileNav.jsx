import React from 'react';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  Banknote,
  MapPin,
  Clock
} from 'lucide-react';

export default function MobileNav({ currentTab, onNavigate }) {
  const items = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'employees', label: 'Workers', icon: Users },
    { id: 'attendance', label: 'Attend', icon: CalendarCheck },
    { id: 'work-logs', label: 'Work', icon: Clock },
    { id: 'locations', label: 'Map', icon: MapPin },
    { id: 'salary', label: 'Salary', icon: Banknote },
  ];

  return (
    <nav className="mobile-bottom-nav">
      {items.map(item => {
        const Icon = item.icon;
        const isActive = currentTab === item.id;
        return (
          <button
            key={item.id}
            className={`mobile-nav-item ${isActive ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <Icon size={20} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
