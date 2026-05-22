import { useState } from "react";
import axios from "axios";
import { useTheme } from "../context/ThemeContext";
import {
  Search, Shield, AlertTriangle, CheckCircle,
  XCircle, ExternalLink, Zap, RefreshCw, Filter
} from "lucide-react";

const CHAINS = [
  { value: "solana", label: "☀️ Solana" },
  { value: "ethereum", label: "⟠ Ethereum" },
  { value: "bsc", label: "🟡 BSC" },
  { value: "base", label: "🔵 Base" },
];

const RISK_CONFIG = {
  "SAFE": { color: "#00FF88", bg: "bg-green-500/10", border: "border-green-500/30", icon: CheckCircle },
  "MODERATE": { color: "#FFD700", bg: "bg-yellow-500/10", border: "border-yellow-500/30", icon: AlertTriangle },
  "HIGH RISK": { color: "#FF8C00", bg: "bg-orange-500/10", border: "border-orange-500/30", icon: AlertTriangle },
  "EXTREME RISK": { color: "#FF4444", bg: "bg-red-500/10", border: "border-red-500/30", icon: XCircle },
};

const RECOMMEND_COLORS = {
  "BUY": "text-green-400 bg-green-500/10 border-green-500/30",
  "AVOID": "text-red-400 bg-red-500/10 border-red-500/30",
  "RESEARCH MORE": "text-yellow-400 bg-yellow-500/10 border-yellow-500/30",
};

