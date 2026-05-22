import { useState, useRef, useEffect } from "react";
import axios from "axios";
import { useTheme } from "../context/ThemeContext";
import { Send, Bot, User, Zap, TrendingUp } from "lucide-react";

const SUGGESTIONS = [
  "📊 Explain RSI and how to use it",
  "🐋 How do I track whale movements?",
  "💰 What is the best risk management strategy?",
  "🔍 How to identify a rug pull early?",
  "📈 Explain the difference between support and resistance",
  "🧠 How do I avoid FOMO trading?",
  "⚡ What is the best strategy for meme coins?",
  "🔮 How do I read candlestick patterns?",
];

function MessageRenderer({ content, isUser }) {
  if (isUser) return <p className="text-sm leading-relaxed">{content}</p>;

  const renderInline = (text) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i} className="text-brand-cyan font-bold">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <div className="space-y-2">
      {content.split("\n").map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-2" />;

        const numMatch = line.match(/^(\d+)\.\s+(.*)/);
        if (numMatch) {
          return (
            <div key={i} className="flex gap-3 bg-white/5 rounded-xl p-3">
              <span className="w-6 h-6 rounded-lg bg-brand-purple/30 text-brand-purple text-xs font-black flex items-center justify-center flex-shrink-0">
                {numMatch[1]}
              </span>
              <span className="text-gray-300 text-sm">{renderInline(numMatch[2])}</span>
            </div>
          );
        }

        const bulletMatch = line.match(/^[-•]\s+(.*)/);
        if (bulletMatch) {
          return (
            <div key={i} className="flex gap-2 items-start">
              <div className="w-1.5 h-1.5 rounded-full bg-brand-cyan mt-2 flex-shrink-0" />
              <span className="text-gray-300 text-sm">{renderInline(bulletMatch[1])}</span>
            </div>
          );
        }

        return <p key={i} className="text-gray-300 text-sm leading-relaxed">{renderInline(line)}</p>;
      })}
    </div>
  );
}

export default function CoachPage() {
  const { isDark } = useTheme();
  const [messages, setMessages] = useState([{
    role: "assistant",
    content: "👋 Welcome to NEXUS AI — your elite crypto trading coach!\n\nI can help you with:\n📊 Technical analysis (RSI, MACD, Fibonacci, Bollinger Bands)\n🐋 Whale tracking and on-chain analysis\n🔍 Meme coin evaluation and rug pull detection\n💰 Risk management and position sizing\n🧠 Trading psychology and discipline\n\n⚠️ Remember: All analysis is educational. Never risk more than you can afford to lose.\n\nWhat would you like to learn today?"
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const border = isDark ? "border-dark-300" : "border-light-500";
  const sub = isDark ? "text-gray-400" : "text-gray-500";
  const text = isDark ? "text-white" : "text-dark-700";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText || loading) return;
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userText }]);
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:8000/api/chat", {
        message: userText,
        history: messages.map(m => ({ role: m.role, content: m.content }))
      });
      setMessages(prev => [...prev, { role: "assistant", content: res.data.response }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "Sorry, something went wrong. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`flex flex-col h-full ${isDark ? "bg-dark-700" : "bg-light-800"}`}>

      {/* Header */}
      <div className={`px-6 py-4 border-b ${border} flex items-center justify-between flex-shrink-0`}
        style={{ background: isDark ? "linear-gradient(135deg, #6C63FF10, #00FF8810)" : "linear-gradient(135deg, #6C63FF08, #00FF8808)" }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-green to-brand-cyan flex items-center justify-center animate-glow">
            <Bot size={20} className="text-dark-800" />
          </div>
          <div>
            <h1 className={`font-black text-lg ${text}`}>
              NEXUS <span className="gradient-text-green">AI Coach</span>
            </h1>
            <p className={`text-xs ${sub}`}>Elite Crypto Trading Advisor</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-brand-green animate-pulse" />
          <span className="text-xs text-brand-green font-bold">ONLINE</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fade-in`}>
            {msg.role === "assistant" && (
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-green to-brand-cyan flex items-center justify-center flex-shrink-0 mt-1">
                <Bot size={16} className="text-dark-800" />
              </div>
            )}
            <div className={`max-w-2xl px-4 py-3 rounded-2xl ${
              msg.role === "user"
                ? "bg-gradient-to-br from-brand-purple to-brand-pink text-white rounded-br-sm"
                : `${isDark ? "bg-dark-500 border border-dark-300" : "bg-white border border-light-500"} rounded-bl-sm`
            }`}>
              <MessageRenderer content={msg.content} isUser={msg.role === "user"} />
              <p className={`text-xs mt-2 ${msg.role === "user" ? "text-white/50" : sub} text-right`}>
                {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
            {msg.role === "user" && (
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-pink to-brand-purple flex items-center justify-center flex-shrink-0 mt-1">
                <User size={16} className="text-white" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-green to-brand-cyan flex items-center justify-center">
              <Bot size={16} className="text-dark-800" />
            </div>
            <div className={`px-5 py-4 rounded-2xl rounded-bl-sm ${isDark ? "bg-dark-500 border border-dark-300" : "bg-white border border-light-500"}`}>
              <div className="flex gap-2 items-center">
                <span className={`text-xs ${sub}`}>NEXUS is thinking</span>
                {[0, 150, 300].map((d, i) => (
                  <div key={i} className="w-2 h-2 rounded-full bg-brand-green animate-bounce"
                    style={{ animationDelay: `${d}ms` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.length === 1 && (
        <div className={`px-6 pb-3 flex flex-wrap gap-2 flex-shrink-0`}>
          {SUGGESTIONS.map((s, i) => (
            <button key={i} onClick={() => sendMessage(s)}
              className={`text-xs px-3 py-1.5 rounded-xl border transition-all
                ${isDark
                  ? "bg-dark-500 border-dark-300 text-gray-400 hover:border-brand-green hover:text-brand-green"
                  : "bg-light-700 border-light-500 text-gray-500 hover:border-brand-green hover:text-green-600"
                }`}>
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className={`px-6 py-4 border-t ${border} flex-shrink-0`}>
        <div className={`flex gap-3 items-center rounded-2xl px-4 py-3
          ${isDark ? "bg-dark-500 border border-dark-300" : "bg-white border border-light-500"}
          focus-within:border-brand-green transition-colors`}>
          <TrendingUp size={16} className="text-brand-green flex-shrink-0" />
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder="Ask NEXUS anything about crypto trading..."
            rows={1}
            className={`flex-1 bg-transparent outline-none text-sm resize-none
              ${isDark ? "text-white placeholder-gray-600" : "text-dark-700 placeholder-gray-400"}
              font-sans`}
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            className={`p-2 rounded-xl transition-all flex-shrink-0 ${
              input.trim()
                ? "bg-gradient-to-br from-brand-green to-brand-cyan text-dark-800 hover:opacity-90 neon-green"
                : isDark ? "bg-dark-400 text-gray-600" : "bg-light-600 text-gray-400"
            }`}
          >
            <Send size={14} />
          </button>
        </div>
        <p className={`text-xs ${sub} text-center mt-2`}>
          ⚠️ Educational only — Not financial advice
        </p>
      </div>
    </div>
  );
}