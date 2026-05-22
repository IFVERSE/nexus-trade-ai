import { useState, useEffect } from "react";
import axios from "axios";
import { useTheme } from "../context/ThemeContext";
import { BookOpen, Plus, TrendingUp, TrendingDown } from "lucide-react";

const EMOTIONS = ["FOMO", "FEAR", "GREED", "REVENGE", "DISCIPLINED", "NEUTRAL", "EXCITED", "ANXIOUS"];
const OUTCOMES = ["PROFIT", "LOSS", "BREAKEVEN"];

export default function JournalPage() {
  const { isDark } = useTheme();
  const [trades, setTrades] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    coin: "", entry_price: "", exit_price: "",
    position_size: "", trade_type: "LONG",
    emotion: "NEUTRAL", outcome: "PROFIT"
  });
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const text = isDark ? "text-white" : "text-dark-700";
  const sub = isDark ? "text-gray-400" : "text-gray-500";
  const border = isDark ? "border-dark-300" : "border-light-500";

  useEffect(() => { fetchTrades(); }, []);

  const fetchTrades = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:8000/api/journal");
      setTrades(res.data);
    } catch { } finally {
      setLoading(false);
    }
  };

  const submitTrade = async () => {
    if (!form.coin || !form.entry_price) return alert("Fill in required fields");
    setSubmitting(true);
    try {
      await axios.post("http://localhost:8000/api/journal/add", {
        ...form,
        entry_price: parseFloat(form.entry_price),
        exit_price: parseFloat(form.exit_price) || 0,
        position_size: parseFloat(form.position_size) || 0,
      });
      setShowForm(false);
      setForm({ coin: "", entry_price: "", exit_price: "", position_size: "", trade_type: "LONG", emotion: "NEUTRAL", outcome: "PROFIT" });
      fetchTrades();
    } catch {
      alert("Failed to save trade.");
    } finally {
      setSubmitting(false);
    }
  };

  const profitCount = trades.filter(t => t.outcome === "PROFIT").length;
  const lossCount = trades.filter(t => t.outcome === "LOSS").length;
  const winRate = trades.length > 0 ? ((profitCount / trades.length) * 100).toFixed(1) : 0;

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-xl font-black ${text}`}>
            📓 Trade <span className="gradient-text">Journal</span>
          </h1>
          <p className={`text-xs ${sub} mt-1`}>Track and analyze all your trades</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold
            bg-gradient-to-r from-brand-orange to-brand-pink text-white hover:opacity-90 transition-all"
        >
          <Plus size={14} /> Add Trade
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Trades", value: trades.length, color: "#6C63FF" },
          { label: "Win Rate", value: `${winRate}%`, color: parseFloat(winRate) >= 50 ? "#00FF88" : "#FF4444" },
          { label: "Profit / Loss", value: `${profitCount}W / ${lossCount}L`, color: "#FFD700" },
        ].map((s, i) => (
          <div key={i} className={`rounded-2xl p-5 ${isDark ? "glass" : "glass-light"} border ${border} text-center`}>
            <p className={`text-xs ${sub} mb-1`}>{s.label}</p>
            <p className="text-2xl font-black" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Add Trade Form */}
      {showForm && (
        <div className={`rounded-2xl p-6 ${isDark ? "glass" : "glass-light"} border border-brand-orange/30 space-y-4 animate-slide-up`}>
          <h3 className={`font-bold ${text}`}>📝 Log New Trade</h3>
          <div className="grid grid-cols-2 gap-4">
            {[
              { key: "coin", label: "Coin/Token", placeholder: "e.g. BTC, ETH, PEPE" },
              { key: "entry_price", label: "Entry Price ($)", placeholder: "0.00" },
              { key: "exit_price", label: "Exit Price ($)", placeholder: "0.00" },
              { key: "position_size", label: "Position Size ($)", placeholder: "0.00" },
            ].map(f => (
              <div key={f.key}>
                <label className={`text-xs ${sub} block mb-1`}>{f.label}</label>
                <input
                  value={form[f.key]}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  placeholder={f.placeholder}
                  className={isDark ? "input-nexus text-sm" : "input-nexus-light text-sm"}
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={`text-xs ${sub} block mb-2`}>Trade Type</label>
              <div className="flex gap-2">
                {["LONG", "SHORT"].map(t => (
                  <button key={t} onClick={() => setForm(p => ({ ...p, trade_type: t }))}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                      form.trade_type === t
                        ? t === "LONG" ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-red-500/20 text-red-400 border border-red-500/30"
                        : isDark ? "bg-dark-500 text-gray-400" : "bg-light-700 text-gray-500"
                    }`}>
                    {t === "LONG" ? "▲ Long" : "▼ Short"}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={`text-xs ${sub} block mb-2`}>Outcome</label>
              <div className="flex gap-1">
                {OUTCOMES.map(o => (
                  <button key={o} onClick={() => setForm(p => ({ ...p, outcome: o }))}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                      form.outcome === o
                        ? o === "PROFIT" ? "bg-green-500/20 text-green-400 border border-green-500/30"
                          : o === "LOSS" ? "bg-red-500/20 text-red-400 border border-red-500/30"
                          : "bg-gray-500/20 text-gray-400 border border-gray-500/30"
                        : isDark ? "bg-dark-500 text-gray-400" : "bg-light-700 text-gray-500"
                    }`}>
                    {o}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={`text-xs ${sub} block mb-2`}>Emotion</label>
              <select
                value={form.emotion}
                onChange={e => setForm(p => ({ ...p, emotion: e.target.value }))}
                className={isDark ? "input-nexus text-xs" : "input-nexus-light text-xs"}
              >
                {EMOTIONS.map(e => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
          </div>

          <button
            onClick={submitTrade}
            disabled={submitting}
            className="w-full py-3 rounded-xl font-bold text-sm text-white
              bg-gradient-to-r from-brand-orange to-brand-pink hover:opacity-90 transition-all"
          >
            {submitting ? "Saving & Analyzing..." : "💾 Save Trade + Get AI Analysis"}
          </button>
        </div>
      )}

      {/* Trades List */}
      <div className="space-y-3">
        {loading ? (
          [...Array(4)].map((_, i) => (
            <div key={i} className={`h-24 rounded-xl ${isDark ? "bg-dark-500" : "bg-light-700"} animate-pulse`} />
          ))
        ) : trades.length === 0 ? (
          <div className={`rounded-2xl p-10 ${isDark ? "glass" : "glass-light"} border ${border} text-center`}>
            <BookOpen size={40} className={`mx-auto mb-3 ${sub} opacity-40`} />
            <p className={`${text} font-bold`}>No trades logged yet</p>
            <p className={`text-xs ${sub} mt-1`}>Add your first trade to start tracking</p>
          </div>
        ) : trades.map((trade, i) => {
          const pnl = trade.exit_price > 0
            ? ((trade.exit_price - trade.entry_price) / trade.entry_price * 100).toFixed(2)
            : null;
          return (
            <div key={i} className={`rounded-2xl p-5 ${isDark ? "glass" : "glass-light"} border ${border} card-hover`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm ${
                    trade.trade_type === "LONG" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                  }`}>
                    {trade.trade_type === "LONG" ? "▲" : "▼"}
                  </div>
                  <div>
                    <p className={`font-bold ${text}`}>{trade.coin}</p>
                    <p className={`text-xs ${sub}`}>
                      Entry: ${trade.entry_price}
                      {trade.exit_price > 0 && ` → Exit: $${trade.exit_price}`}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-xs px-2 py-1 rounded-full font-bold ${
                    trade.outcome === "PROFIT" ? "bg-green-500/10 text-green-400" :
                    trade.outcome === "LOSS" ? "bg-red-500/10 text-red-400" :
                    "bg-gray-500/10 text-gray-400"
                  }`}>
                    {trade.outcome}
                  </span>
                  {pnl && (
                    <p className={`text-xs font-bold mt-1 ${parseFloat(pnl) >= 0 ? "text-green-400" : "text-red-400"}`}>
                      {parseFloat(pnl) >= 0 ? "▲" : "▼"} {Math.abs(pnl)}%
                    </p>
                  )}
                </div>
              </div>
              <div className="flex gap-3 mt-2">
                <span className={`text-xs px-2 py-0.5 rounded-full bg-brand-purple/10 text-brand-purple`}>
                  {trade.emotion}
                </span>
                <span className={`text-xs ${sub}`}>
                  {new Date(trade.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}