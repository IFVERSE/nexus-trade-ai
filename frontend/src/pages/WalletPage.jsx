import { useState } from "react";
import axios from "axios";
import { useTheme } from "../context/ThemeContext";
import { Wallet, Search, Shield, AlertTriangle, Eye } from "lucide-react";

const CHAINS = ["ethereum", "bsc", "solana", "polygon"];

export default function WalletPage() {
  const { isDark } = useTheme();
  const [address, setAddress] = useState("");
  const [chain, setChain] = useState("ethereum");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const text = isDark ? "text-white" : "text-dark-700";
  const sub = isDark ? "text-gray-400" : "text-gray-500";
  const border = isDark ? "border-dark-300" : "border-light-500";

  const analyze = async () => {
    if (!address.trim()) return alert("Enter a wallet address");
    setLoading(true);
    setResult(null);
    try {
      const res = await axios.post("http://localhost:8000/api/wallet/analyze", { address, chain });
      setResult(res.data);
    } catch {
      alert("Analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = result
    ? result.trust_score >= 70 ? "#00FF88" : result.trust_score >= 40 ? "#FFD700" : "#FF4444"
    : "#6C63FF";

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div>
        <h1 className={`text-xl font-black ${text}`}>
          🔭 Wallet <span className="gradient-text">Intelligence</span>
        </h1>
        <p className={`text-xs ${sub} mt-1`}>
          Analyze any wallet — identify whales, bots, insiders, and rug pullers
        </p>
      </div>

      {/* Input */}
      <div className={`rounded-2xl p-6 ${isDark ? "glass" : "glass-light"} border ${border} space-y-4`}>
        <div>
          <label className={`text-xs font-bold ${sub} block mb-2`}>Wallet Address</label>
          <input
            value={address}
            onChange={e => setAddress(e.target.value)}
            placeholder="0x... or Solana address..."
            className={isDark ? "input-nexus" : "input-nexus-light"}
          />
        </div>
        <div>
          <label className={`text-xs font-bold ${sub} block mb-2`}>Blockchain</label>
          <div className="flex gap-2 flex-wrap">
            {CHAINS.map(c => (
              <button
                key={c}
                onClick={() => setChain(c)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all ${
                  chain === c
                    ? "bg-gradient-to-r from-brand-purple to-brand-pink text-white"
                    : isDark ? "bg-dark-500 text-gray-400" : "bg-light-700 text-gray-500"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={analyze}
          disabled={loading}
          className="w-full py-3 rounded-xl font-bold text-sm text-white
            bg-gradient-to-r from-brand-pink to-brand-purple
            hover:opacity-90 transition-all disabled:opacity-50"
        >
          {loading ? "🤖 Analyzing wallet..." : "🔍 Analyze Wallet"}
        </button>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-4 animate-slide-up">

          {/* Score */}
          <div className={`rounded-2xl p-6 ${isDark ? "glass" : "glass-light"} border ${border} text-center`}>
            <p className={`text-xs ${sub} mb-2`}>Trust Score</p>
            <p className="text-6xl font-black mb-2" style={{ color: scoreColor }}>
              {result.trust_score}
            </p>
            <div className={`h-2 rounded-full ${isDark ? "bg-dark-400" : "bg-light-500"} mb-4 mx-auto max-w-xs`}>
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{ width: `${result.trust_score}%`, backgroundColor: scoreColor }}
              />
            </div>
            <div className="flex justify-center gap-4">
              <span className="px-3 py-1 rounded-full text-xs font-bold border"
                style={{ color: scoreColor, borderColor: `${scoreColor}40`, background: `${scoreColor}10` }}>
                {result.wallet_type}
              </span>
              {result.is_whale && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/30">
                  🐋 Whale
                </span>
              )}
              {result.is_bot && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/30">
                  🤖 Bot
                </span>
              )}
            </div>
          </div>

          {/* Recommendation */}
          <div className={`rounded-xl p-4 text-center font-black text-sm border ${
            result.recommendation === "FOLLOW" ? "bg-green-500/10 text-green-400 border-green-500/30" :
            result.recommendation === "AVOID" ? "bg-red-500/10 text-red-400 border-red-500/30" :
            result.recommendation === "MONITOR" ? "bg-brand-cyan/10 text-brand-cyan border-brand-cyan/30" :
            "bg-gray-500/10 text-gray-400 border-gray-500/30"
          }`}>
            Recommendation: {result.recommendation}
          </div>

          {/* Flags */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-4">
              <p className="text-green-400 font-bold text-xs mb-2">✅ Positive Signs</p>
              {result.green_flags?.map((f, i) => (
                <p key={i} className={`text-xs ${sub} mb-1`}>• {f}</p>
              ))}
            </div>
            <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4">
              <p className="text-red-400 font-bold text-xs mb-2">🚩 Warning Signs</p>
              {result.red_flags?.map((f, i) => (
                <p key={i} className={`text-xs ${sub} mb-1`}>• {f}</p>
              ))}
            </div>
          </div>

          {/* Analysis */}
          <div className={`rounded-2xl p-5 ${isDark ? "glass" : "glass-light"} border ${border}`}>
            <p className="text-brand-purple font-bold text-xs mb-2">🧠 Behavioral Analysis</p>
            <p className={`text-sm ${sub} leading-relaxed`}>{result.behavioral_analysis}</p>
          </div>

          <p className={`text-xs ${sub} leading-relaxed`}>{result.reasoning}</p>
        </div>
      )}
    </div>
  );
}