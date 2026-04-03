import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import Navbar from '../components/Navbar';
import { stockAPI } from '../services/api';

const COLORS = { POSITIVE: '#00ff88', NEGATIVE: '#ff4444', NEUTRAL: '#ffaa00' };

export default function AnalysisPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const res = await stockAPI.getAnalysis(id);
        setData(res.data);
      } catch (err) {
        setError('Failed to load analysis');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalysis();
  }, [id]);

  if (loading) {
    return (<div className="min-h-screen" style={{ backgroundColor: '#0a0f0a' }}><Navbar /><div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#00ff88', borderTopColor: 'transparent' }}></div></div></div>);
  }

  if (error || !data) {
    return (<div className="min-h-screen" style={{ backgroundColor: '#0a0f0a' }}><Navbar /><div className="text-center py-20"><p style={{ color: '#ff4444' }}>{error || 'Analysis not found'}</p><button onClick={() => navigate('/dashboard')} className="mt-4 px-4 py-2 rounded font-mono" style={{ border: '1px solid #00ff88', color: '#00ff88' }}>Back to Dashboard</button></div></div>);
  }

  const getMoodColor = (score) => { if (score >= 61) return '#00ff88'; if (score >= 31) return '#ffaa00'; return '#ff4444'; };
  const getMoodLabel = (score) => { if (score >= 61) return 'BULLISH'; if (score >= 31) return 'NEUTRAL'; return 'BEARISH'; };

  const pieData = data.sentimentSummary ? [
    { name: 'Positive', value: data.sentimentSummary.positiveCount || 0 },
    { name: 'Negative', value: data.sentimentSummary.negativeCount || 0 },
    { name: 'Neutral', value: data.sentimentSummary.neutralCount || 0 },
  ].filter(d => d.value > 0) : [];

  const barData = (data.articles || []).map((a, i) => ({
    name: "Art " + (i + 1),
    score: a.sentimentScore || 0,
    sentiment: a.sentiment,
    title: (a.title || '').substring(0, 40) + '...',
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (<div className="p-3 rounded-lg text-sm" style={{ backgroundColor: '#111811', border: '1px solid #1a2e1a' }}><p className="font-bold mb-1" style={{ color: '#fff' }}>{d.title || d.name}</p><p style={{ color: COLORS[d.sentiment] || '#a0a0a0' }}>Score: {d.score || d.value}</p></div>);
    }
    return null;
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0a0f0a' }}>
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6 animate-fade-in">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/dashboard')} className="font-mono text-sm px-3 py-1 rounded" style={{ border: '1px solid #1a2e1a', color: '#a0a0a0' }}>BACK</button>
            <h1 className="text-2xl font-bold font-mono" style={{ color: '#00ff88' }}>{data.stockSymbol}</h1>
            <span className="text-xs font-mono" style={{ color: '#a0a0a0' }}>{data.createdAt ? new Date(data.createdAt).toLocaleString() : ''}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="rounded-lg p-6 text-center glow-pulse animate-fade-in" style={{ backgroundColor: '#111811', border: '1px solid ' + getMoodColor(data.marketMoodScore) + '40' }}>
            <div className="text-xs font-mono mb-2" style={{ color: '#a0a0a0' }}>MARKET MOOD SCORE</div>
            <div className="text-6xl font-bold font-mono" style={{ color: getMoodColor(data.marketMoodScore) }}>{data.marketMoodScore}</div>
            <div className="text-sm font-mono mt-2 font-bold" style={{ color: getMoodColor(data.marketMoodScore) }}>{getMoodLabel(data.marketMoodScore)}</div>
          </div>
          <div className="rounded-lg p-6 text-center animate-fade-in" style={{ backgroundColor: '#111811', border: '1px solid #1a2e1a' }}>
            <div className="text-xs font-mono mb-2" style={{ color: '#a0a0a0' }}>OVERALL SENTIMENT</div>
            <div className="text-3xl font-bold font-mono mt-4" style={{ color: getMoodColor(data.marketMoodScore) }}>{data.overallSentiment}</div>
            <div className="text-xs mt-4" style={{ color: '#a0a0a0' }}>Based on {data.articles?.length || 0} articles analyzed</div>
          </div>
          <div className="rounded-lg p-6 animate-fade-in" style={{ backgroundColor: '#111811', border: '1px solid #1a2e1a' }}>
            <div className="text-xs font-mono mb-3" style={{ color: '#a0a0a0' }}>SENTIMENT BREAKDOWN</div>
            {data.sentimentSummary && (<div className="space-y-2 text-sm">
              <div className="flex justify-between"><span style={{ color: '#00ff88' }}>Positive</span><span className="font-mono font-bold" style={{ color: '#00ff88' }}>{data.sentimentSummary.positiveCount}</span></div>
              <div className="flex justify-between"><span style={{ color: '#ff4444' }}>Negative</span><span className="font-mono font-bold" style={{ color: '#ff4444' }}>{data.sentimentSummary.negativeCount}</span></div>
              <div className="flex justify-between"><span style={{ color: '#ffaa00' }}>Neutral</span><span className="font-mono font-bold" style={{ color: '#ffaa00' }}>{data.sentimentSummary.neutralCount}</span></div>
            </div>)}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {pieData.length > 0 && (<div className="rounded-lg p-6 animate-fade-in" style={{ backgroundColor: '#111811', border: '1px solid #1a2e1a' }}>
            <h3 className="text-sm font-mono mb-4" style={{ color: '#a0a0a0' }}>SENTIMENT DISTRIBUTION</h3>
            <ResponsiveContainer width="100%" height={250}><PieChart><Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">{pieData.map((entry, i) => (<Cell key={i} fill={COLORS[entry.name.toUpperCase()] || '#a0a0a0'} />))}</Pie><Tooltip content={<CustomTooltip />} /><Legend formatter={(value) => <span style={{ color: '#a0a0a0', fontSize: '12px' }}>{value}</span>} /></PieChart></ResponsiveContainer>
          </div>)}
          {barData.length > 0 && (<div className="rounded-lg p-6 animate-fade-in" style={{ backgroundColor: '#111811', border: '1px solid #1a2e1a' }}>
            <h3 className="text-sm font-mono mb-4" style={{ color: '#a0a0a0' }}>ARTICLE SENTIMENT SCORES</h3>
            <ResponsiveContainer width="100%" height={250}><BarChart data={barData}><XAxis dataKey="name" tick={{ fill: '#a0a0a0', fontSize: 11 }} /><YAxis domain={[0, 100]} tick={{ fill: '#a0a0a0', fontSize: 11 }} /><Tooltip content={<CustomTooltip />} /><Bar dataKey="score" radius={[4, 4, 0, 0]}>{barData.map((entry, i) => (<Cell key={i} fill={COLORS[entry.sentiment] || '#a0a0a0'} />))}</Bar></BarChart></ResponsiveContainer>
          </div>)}
        </div>

        {data.sentimentSummary && (<div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="rounded-lg p-6 animate-fade-in" style={{ backgroundColor: '#111811', border: '1px solid rgba(255,68,68,0.3)' }}>
            <div className="flex items-center gap-2 mb-3"><span style={{ color: '#ff4444' }}>&#9888;</span><h3 className="text-sm font-mono font-bold" style={{ color: '#ff4444' }}>TOP RISK</h3></div>
            <p className="text-sm" style={{ color: '#c0c0c0' }}>{data.sentimentSummary.topRisk}</p>
          </div>
          <div className="rounded-lg p-6 animate-fade-in" style={{ backgroundColor: '#111811', border: '1px solid rgba(0,255,136,0.3)' }}>
            <div className="flex items-center gap-2 mb-3"><span style={{ color: '#00ff88' }}>&#9650;</span><h3 className="text-sm font-mono font-bold" style={{ color: '#00ff88' }}>TOP OPPORTUNITY</h3></div>
            <p className="text-sm" style={{ color: '#c0c0c0' }}>{data.sentimentSummary.topOpportunity}</p>
          </div>
        </div>)}

        {data.aiReport && (<div className="rounded-lg p-6 mb-6 animate-fade-in" style={{ backgroundColor: '#111811', border: '1px solid #1a2e1a' }}>
          <div className="flex items-center gap-2 mb-4"><span className="font-mono" style={{ color: '#00ff88' }}>{'>'}</span><h3 className="text-sm font-mono font-bold" style={{ color: '#a0a0a0' }}>AI INVESTOR BRIEF</h3></div>
          <div className="report-content"><ReactMarkdown>{data.aiReport}</ReactMarkdown></div>
        </div>)}

        {data.articles && data.articles.length > 0 && (<div className="animate-fade-in">
          <div className="flex items-center gap-2 mb-4"><span className="font-mono" style={{ color: '#00ff88' }}>{'>'}</span><h3 className="text-sm font-mono font-bold" style={{ color: '#a0a0a0' }}>ANALYZED ARTICLES</h3><span className="text-xs font-mono px-2 py-0.5 rounded" style={{ backgroundColor: 'rgba(0,255,136,0.1)', color: '#00ff88' }}>{data.articles.length}</span></div>
          <div className="grid gap-3">{data.articles.map((article, i) => (
            <div key={i} className="rounded-lg p-5" style={{ backgroundColor: '#111811', border: '1px solid #1a2e1a' }}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h4 className="font-bold text-sm mb-2">{article.title}</h4>
                  <p className="text-xs mb-3" style={{ color: '#a0a0a0' }}>{article.content?.substring(0, 200)}...</p>
                  {article.sentimentReason && (<p className="text-xs italic" style={{ color: '#c0c0c0' }}>AI: "{article.sentimentReason}"</p>)}
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-xs px-2 py-1 rounded font-mono font-bold mb-1" style={{ backgroundColor: (COLORS[article.sentiment] || '#a0a0a0') + '15', color: COLORS[article.sentiment], border: '1px solid ' + (COLORS[article.sentiment] || '#a0a0a0') + '40' }}>{article.sentiment}</div>
                  <div className="text-lg font-bold font-mono" style={{ color: COLORS[article.sentiment] }}>{article.sentimentScore}</div>
                </div>
              </div>
              {article.url && (<a href={article.url} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-xs font-mono hover:underline" style={{ color: '#00ff88' }}>Read source</a>)}
            </div>
          ))}</div>
        </div>)}
      </div>
    </div>
  );
}