export default function ScannerPage() {
  const { isDark } = useTheme();
  const [chain, setChain] = useState("solana");
  const [coins, setCoins] = useState([]);
  const [selectedCoin, setSelectedCoin] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [alertSent, setAlertSent] = useState(false);

  const text = isDark ? "text-white" : "text-dark-700";
  const sub = isDark ? "text-gray-400" : "text-gray-500";
  const border = isDark ? "border-dark-300" : "border-light-500";
  const cardBg = isDark ? "glass" : "glass-light";

  const scanCoins = async () => {
    setLoading(true);
    setSelectedCoin(null);
    setAnalysis(null);
    try {
      const res = await axios.get(`http://localhost:8000/api/coins/scan?chain=${chain}`);
      setCoins(res.data.coins || []);
    } catch (e) {
      alert("Scan failed. Make sure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const analyzeCoinn = async (coin) => {
    setSelectedCoin(coin);
    setAnalyzing(true);
    setAnalysis(null);
    try {
      const res = await axios.post("http://localhost:8000/api/coins/analyze", coin);
      setAnalysis(res.data);
    } catch (e) {
      alert("Analysis failed.");
    } finally {
      setAnalyzing(false);
    }
  };

  const sendDiscordAlert = async () => {
    if (!selectedCoin || !analysis) return;
    try {
      await axios.post("http://localhost:8000/api/alerts/discord", {
        coin_name: selectedCoin.name,
        safety_score: analysis.safety_score,
        price_usd: selectedCoin.price_usd,
        url: selectedCoin.url
      });
      setAlertSent(true);
      setTimeout(() => setAlertSent(false), 3000);
    } catch {
      alert("Discord alert failed. Check your webhook URL.");
    }
  };

  const searchCoins = async () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:8000/api/coins/search?q=${searchQuery}`);
      setCoins(res.data.results || []);
    } catch {
      alert("Search failed.");
    } finally {
      setLoading(false);
    }
  };

  const riskConfig = analysis ? (RISK_CONFIG[analysis.risk_level] || RISK_CONFIG["MODERATE"]) : null;
  const RiskIcon = riskConfig?.icon || AlertTriangle;

  return (
    <div className="h-full flex flex-col overflow-hidden">

      {/* Header */}
      <div className={`px-6 py-4 border-b ${border} flex-shrink-0`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className={`text-xl font-black ${text}`}>
              🔍 Meme Coin <span className="gradient-text">Scanner</span>
            </h1>
            <p className={`text-xs ${sub} mt-1`}>
              AI-powered rug pull detection and safety scoring
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-3 flex-wrap">
          {/* Chain selector */}
          <div className="flex gap-2">
            {CHAINS.map(c => (
              <button
                key={c.value}
                onClick={() => setChain(c.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  chain === c.value
                    ? "bg-gradient-to-r from-brand-purple to-brand-pink text-white"
                    : isDark ? "bg-dark-500 text-gray-400 hover:bg-dark-400" : "bg-light-700 text-gray-500 hover:bg-light-600"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="flex gap-2 flex-1">
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => e.key === "Enter" && searchCoins()}
              placeholder="Search token name or address..."
              className={`flex-1 text-xs px-3 py-1.5 rounded-xl outline-none
                ${isDark ? "bg-dark-500 border-dark-300 text-white placeholder-gray-600" : "bg-light-700 border-light-500 text-dark-700 placeholder-gray-400"}
                border`}
            />
            <button
              onClick={searchCoins}
              className="px-3 py-1.5 rounded-xl bg-brand-cyan/20 text-brand-cyan border border-brand-cyan/30 text-xs hover:bg-brand-cyan/30 transition-all"
            >
              <Search size={14} />
            </button>
          </div>

          <button
            onClick={scanCoins}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-bold
              bg-gradient-to-r from-brand-green/80 to-brand-cyan/80 text-dark-800
              hover:opacity-90 transition-all disabled:opacity-50"
          >
            <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
            {loading ? "Scanning..." : "Live Scan"}
          </button>
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 flex overflow-hidden">

        {/* Coin List */}
        <div className={`${selectedCoin ? "w-1/2" : "w-full"} border-r ${border} overflow-y-auto transition-all duration-300`}>
          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(8)].map((_, i) => (
                <div key={i} className={`h-20 rounded-xl ${isDark ? "bg-dark-500" : "bg-light-700"} animate-pulse`} />
              ))}
            </div>
          ) : coins.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 p-8">
              <div className="text-6xl animate-float">🔍</div>
              <p className={`text-lg font-bold ${text}`}>Ready to Scan</p>
              <p className={`text-sm ${sub} text-center`}>
                Click "Live Scan" to find new tokens on {chain}
              </p>
            </div>
          ) : (
            <div className="p-4 space-y-2">
              <p className={`text-xs ${sub} mb-3`}>{coins.length} tokens found</p>
              {coins.map((coin, i) => (
                <div
                  key={i}
                  onClick={() => analyzeCoinn(coin)}
                  className={`
                    rounded-xl p-4 cursor-pointer transition-all duration-200 card-hover
                    ${selectedCoin?.address === coin.address
                      ? `border border-brand-purple/50 ${isDark ? "bg-brand-purple/10" : "bg-brand-purple/5"}`
                      : `${isDark ? "glass hover:bg-white/5" : "glass-light hover:bg-brand-purple/5"} border ${border}`
                    }
                  `}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-purple to-brand-pink flex items-center justify-center text-xs font-black text-white">
                        {coin.symbol?.charAt(0) || "?"}
                      </div>
                      <div>
                        <p className={`text-sm font-bold ${text}`}>{coin.name}</p>
                        <p className={`text-xs ${sub}`}>{coin.symbol}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-bold ${text}`}>
                        ${coin.price_usd?.toFixed(8) || "0"}
                      </p>
                      <p className={`text-xs ${coin.price_change_24h >= 0 ? "text-green-400" : "text-red-400"}`}>
                        {coin.price_change_24h >= 0 ? "▲" : "▼"} {Math.abs(coin.price_change_24h || 0).toFixed(2)}%
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3 text-xs">
                    <span className={sub}>
                      Vol: ${(coin.volume_24h / 1000).toFixed(1)}K
                    </span>
                    <span className={sub}>
                      Liq: ${(coin.liquidity / 1000).toFixed(1)}K
                    </span>
                    <span className={`capitalize ${sub}`}>{coin.dex}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Analysis Panel */}
        {selectedCoin && (
          <div className="w-1/2 overflow-y-auto p-5 space-y-4 animate-slide-up">

            {/* Coin Header */}
            <div className={`rounded-2xl p-5 ${isDark ? "glass" : "glass-light"} border ${border}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-purple to-brand-pink flex items-center justify-center text-xl font-black text-white">
                    {selectedCoin.symbol?.charAt(0)}
                  </div>
                  <div>
                    <p className={`font-black text-lg ${text}`}>{selectedCoin.name}</p>
                    <p className={`text-sm ${sub}`}>{selectedCoin.symbol} • {selectedCoin.chain}</p>
                  </div>
                </div>
                {selectedCoin.url && (
                  <a href={selectedCoin.url} target="_blank" rel="noreferrer"
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20 text-xs hover:bg-brand-cyan/20 transition-all">
                    DexScreener <ExternalLink size={10} />
                  </a>
                )}
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Price", value: `$${selectedCoin.price_usd?.toFixed(8) || "0"}` },
                  { label: "Volume 24h", value: `$${(selectedCoin.volume_24h / 1000).toFixed(1)}K` },
                  { label: "Liquidity", value: `$${(selectedCoin.liquidity / 1000).toFixed(1)}K` },
                ].map(item => (
                  <div key={item.label} className={`${isDark ? "bg-dark-500" : "bg-light-700"} rounded-xl p-3 text-center`}>
                    <p className={`text-xs ${sub} mb-1`}>{item.label}</p>
                    <p className={`text-sm font-bold ${text}`}>{item.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Analysis */}
            {analyzing ? (
              <div className={`rounded-2xl p-8 ${isDark ? "glass" : "glass-light"} border ${border} text-center`}>
                <div className="flex gap-2 justify-center mb-3">
                  {[0, 150, 300].map((d, i) => (
                    <div key={i} className="w-3 h-3 rounded-full bg-brand-purple animate-bounce"
                      style={{ animationDelay: `${d}ms` }} />
                  ))}
                </div>
                <p className={`text-sm font-semibold ${text}`}>
                  🤖 AI analyzing for rug pull signals...
                </p>
                <p className={`text-xs ${sub} mt-1`}>
                  Checking liquidity, volume, and on-chain patterns
                </p>
              </div>
            ) : analysis && riskConfig ? (
              <div className="space-y-4 animate-fade-in">

                {/* Safety Score */}
                <div className={`rounded-2xl p-5 ${riskConfig.bg} border ${riskConfig.border}`}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <RiskIcon size={20} style={{ color: riskConfig.color }} />
                      <span className="font-bold text-sm" style={{ color: riskConfig.color }}>
                        {analysis.risk_level}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-black" style={{ color: riskConfig.color }}>
                        {analysis.safety_score}
                      </p>
                      <p className={`text-xs ${sub}`}>Safety Score</p>
                    </div>
                  </div>

                  {/* Score Bar */}
                  <div className={`h-2 rounded-full ${isDark ? "bg-dark-400" : "bg-light-500"} mb-3`}>
                    <div
                      className="h-full rounded-full transition-all duration-1000"
                      style={{
                        width: `${analysis.safety_score}%`,
                        background: `linear-gradient(90deg, #FF4444, ${riskConfig.color})`
                      }}
                    />
                  </div>

                  <p className={`text-sm ${sub} italic`}>"{analysis.verdict}"</p>
                </div>

                {/* Recommendation */}
                <div className={`rounded-xl px-4 py-3 border text-center font-black text-sm
                  ${RECOMMEND_COLORS[analysis.recommendation] || "text-gray-400 bg-gray-500/10 border-gray-500/30"}`}>
                  Recommendation: {analysis.recommendation}
                </div>

                {/* Flags */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
                    <p className="text-green-400 text-xs font-bold mb-2">✅ Green Flags</p>
                    <ul className="space-y-1">
                      {analysis.green_flags?.map((f, i) => (
                        <li key={i} className="text-green-300 text-xs">{f}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                    <p className="text-red-400 text-xs font-bold mb-2">🚩 Red Flags</p>
                    <ul className="space-y-1">
                      {analysis.red_flags?.map((f, i) => (
                        <li key={i} className="text-red-300 text-xs">{f}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Details */}
                <div className={`rounded-xl p-4 ${isDark ? "glass" : "glass-light"} border ${border} space-y-2`}>
                  <div className="flex justify-between">
                    <span className={`text-xs ${sub}`}>Rug Pull Risk</span>
                    <span className="text-xs font-bold text-red-400">{analysis.rug_pull_probability}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={`text-xs ${sub}`}>Potential</span>
                    <span className="text-xs font-bold text-brand-cyan">{analysis.potential}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={`text-xs ${sub}`}>Liquidity</span>
                    <span className={`text-xs ${text}`}>{analysis.liquidity_assessment}</span>
                  </div>
                </div>

                <p className={`text-xs ${sub} leading-relaxed`}>{analysis.reasoning}</p>

                {/* Discord Alert */}
                <button
                  onClick={sendDiscordAlert}
                  className={`w-full py-3 rounded-xl text-sm font-bold transition-all ${
                    alertSent
                      ? "bg-green-500/20 text-green-400 border border-green-500/30"
                      : "bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90"
                  }`}
                >
                  {alertSent ? "✅ Discord Alert Sent!" : "🔔 Send Discord Alert"}
                </button>
              </div>
            ) : (
              <div className={`rounded-2xl p-8 ${isDark ? "glass" : "glass-light"} border ${border} text-center`}>
                <Shield size={32} className="text-brand-purple mx-auto mb-3 opacity-40" />
                <p className={`text-sm ${sub}`}>Click "Analyze" on any coin to get AI safety analysis</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}