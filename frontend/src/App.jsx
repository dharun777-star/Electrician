import React, { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import MobileNav from './components/MobileNav';

// Admin Pages
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import EmployeesPage from './pages/EmployeesPage';
import EmployeeDetailPage from './pages/EmployeeDetailPage';
import AttendancePage from './pages/AttendancePage';
import WorkLogsPage from './pages/WorkLogsPage';
import LocationsPage from './pages/LocationsPage';
import SalaryPage from './pages/SalaryPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import WorkerCheckinPage from './pages/WorkerCheckinPage';
import IntroVideoScreen from './components/IntroVideoScreen';

export default function App() {
  const { user, isAdmin, loading, logout } = useAuth();
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
  const [showIntro, setShowIntro] = useState(() => {
    const isCheckin = 
      window.location.pathname.startsWith('/checkin') || 
      window.location.pathname.startsWith('/track-checkin') || 
      window.location.search.includes('checkin=true') ||
      window.location.search.includes('checkin');
    if (isCheckin) return false;
    return !sessionStorage.getItem('rn_intro_viewed_v3');
  });

  const isCheckinRoute = 
    window.location.pathname.startsWith('/checkin') || 
    window.location.pathname.startsWith('/track-checkin') || 
    window.location.search.includes('checkin=true') ||
    window.location.search.includes('checkin');

  if (isCheckinRoute) {
    return <WorkerCheckinPage />;
  }

  // Show natural simple intro video before opening the website
  if (showIntro) {
    return (
      <IntroVideoScreen
        onFinish={() => {
          sessionStorage.setItem('rn_intro_viewed_v3', 'true');
          setShowIntro(false);
        }}
      />
    );
  }

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-main)',
        color: 'var(--text-muted)'
      }}>
        Initializing R. Nipeksha Management Portal...
      </div>
    );
  }

  if (!user) {
    return <LoginPage onWatchIntro={() => setShowIntro(true)} />;
  }

  if (!isAdmin) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-main)',
        color: 'var(--text-main)',
        padding: 24,
        textAlign: 'center'
      }}>
        <h2 style={{ marginBottom: 12 }}>Access Denied</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
          This portal is reserved for Owner / Admin management only.
        </p>
        <button onClick={logout} className="btn btn-primary">
          Log Out & Return to Login
        </button>
      </div>
    );
  }

  const handleNavigate = (tab) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectEmployee = (id) => {
    setSelectedEmployeeId(id);
  };

  return (
    <div className="app-container">
      {/* Sidebar for Desktop */}
      <Sidebar currentTab={currentTab} onNavigate={handleNavigate} />

      <div className="main-content">
        {/* Top Navbar */}
        <Navbar
          onNavigate={handleNavigate}
          currentTab={currentTab}
          onWatchIntro={() => setShowIntro(true)}
        />

        {/* Dynamic Page Router */}
        <main className="page-body">
          {currentTab === 'dashboard' && <AdminDashboard onNavigate={handleNavigate} />}
          {currentTab === 'employees' && (
            <EmployeesPage
              onNavigate={handleNavigate}
              onSelectEmployee={handleSelectEmployee}
            />
          )}
          {currentTab === 'employee-detail' && (
            <EmployeeDetailPage
              employeeId={selectedEmployeeId}
              onNavigate={handleNavigate}
            />
          )}
          {currentTab === 'attendance' && <AttendancePage />}
          {currentTab === 'work-logs' && <WorkLogsPage onNavigate={handleNavigate} />}
          {currentTab === 'locations' && <LocationsPage onNavigate={handleNavigate} />}
          {currentTab === 'salary' && <SalaryPage />}
          {currentTab === 'reports' && <ReportsPage />}
          {currentTab === 'settings' && <SettingsPage />}
        </main>

        {/* Bottom Navigation for Mobile */}
        <MobileNav currentTab={currentTab} onNavigate={handleNavigate} />
      </div>
    </div>
  );
}
