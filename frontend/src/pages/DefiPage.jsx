import { useState, useEffect } from "react";
import axios from "axios";
import { useTheme } from "../context/ThemeContext";
import { Layers, TrendingUp, RefreshCw, Shield } from "lucide-react";

export default function DefiPage() {
  const { isDark } = useTheme();
  const [yields, setYields] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("all");

  const text = isDark ? "text-white" : "text-dark-700";
  const sub = isDark ? "text-gray-400" : "text-gray-500";
  const border = isDark ? "border-dark-300" : "border-light-500";

  useEffect(() => { fetchYields(); }, []);

  const fetchYields = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:8000/api/defi/yields");
      setYields(res.data.yields || []);
    } catch { } finally {
      setLoading(false);
    }
  };

  const filtered = yields.filter(y => {
    if (filter === "stable") return y.stable;
    if (filter === "high") return y.apy > 50;
    if (filter === "safe") return y.il_risk === "low" || y.il_risk === "no";
    return true;
  });

  const getApyColor = (apy) => {
    if (apy > 100) return "#FF4444";
    if (apy > 50) return "#FF8C00";
    if (apy > 20) return "#FFD700";
    return "#00FF88";
  };

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-xl font-black ${text}`}>
            💎 DeFi <span className="gradient-text">Yield Optimizer</span>
          </h1>
          <p className={`text-xs ${sub} mt-1`}>
            Best yield opportunities across all DeFi protocols
          </p>
        </div>
        <button onClick={fetchYields}
          className={`p-2 rounded-xl ${isDark ? "bg-dark-500" : "bg-light-700"} transition-all`}>
          <RefreshCw size={16} className={loading ? "animate-spin text-brand-purple" : sub} />
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {[
          { value: "all", label: "🌐 All Pools" },
          { value: "stable", label: "🔒 Stablecoins" },
          { value: "high", label: "🚀 High APY (50%+)" },
          { value: "safe", label: "🛡️ Low IL Risk" },
        ].map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              filter === f.value
                ? "bg-gradient-to-r from-brand-yellow/80 to-brand-orange/80 text-dark-800"
                : isDark ? "bg-dark-500 text-gray-400 hover:bg-dark-400" : "bg-light-700 text-gray-500"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Warning */}
      <div className="disclaimer">
        ⚠️ High APY often means high risk. Always research protocols before depositing funds. DeFi carries smart contract risk.
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className={`h-20 rounded-xl ${isDark ? "bg-dark-500" : "bg-light-700"} animate-pulse`} />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((pool, i) => {
            const apyColor = getApyColor(pool.apy);
            return (
              <div key={i} className={`rounded-2xl p-5 ${isDark ? "glass" : "glass-light"} border ${border} card-hover`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm"
                      style={{ background: `${apyColor}15`, color: apyColor }}>
                      {i + 1}
                    </div>
                    <div>
                      <p className={`font-bold text-sm ${text}`}>{pool.symbol}</p>
                      <p className={`text-xs ${sub}`}>
                        {pool.project} • {pool.chain}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xl font-black" style={{ color: apyColor }}>
                      {pool.apy}%
                    </p>
                    <p className={`text-xs ${sub}`}>APY</p>
                  </div>
                </div>

                <div className="flex gap-4 mt-3 flex-wrap">
                  <span className={`text-xs ${sub}`}>
                    TVL: ${(pool.tvl_usd / 1e6).toFixed(2)}M
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    pool.stable ? "bg-green-500/10 text-green-400" : "bg-gray-500/10 text-gray-400"
                  }`}>
                    {pool.stable ? "🔒 Stable" : "📊 Variable"}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    pool.il_risk === "low" || pool.il_risk === "no"
                      ? "bg-green-500/10 text-green-400"
                      : pool.il_risk === "medium"
                      ? "bg-yellow-500/10 text-yellow-400"
                      : "bg-red-500/10 text-red-400"
                  }`}>
                    IL Risk: {pool.il_risk}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}