import { useState } from "react";
import axios from "axios";
import { useTheme } from "../context/ThemeContext";
import { TrendingUp, TrendingDown, AlertTriangle, Zap, RefreshCw } from "lucide-react";

const SENTIMENT_COLORS = {
  "EXTREME FEAR": "#FF4444",
  "FEAR": "#FF8C00",
  "NEUTRAL": "#FFD700",
  "GREED": "#00FF88",
  "EXTREME GREED": "#00D4FF",
};

const TREND_COLORS = {
  "STRONG BULL": "#00FF88",
  "BULL": "#00D4FF",
  "SIDEWAYS": "#FFD700",
  "BEAR": "#FF8C00",
  "STRONG BEAR": "#FF4444",
};

export default function SentimentPage() {
  const { isDark } = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const text = isDark ? "text-white" : "text-dark-700";
  const sub = isDark ? "text-gray-400" : "text-gray-500";
  const border = isDark ? "border-dark-300" : "border-light-500";

  const fetchSentiment = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:8000/api/market/sentiment");
      setData(res.data);
    } catch {
      alert("Failed to fetch sentiment.");
    } finally {
      setLoading(false);
    }
  };

  const sentimentColor = data ? (SENTIMENT_COLORS[data.overall_sentiment] || "#FFD700") : "#6C63FF";
  const trendColor = data ? (TREND_COLORS[data.trend] || "#FFD700") : "#6C63FF";

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-xl font-black ${text}`}>
            📡 Sentiment <span className="gradient-text">Oracle</span>
          </h1>
          <p className={`text-xs ${sub} mt-1`}>
            AI market sentiment and manipulation detection
          </p>
        </div>
        <button
          onClick={fetchSentiment}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold
            bg-gradient-to-r from-brand-purple to-brand-pink text-white hover:opacity-90 transition-all"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          {loading ? "Analyzing..." : "Run Analysis"}
        </button>
      </div>

      {!data && !loading && (
        <div className={`rounded-2xl p-12 ${isDark ? "glass" : "glass-light"} border ${border} text-center`}>
          <div className="text-6xl mb-4 animate-float">📡</div>
          <p className={`text-lg font-bold ${text} mb-2`}>Market Sentiment Oracle</p>
          <p className={`text-sm ${sub} mb-6`}>
            AI analyzes global crypto market data to detect sentiment, manipulation, and trading opportunities
          </p>
          <button
            onClick={fetchSentiment}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-purple to-brand-pink text-white font-bold text-sm hover:opacity-90 transition-all"
          >
            ⚡ Analyze Market Now
          </button>
        </div>
      )}

      {loading && (
        <div className={`rounded-2xl p-12 ${isDark ? "glass" : "glass-light"} border ${border} text-center`}>
          <div className="flex gap-3 justify-center mb-4">
            {[0, 150, 300].map((d, i) => (
              <div key={i} className="w-4 h-4 rounded-full bg-brand-purple animate-bounce"
                style={{ animationDelay: `${d}ms` }} />
            ))}
          </div>
          <p className={`font-bold ${text}`}>AI is analyzing market sentiment...</p>
          <p className={`text-sm ${sub} mt-1`}>Scanning fear/greed, BTC dominance, and market patterns</p>
        </div>
      )}

      {data && (
        <div className="space-y-5 animate-fade-in">

          {/* Main Sentiment Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Overall Sentiment", value: data.overall_sentiment, color: sentimentColor },
              { label: "Market Trend", value: data.trend, color: trendColor },
              { label: "Market Phase", value: data.market_phase, color: "#A855F7" },
              { label: "Manipulation Score", value: `${data.manipulation_score}/100`, color: data.manipulation_score > 60 ? "#FF4444" : "#00FF88" },
            ].map((item, i) => (
              <div key={i} className={`rounded-2xl p-5 ${isDark ? "glass" : "glass-light"} border ${border} text-center`}>
                <p className={`text-xs ${sub} mb-2`}>{item.label}</p>
                <p className="text-lg font-black" style={{ color: item.color }}>
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {/* Signals */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "BTC Signal", value: data.btc_signal, colors: { BUY: "text-green-400 bg-green-500/10 border-green-500/30", HOLD: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30", SELL: "text-red-400 bg-red-500/10 border-red-500/30" } },
              { label: "Altcoin Season", value: data.altcoin_season ? "YES 🔥" : "NO", colors: { "YES 🔥": "text-brand-cyan bg-brand-cyan/10 border-brand-cyan/30", "NO": "text-gray-400 bg-gray-500/10 border-gray-500/30" } },
              { label: "Manipulation Level", value: data.manipulation_score > 70 ? "HIGH ⚠️" : data.manipulation_score > 40 ? "MEDIUM" : "LOW ✅", colors: { "HIGH ⚠️": "text-red-400 bg-red-500/10 border-red-500/30", "MEDIUM": "text-yellow-400 bg-yellow-500/10 border-yellow-500/30", "LOW ✅": "text-green-400 bg-green-500/10 border-green-500/30" } },
            ].map((item, i) => (
              <div key={i} className={`rounded-xl p-4 ${isDark ? "glass" : "glass-light"} border ${border} text-center`}>
                <p className={`text-xs ${sub} mb-2`}>{item.label}</p>
                <p className={`font-black text-sm px-3 py-1 rounded-full border inline-block ${item.colors[item.value] || "text-gray-400"}`}>
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {/* Observations, Risks, Opportunities */}
          <div className="grid grid-cols-3 gap-4">
            <div className={`rounded-2xl p-5 ${isDark ? "glass" : "glass-light"} border ${border}`}>
              <p className="text-brand-cyan font-bold text-sm mb-3">🔍 Key Observations</p>
              <ul className="space-y-2">
                {data.key_observations?.map((o, i) => (
                  <li key={i} className={`text-xs ${sub} flex gap-2`}>
                    <span className="text-brand-cyan flex-shrink-0">◆</span> {o}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-5">
              <p className="text-red-400 font-bold text-sm mb-3">⚠️ Key Risks</p>
              <ul className="space-y-2">
                {data.risks?.map((r, i) => (
                  <li key={i} className={`text-xs ${sub} flex gap-2`}>
                    <span className="text-red-400 flex-shrink-0">→</span> {r}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-green-500/5 border border-green-500/20 rounded-2xl p-5">
              <p className="text-green-400 font-bold text-sm mb-3">💡 Opportunities</p>
              <ul className="space-y-2">
                {data.opportunities?.map((o, i) => (
                  <li key={i} className={`text-xs ${sub} flex gap-2`}>
                    <span className="text-green-400 flex-shrink-0">→</span> {o}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Strategy */}
          <div className="bg-brand-purple/10 border border-brand-purple/20 rounded-2xl p-5">
            <p className="text-brand-purple font-bold text-sm mb-2">🎯 Recommended Strategy</p>
            <p className={`text-sm ${sub} leading-relaxed`}>{data.recommended_strategy}</p>
          </div>

          <div className={`rounded-xl p-4 ${isDark ? "glass" : "glass-light"} border ${border}`}>
            <p className="text-brand-orange font-bold text-xs mb-1">📅 Short-Term Outlook (1-7 Days)</p>
            <p className={`text-sm ${sub}`}>{data.short_term_outlook}</p>
          </div>
        </div>
      )}
    </div>
  );
}