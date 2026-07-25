import React from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import { S } from './components/Shared';
import { useAuthStore } from './store/authStore';

import GeneratorPage from './pages/GeneratorPage';
import DashboardPage from './pages/DashboardPage';
import HistoryPage from './pages/HistoryPage';
import LoginPage from './pages/LoginPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const user = useAuthStore(s => s.user);
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function NavBar() {
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);
  const navigate = useNavigate();

  return (
    <nav style={S.nav}>
      <Link to="/" style={{ ...S.logo, fontSize: '1.75rem' }}>
        <img 
          src="/logo.jpeg" 
          alt="icon" 
          style={{ width: '44px', height: '44px', borderRadius: '10px', objectFit: 'cover' }} 
        />
        <span>IShow<span style={{ color: '#6366f1' }}>Pro</span>mpt</span>
      </Link>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <span style={S.badge}>15-section · production-grade</span>
        
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Link to="/history" style={{ color: '#d1d5db', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500, transition: 'color 0.2s' }}>
              History
            </Link>
            <button 
              onClick={() => { logout(); navigate('/login'); }}
              style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: '0.9rem', padding: 0 }}
            >
              Logout
            </button>
          </div>
        ) : (
          <Link to="/login" style={{ color: '#6366f1', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 600 }}>
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div style={S.page}>
        {/* Background video stays mounted globally */}
        <video
          autoPlay muted loop playsInline
          style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            width: '100vh',
            height: '100vw',
            objectFit: 'cover',
            transform: 'translate(-50%, -50%) rotate(-90deg)',
            zIndex: -2,
            opacity: 0.7,
            pointerEvents: 'none'
          }}
        >
          <source src="/bg-video.mp4" type="video/mp4" />
        </video>
        {/* Tinted overlay */}
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(11, 14, 20, 0.4)', zIndex: -1, pointerEvents: 'none' }} />

        <NavBar />

        <Routes>
          <Route path="/" element={<ProtectedRoute><GeneratorPage /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
