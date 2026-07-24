import React, { useState } from 'react';
import { S } from '../components/Shared';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useAuthStore(s => s.login);
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setLoading(true);
    
    // Simulate network delay for premium feel
    setTimeout(() => {
      login(email);
      setLoading(false);
      navigate('/');
    }, 800);
  };

  return (
    <div style={{ ...S.hero, paddingTop: '10vh' }}>
      <div style={{
        width: '100%', maxWidth: '420px',
        padding: '2.5rem',
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '24px',
        backdropFilter: 'blur(20px)',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '0.5rem' }}>
            Welcome Back
          </div>
          <p style={{ color: '#9ca3af', fontSize: '0.95rem' }}>
            Sign in to access your saved master prompts.
          </p>
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: '#d1d5db', marginBottom: '0.5rem', fontWeight: 500 }}>
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="glass-input"
              style={{
                width: '100%', padding: '0.875rem 1rem',
                borderRadius: '12px', color: '#fff', fontSize: '1rem', boxSizing: 'border-box'
              }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: '#d1d5db', marginBottom: '0.5rem', fontWeight: 500 }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="glass-input"
              style={{
                width: '100%', padding: '0.875rem 1rem',
                borderRadius: '12px', color: '#fff', fontSize: '1rem', boxSizing: 'border-box'
              }}
            />
          </div>

          <button type="submit" disabled={loading} style={{ ...S.btn(loading), marginTop: '1rem' }}>
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
