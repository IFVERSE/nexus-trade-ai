import { useState, useEffect } from "react";
import axios from "axios";
import { useTheme } from "../context/ThemeContext";
import { Brain, RefreshCw, Lock, Unlock } from "lucide-react";

export default function PsychologyPage() {
  const { isDark } = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const text = isDark ? "text-white" : "text-dark-700";
  const sub = isDark ? "text-gray-400" : "text-gray-500";
  const border = isDark ? "border-dark-300" : "border-light-500";

  useEffect(() => { fetchAnalysis(); }, []);

  const fetchAnalysis = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:8000/api/psychology");
      setData(res.data);
    } catch { } finally {
      setLoading(false);
    }
  };

  const scoreColor = data
    ? data.psychology_score >= 70 ? "#00FF88"
      : data.psychology_score >= 40 ? "#FFD700"
      : "#FF4444"
    : "#6C63FF";

  const EMOTION_COLORS = {
    FOMO: "#FF4444", FEAR: "#FF8C00", GREED: "#FFD700",
    REVENGE: "#FF4444", DISCIPLINED: "#00FF88",
    NEUTRAL: "#6B7280", EXCITED: "#00D4FF", ANXIOUS: "#FF8C00"
  };

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-xl font-black ${text}`}>
            🧠 Trading <span className="gradient-text">Psychology</span>
          </h1>
          <p className={`text-xs ${sub} mt-1`}>
            AI analyzes your emotional patterns and trading discipline
          </p>
        </div>
        <button onClick={fetchAnalysis}
          className={`p-2 rounded-xl ${isDark ? "bg-dark-500" : "bg-light-700"}`}>
          <RefreshCw size={16} className={loading ? "animate-spin text-brand-purple" : sub} />
        </button>
      </div>

      {loading ? (
        <div className={`rounded-2xl p-12 ${isDark ? "glass" : "glass-light"} border ${border} text-center`}>
          <Brain size={40} className="text-brand-purple mx-auto mb-4 animate-pulse" />
          <p className={`font-bold ${text}`}>Analyzing your trading psychology...</p>
        </div>
      ) : data && (
        <div className="space-y-5 animate-fade-in">

          {/* Psychology Score */}
          <div className={`rounded-2xl p-6 ${isDark ? "glass" : "glass-light"} border ${border} text-center`}>
            <p className={`text-xs ${sub} mb-3`}>Psychology Score</p>
            <div className="relative w-40 h-40 mx-auto mb-4">
              <svg viewBox="0 0 160 160" className="w-full transform -rotate-90">
                <circle cx="80" cy="80" r="60" fill="none" stroke={isDark ? "#2A2A4A" : "#E8EAFF"} strokeWidth="12"/>
                <circle cx="80" cy="80" r="60" fill="none" stroke={scoreColor} strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={`${(data.psychology_score / 100) * 377} 377`}
                  style={{ transition: "stroke-dasharray 1s ease" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-3xl font-black" style={{ color: scoreColor }}>
                  {data.psychology_score}
                </p>
                <p className={`text-xs ${sub}`}>/ 100</p>
              </div>
            </div>

            {/* Trade Now Indicator */}
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border font-bold text-sm ${
              data.should_trade_now
                ? "bg-green-500/10 text-green-400 border-green-500/30"
                : "bg-red-500/10 text-red-400 border-red-500/30"
            }`}>
              {data.should_trade_now ? <Unlock size={14} /> : <Lock size={14} />}
              {data.should_trade_now ? "✅ Clear to Trade" : "🔒 Trading Locked"}
            </div>

            {!data.should_trade_now && data.lockout_reason && (
              <p className={`text-xs text-red-400 mt-2`}>{data.lockout_reason}</p>
            )}
          </div>

          {/* Emotion + Style */}
          <div className="grid grid-cols-2 gap-4">
            <div className={`rounded-2xl p-5 ${isDark ? "glass" : "glass-light"} border ${border} text-center`}>
              <p className={`text-xs ${sub} mb-2`}>Dominant Emotion</p>
              <p className="text-xl font-black" style={{ color: EMOTION_COLORS[data.dominant_emotion] || "#6B7280" }}>
                {data.dominant_emotion}
              </p>
            </div>
            <div className={`rounded-2xl p-5 ${isDark ? "glass" : "glass-light"} border ${border} text-center`}>
              <p className={`text-xs ${sub} mb-2`}>Trading Style</p>
              <p className={`text-xl font-black ${text}`}>{data.trading_style}</p>
            </div>
          </div>

          {/* Patterns */}
          {data.patterns_detected?.length > 0 && (
            <div className={`rounded-2xl p-5 ${isDark ? "glass" : "glass-light"} border ${border}`}>
              <p className="text-brand-cyan font-bold text-xs mb-3">🔁 Patterns Detected</p>
              <div className="flex flex-wrap gap-2">
                {data.patterns_detected.map((p, i) => (
                  <span key={i} className="px-3 py-1 rounded-full bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20 text-xs">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Weakness + Assessment */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4">
              <p className="text-red-400 font-bold text-xs mb-2">⚡ Biggest Weakness</p>
              <p className={`text-sm ${sub}`}>{data.biggest_weakness}</p>
            </div>
            <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-4">
              <p className="text-green-400 font-bold text-xs mb-2">💡 Best Emotion for Profits</p>
              <p className={`text-sm ${sub}`}>{data.profitable_emotion}</p>
            </div>
          </div>

          {/* Improvement Tips */}
          <div className="bg-brand-purple/10 border border-brand-purple/20 rounded-2xl p-5">
            <p className="text-brand-purple font-bold text-xs mb-3">🚀 Improvement Tips</p>
            <ul className="space-y-2">
              {data.improvement_tips?.map((tip, i) => (
                <li key={i} className={`text-xs ${sub} flex gap-2`}>
                  <span className="text-brand-purple font-bold">{i + 1}.</span> {tip}
                </li>
              ))}
            </ul>
          </div>

          <p className={`text-xs ${sub} leading-relaxed`}>{data.overall_assessment}</p>
        </div>
      )}
    </div>
  );
}