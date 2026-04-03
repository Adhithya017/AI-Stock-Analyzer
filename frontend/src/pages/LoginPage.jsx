import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authAPI.login({ email, password });
      if (res.data.token) {
        login(res.data.token, { name: res.data.name, email: res.data.email });
        navigate('/dashboard');
      } else {
        setError('Invalid credentials');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#0a0f0a' }}>
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold font-mono mb-2" style={{ color: '#00ff88' }}>$ STOCK ANALYZER</h1>
          <p className="text-sm" style={{ color: '#a0a0a0' }}>AI-Powered Market Intelligence Terminal</p>
        </div>

        <div className="rounded-lg p-8" style={{ backgroundColor: '#111811', border: '1px solid #1a2e1a' }}>
          <h2 className="text-xl font-bold mb-6 text-center">Sign In</h2>

          {error && (
            <div className="mb-4 p-3 rounded text-sm" style={{ backgroundColor: 'rgba(255,68,68,0.1)', border: '1px solid rgba(255,68,68,0.3)', color: '#ff4444' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm mb-1 font-mono" style={{ color: '#a0a0a0' }}>EMAIL</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded text-white outline-none focus:ring-1 transition-all"
                style={{ backgroundColor: '#0a0f0a', border: '1px solid #1a2e1a', focusRingColor: '#00ff88' }}
                placeholder="trader@market.com"
              />
            </div>
            <div>
              <label className="block text-sm mb-1 font-mono" style={{ color: '#a0a0a0' }}>PASSWORD</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded text-white outline-none focus:ring-1 transition-all"
                style={{ backgroundColor: '#0a0f0a', border: '1px solid #1a2e1a' }}
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded font-bold font-mono transition-all hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: '#00ff88', color: '#0a0f0a' }}
            >
              {loading ? 'AUTHENTICATING...' : 'LOGIN →'}
            </button>
          </form>

          <p className="text-center mt-6 text-sm" style={{ color: '#a0a0a0' }}>
            New trader?{' '}
            <Link to="/register" className="font-bold hover:underline" style={{ color: '#00ff88' }}>
              Create Account
            </Link>
          </p>
        </div>

        <div className="text-center mt-4 font-mono text-xs" style={{ color: '#1a2e1a' }}>
          ▓▓▓ SECURE CONNECTION ▓▓▓
        </div>
      </div>
    </div>
  );
}
