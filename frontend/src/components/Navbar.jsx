import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="border-b px-6 py-4 flex items-center justify-between" style={{ backgroundColor: '#111811', borderColor: '#1a2e1a' }}>
      <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/dashboard')}>
        <span className="text-xl font-bold font-mono" style={{ color: '#00ff88' }}>$</span>
        <span className="text-lg font-bold tracking-wider">STOCK ANALYZER</span>
        <span className="text-xs px-2 py-0.5 rounded font-mono" style={{ backgroundColor: 'rgba(0,255,136,0.1)', color: '#00ff88', border: '1px solid rgba(0,255,136,0.3)' }}>AI</span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-sm" style={{ color: '#a0a0a0' }}>
          <span className="font-mono" style={{ color: '#00ff88' }}>@</span> {user?.name || 'User'}
        </span>
        <button
          onClick={handleLogout}
          className="text-sm px-4 py-1.5 rounded font-mono transition-all hover:opacity-80"
          style={{ border: '1px solid #ff4444', color: '#ff4444' }}
        >
          LOGOUT
        </button>
      </div>
    </nav>
  );
}
