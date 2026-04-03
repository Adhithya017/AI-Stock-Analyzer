import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const res = await authAPI.register({ name, email, password });
      if (res.data.token) {
        login(res.data.token, { name: res.data.name, email: res.data.email });
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Try a different email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#0a0f0a' }}>
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold font-mono mb-2" style={{ color: '#00ff88' }}>$ STOCK ANALYZER</h1>
          <p className="text-sm" style={{ color: '#a0a0a0' }}>Create Your Trading Terminal Account</p>
        </div>

        <div className="rounded-lg p-8" style={{ backgroundColor: '#111811', border: '1px solid #1a2e1a' }}>
          <h2 className="text-xl font-bold mb-6 text-center">Register</h2>

          {error && (
            <div className="mb-4 p-3 rounded text-sm" style={{ backgroundColor: 'rgba(255,68,68,0.1)', border: '1px solid rgba(255,68,68,0.3)', color: '#ff4444' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm mb-1 font-mono" style={{ color: '#a0a0a0' }}>NAME</label>
              <input
                type="text" value={name} onChange={(e) => setName(e.target.value)} required
                className="w-full px-4 py-3 rounded text-white outline-none focus:ring-1 transition-all"
                style={{ backgroundColor: '#0a0f0a', border: '1px solid #1a2e1a' }}
                placeholder="John Doe"
              />
            </div>
            <div>
              <label className="block text-sm mb-1 font-mono" style={{ color: '#a0a0a0' }}>EMAIL</label>
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                className="w-full px-4 py-3 rounded text-white outline-none focus:ring-1 transition-all"
                style={{ backgroundColor: '#0a0f0a', border: '1px solid #1a2e1a' }}
                placeholder="trader@market.com"
              />
            </div>
            <div>
              <label className="block text-sm mb-1 font-mono" style={{ color: '#a0a0a0' }}>PASSWORD</label>
              <input
                type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
                className="w-full px-4 py-3 rounded text-white outline-none focus:ring-1 transition-all"
                style={{ backgroundColor: '#0a0f0a', border: '1px solid #1a2e1a' }}
                placeholder="Min 6 characters"
              />
            </div>
            <button
              type="submit" disabled={loading}
              className="w-full py-3 rounded font-bold font-mono transition-all hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: '#00ff88', color: '#0a0f0a' }}
            >
              {loading ? 'CREATING ACCOUNT...' : 'REGISTER →'}
            </button>
          </form>

          <p className="text-center mt-6 text-sm" style={{ color: '#a0a0a0' }}>
            Already have an account?{' '}
            <Link to="/login" className="font-bold hover:underline" style={{ color: '#00ff88' }}>Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
