import { useState, useEffect } from "react";
import axios from "axios";
import { useTheme } from "../context/ThemeContext";
import StatCard from "../components/StatCard";
import {
  TrendingUp, TrendingDown, DollarSign, Activity,
  Bitcoin, Zap, RefreshCw, AlertTriangle, Target,
  BarChart2, Globe
} from "lucide-react";

const FEAR_COLORS = {
  "Extreme Fear": "#FF4444",
  "Fear": "#FF8C00",
  "Neutral": "#FFD700",
  "Greed": "#00FF88",
  "Extreme Greed": "#00D4FF",
};

export default function DashboardPage() {
  const { isDark } = useTheme();
  const [data, setData] = useState(null);
  const [briefing, setBriefing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [briefingLoading, setBriefingLoading] = useState(false);

  const bg = isDark ? "bg-dark-700" : "bg-white";
  const border = isDark ? "border-dark-300" : "border-light-500";
  const text = isDark ? "text-white" : "text-dark-700";
  const sub = isDark ? "text-gray-400" : "text-gray-500";

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:8000/api/market/dashboard");
      setData(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchBriefing = async () => {
    setBriefingLoading(true);
    try {
      const res = await axios.get("http://localhost:8000/api/market/briefing");
      setBriefing(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setBriefingLoading(false);
    }
  };

  const fearColor = FEAR_COLORS[data?.fear_greed?.classification] || "#FFD700";
  const fearValue = data?.fear_greed?.value || 50;

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-2xl font-black ${text}`}>
            Market <span className="gradient-text">Dashboard</span>
          </h1>
          <p className={`text-sm ${sub} mt-1`}>
            Real-time crypto market intelligence
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchBriefing}
            disabled={briefingLoading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold
              bg-gradient-to-r from-brand-purple to-brand-pink text-white
              hover:opacity-90 transition-all"
          >
            <Zap size={14} />
            {briefingLoading ? "Loading..." : "AI Briefing"}
          </button>
          <button
            onClick={fetchData}
            className={`p-2 rounded-xl ${isDark ? "bg-dark-500 hover:bg-dark-400" : "bg-light-700 hover:bg-light-600"} transition-all`}
          >
            <RefreshCw size={16} className={loading ? "animate-spin text-brand-purple" : sub} />
          </button>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="disclaimer">
        ⚠️ NEXUS TRADE AI is for educational purposes only. Nothing here constitutes financial advice. Always do your own research. Never invest more than you can afford to lose.
      </div>

      {/* Stats Grid */}
      {loading ? (
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className={`h-32 rounded-2xl ${isDark ? "bg-dark-500" : "bg-light-700"} animate-pulse`} />
          ))}
        </div>
      ) : data && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Market Cap"
            value={`$${(data.market_data?.total_market_cap_usd / 1e12).toFixed(2)}T`}
            subtitle="Global crypto market"
            icon={Globe}
            color="#00D4FF"
            trend={data.market_data?.market_cap_change_24h}
          />
          <StatCard
            title="24h Volume"
            value={`$${(data.market_data?.total_volume_usd / 1e9).toFixed(1)}B`}
            subtitle="Trading activity"
            icon={Activity}
            color="#6C63FF"
          />
          <StatCard
            title="BTC Dominance"
            value={`${data.market_data?.btc_dominance?.toFixed(1)}%`}
            subtitle="Bitcoin market share"
            icon={Bitcoin}
            color="#FF8C00"
          />
          <StatCard
            title="Fear & Greed"
            value={`${fearValue}/100`}
            subtitle={data.fear_greed?.classification}
            icon={Target}
            color={fearColor}
          />
        </div>
      )}

      {/* Fear & Greed Gauge + AI Briefing */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Fear & Greed Visual */}
        {data && (
          <div className={`rounded-2xl p-6 ${isDark ? "glass" : "glass-light"} border ${border}`}>
            <h3 className={`font-bold text-lg mb-4 ${text}`}>
              📊 Fear & Greed Index
            </h3>
            <div className="flex flex-col items-center">
              <div className="relative w-48 h-24 mb-4">
                <svg viewBox="0 0 200 100" className="w-full">
                  <defs>
                    <linearGradient id="gauge" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#FF4444" />
                      <stop offset="25%" stopColor="#FF8C00" />
                      <stop offset="50%" stopColor="#FFD700" />
                      <stop offset="75%" stopColor="#00FF88" />
                      <stop offset="100%" stopColor="#00D4FF" />
                    </linearGradient>
                  </defs>
                  <path d="M 10 90 A 90 90 0 0 1 190 90" fill="none" stroke="#2A2A4A" strokeWidth="16" strokeLinecap="round"/>
                  <path d="M 10 90 A 90 90 0 0 1 190 90" fill="none" stroke="url(#gauge)" strokeWidth="16" strokeLinecap="round"
                    strokeDasharray={`${(fearValue / 100) * 283} 283`}/>
                  <text x="100" y="85" textAnchor="middle" fill={fearColor} fontSize="28" fontWeight="bold">
                    {fearValue}
                  </text>
                </svg>
              </div>
              <span className="text-2xl font-black" style={{ color: fearColor }}>
                {data.fear_greed?.classification}
              </span>
              <p className={`text-sm ${sub} mt-2 text-center`}>
                Market emotion indicator — 0 is extreme fear, 100 is extreme greed
              </p>
            </div>
          </div>
        )}

        {/* AI Briefing */}
        <div className={`rounded-2xl p-6 ${isDark ? "glass" : "glass-light"} border ${border}`}>
          <h3 className={`font-bold text-lg mb-4 ${text}`}>
            🤖 AI Market Briefing
          </h3>
          {briefingLoading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className={`h-4 rounded ${isDark ? "bg-dark-400" : "bg-light-500"} animate-pulse`} style={{ width: `${70 + i * 10}%` }} />
              ))}
            </div>
          ) : briefing ? (
            <div className="space-y-3 animate-fade-in">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{briefing.sentiment_emoji}</span>
                <p className={`font-bold ${text}`}>{briefing.headline}</p>
              </div>
              <p className={`text-sm ${sub} leading-relaxed`}>{briefing.summary}</p>
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3">
                  <p className="text-green-400 text-xs font-bold mb-1">💡 Today's Advice</p>
                  <p className="text-green-300 text-xs">{briefing.trading_advice}</p>
                </div>
                <div className="bg-brand-purple/10 border border-brand-purple/20 rounded-xl p-3">
                  <p className="text-brand-purple text-xs font-bold mb-1">📍 Key Levels</p>
                  <p className={`text-xs ${sub}`}>{briefing.key_levels_to_watch}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-32 gap-3">
              <Zap size={32} className="text-brand-purple opacity-40" />
              <p className={`text-sm ${sub}`}>Click "AI Briefing" to get today's market analysis</p>
            </div>
          )}
        </div>
      </div>

      {/* Top Coins Table */}
      {data?.top_coins && (
        <div className={`rounded-2xl ${isDark ? "glass" : "glass-light"} border ${border} overflow-hidden`}>
          <div className={`px-6 py-4 border-b ${border} flex items-center justify-between`}>
            <h3 className={`font-bold ${text}`}>🏆 Top Cryptocurrencies</h3>
            <span className={`text-xs ${sub}`}>By Market Cap</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={`text-xs ${sub} border-b ${border}`}>
                  {["#", "Name", "Price", "24h Change", "7d Change", "Market Cap", "Volume"].map(h => (
                    <th key={h} className="px-6 py-3 text-left font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.top_coins.map((coin, i) => (
                  <tr key={i} className={`border-b ${border} hover:bg-white/5 transition-colors`}>
                    <td className={`px-6 py-4 text-sm ${sub}`}>{coin.rank}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={coin.image} alt={coin.name} className="w-7 h-7 rounded-full" onError={e => e.target.style.display="none"} />
                        <div>
                          <p className={`text-sm font-bold ${text}`}>{coin.name}</p>
                          <p className={`text-xs ${sub}`}>{coin.symbol}</p>
                        </div>
                      </div>
                    </td>
                    <td className={`px-6 py-4 text-sm font-semibold ${text}`}>
                      ${coin.price?.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                    </td>
                    <td className={`px-6 py-4 text-sm font-bold ${coin.change_24h >= 0 ? "text-green-400" : "text-red-400"}`}>
                      {coin.change_24h >= 0 ? "▲" : "▼"} {Math.abs(coin.change_24h || 0).toFixed(2)}%
                    </td>
                    <td className={`px-6 py-4 text-sm font-bold ${(coin.change_7d || 0) >= 0 ? "text-green-400" : "text-red-400"}`}>
                      {(coin.change_7d || 0) >= 0 ? "▲" : "▼"} {Math.abs(coin.change_7d || 0).toFixed(2)}%
                    </td>
                    <td className={`px-6 py-4 text-sm ${sub}`}>
                      ${(coin.market_cap / 1e9).toFixed(2)}B
                    </td>
                    <td className={`px-6 py-4 text-sm ${sub}`}>
                      ${(coin.volume_24h / 1e9).toFixed(2)}B
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}