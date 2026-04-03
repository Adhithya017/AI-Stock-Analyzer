import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { stockAPI } from '../services/api';

const LOADING_STEPS = [
  'Agent is fetching news...',
  'Analyzing sentiment...',
  'Generating report...',
];

export default function DashboardPage() {
  const [symbol, setSymbol] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    let interval;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev < LOADING_STEPS.length - 1 ? prev + 1 : prev));
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const fetchHistory = async () => {
    try {
      const res = await stockAPI.getHistory();
      setHistory(res.data);
    } catch (err) {
      console.error('Failed to fetch history');
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!symbol.trim()) return;
    setError('');
    setLoading(true);
    setLoadingStep(0);
    try {
      const res = await stockAPI.analyze(symbol.trim());
      navigate(`/analysis/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Analysis failed. Please try again.');
      setLoading(false);
    }
  };

  const getMoodColor = (score) => {
    if (score >= 61) return '#00ff88';
    if (score >= 31) return '#ffaa00';
    return '#ff4444';
  };

  const getSentimentLabel = (sentiment) => {
    const colors = { BULLISH: '#00ff88', NEUTRAL: '#ffaa00', BEARISH: '#ff4444' };
    return colors[sentiment] || '#a0a0a0';
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0a0f0a' }}>
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Search Section */}
        <div className="rounded-lg p-8 mb-8 animate-fade-in" style={{ backgroundColor: '#111811', border: '1px solid #1a2e1a' }}>
          <div className="flex items-center gap-2 mb-4">
            <span className="font-mono text-lg" style={{ color: '#00ff88' }}>{'>'}</span>
            <h2 className="text-xl font-bold">Analyze Stock</h2>
          </div>
          <p className="text-sm mb-6" style={{ color: '#a0a0a0' }}>
            Enter a stock symbol or company name to get AI-powered sentiment analysis
          </p>

          <form onSubmit={handleAnalyze} className="flex gap-3">
            <input
              type="text"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              placeholder="e.g. TESLA, APPLE, INFOSYS..."
              disabled={loading}
              className="flex-1 px-4 py-3 rounded font-mono text-white outline-none focus:ring-1 transition-all disabled:opacity-50"
              style={{ backgroundColor: '#0a0f0a', border: '1px solid #1a2e1a' }}
            />
            <button
              type="submit"
              disabled={loading || !symbol.trim()}
              className="px-8 py-3 rounded font-bold font-mono transition-all hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: '#00ff88', color: '#0a0f0a' }}
            >
              {loading ? '...' : 'ANALYZE'}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-3 rounded text-sm" style={{ backgroundColor: 'rgba(255,68,68,0.1)', border: '1px solid rgba(255,68,68,0.3)', color: '#ff4444' }}>
              {error}
            </div>
          )}

          {loading && (
            <div className="mt-6 p-4 rounded" style={{ backgroundColor: '#0a0f0a', border: '1px solid #1a2e1a' }}>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#00ff88', borderTopColor: 'transparent' }}></div>
                <span className="font-mono text-sm" style={{ color: '#00ff88' }}>
                  {LOADING_STEPS[loadingStep]}
                </span>
              </div>
              <div className="mt-3 flex gap-1">
                {LOADING_STEPS.map((_, i) => (
                  <div key={i} className="h-1 flex-1 rounded-full transition-all duration-500"
                    style={{ backgroundColor: i <= loadingStep ? '#00ff88' : '#1a2e1a' }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* History Section */}
        <div className="animate-fade-in">
          <div className="flex items-center gap-2 mb-4">
            <span className="font-mono" style={{ color: '#00ff88' }}>{'>'}</span>
            <h2 className="text-lg font-bold">Recent Analyses</h2>
            <span className="text-xs font-mono px-2 py-0.5 rounded" style={{ backgroundColor: 'rgba(0,255,136,0.1)', color: '#00ff88' }}>
              {history.length}
            </span>
          </div>

          {history.length === 0 ? (
            <div className="text-center py-12 rounded-lg" style={{ backgroundColor: '#111811', border: '1px solid #1a2e1a' }}>
              <p className="font-mono text-sm" style={{ color: '#a0a0a0' }}>No analyses yet. Start by searching a stock above.</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {history.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  onClick={() => navigate(`/analysis/${item.id}`)}
                  className="rounded-lg p-4 cursor-pointer transition-all hover:scale-[1.01]"
                  style={{ backgroundColor: '#111811', border: '1px solid #1a2e1a' }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className="text-lg font-bold font-mono" style={{ color: '#00ff88' }}>
                        {item.stockSymbol}
                      </span>
                      <span className="text-xs px-2 py-1 rounded font-mono font-bold"
                        style={{ backgroundColor: `${getSentimentLabel(item.overallSentiment)}15`, color: getSentimentLabel(item.overallSentiment), border: `1px solid ${getSentimentLabel(item.overallSentiment)}40` }}>
                        {item.overallSentiment}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-2xl font-bold font-mono" style={{ color: getMoodColor(item.marketMoodScore) }}>
                          {item.marketMoodScore}
                        </div>
                        <div className="text-xs" style={{ color: '#a0a0a0' }}>MOOD</div>
                      </div>
                      <span className="font-mono" style={{ color: '#1a2e1a' }}>→</span>
                    </div>
                  </div>
                  <div className="mt-2 text-xs font-mono" style={{ color: '#a0a0a0' }}>
                    {new Date(item.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
