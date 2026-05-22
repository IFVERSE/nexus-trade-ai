import { useState } from "react";
import { useTheme } from "../context/ThemeContext";
import {
  LayoutDashboard, Search, Wallet, TrendingUp,
  BookOpen, Brain, MessageSquare, Layers,
  Sun, Moon, Menu, X, Zap, Shield
} from "lucide-react";

const NAV_ITEMS = [
  { id: "dashboard",   label: "Dashboard",        icon: LayoutDashboard, color: "#00D4FF" },
  { id: "scanner",     label: "Coin Scanner",      icon: Search,          color: "#00FF88" },
  { id: "sentiment",   label: "Sentiment Oracle",  icon: TrendingUp,      color: "#6C63FF" },
  { id: "wallet",      label: "Wallet Intel",      icon: Wallet,          color: "#FF6584" },
  { id: "defi",        label: "DeFi Yields",       icon: Layers,          color: "#FFD700" },
  { id: "journal",     label: "Trade Journal",     icon: BookOpen,        color: "#FF8C00" },
  { id: "psychology",  label: "Psychology",        icon: Brain,           color: "#A855F7" },
  { id: "coach",       label: "AI Coach",          icon: MessageSquare,   color: "#00FF88" },
];

export default function Layout({ activePage, setActivePage, children }) {
  const { isDark, setIsDark } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const bg = isDark ? "bg-dark-800" : "bg-light-800";
  const border = isDark ? "border-dark-300" : "border-light-500";
  const text = isDark ? "text-white" : "text-dark-700";
  const subtext = isDark ? "text-gray-400" : "text-gray-500";

  return (
    <div className={`flex h-screen ${isDark ? "bg-animated" : "bg-animated-light"} overflow-hidden`}>

      {/* ── Sidebar ── */}
      <aside className={`
        ${collapsed ? "w-16" : "w-56"} flex-shrink-0
        ${isDark ? "bg-dark-600 border-dark-300" : "bg-white border-light-500"}
        border-r flex flex-col transition-all duration-300 z-40
      `}>
        {/* Logo */}
        <div className={`p-4 border-b ${border} flex items-center justify-between`}>
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-purple to-brand-pink flex items-center justify-center animate-glow">
                <Zap size={16} className="text-white" />
              </div>
              <div>
                <p className={`font-black text-sm gradient-text`}>NEXUS</p>
                <p className={`text-xs ${subtext}`}>TRADE AI</p>
              </div>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`${subtext} hover:text-brand-purple transition-colors`}
          >
            {collapsed ? <Menu size={18} /> : <X size={18} />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
                  transition-all duration-200 text-left group
                  ${isActive
                    ? `bg-gradient-to-r from-brand-purple/20 to-transparent border-l-2`
                    : `hover:bg-white/5 border-l-2 border-transparent`
                  }
                `}
                style={{
                  borderLeftColor: isActive ? item.color : "transparent"
                }}
              >
                <Icon
                  size={18}
                  style={{ color: isActive ? item.color : isDark ? "#6B7280" : "#9CA3AF" }}
                  className="flex-shrink-0"
                />
                {!collapsed && (
                  <span
                    className="text-xs font-medium truncate"
                    style={{ color: isActive ? item.color : isDark ? "#9CA3AF" : "#6B7280" }}
                  >
                    {item.label}
                  </span>
                )}
                {isActive && !collapsed && (
                  <div
                    className="ml-auto w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className={`p-3 border-t ${border}`}>
          {/* Theme Toggle */}
          <button
            onClick={() => setIsDark(!isDark)}
            className={`
              w-full flex items-center gap-3 px-3 py-2 rounded-xl
              ${isDark ? "bg-dark-500 hover:bg-dark-400" : "bg-light-700 hover:bg-light-600"}
              transition-all duration-200
            `}
          >
            {isDark
              ? <Sun size={16} className="text-yellow-400" />
              : <Moon size={16} className="text-brand-purple" />
            }
            {!collapsed && (
              <span className={`text-xs ${subtext}`}>
                {isDark ? "Light Mode" : "Dark Mode"}
              </span>
            )}
          </button>

          {!collapsed && (
            <div className="mt-2 disclaimer">
              ⚠️ Not financial advice
            </div>
          )}
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className={`
          ${isDark ? "bg-dark-600/80 border-dark-300" : "bg-white/80 border-light-500"}
          border-b backdrop-blur-xl px-6 py-3 flex items-center justify-between flex-shrink-0
        `}>
          <div className="flex items-center gap-3">
            <div className={`text-xs font-bold px-2 py-1 rounded-full
              ${isDark ? "bg-brand-green/10 text-brand-green border border-brand-green/20"
                       : "bg-brand-green/10 text-green-600 border border-green-200"}
            `}>
              ● LIVE
            </div>
            <span className={`text-xs ${isDark ? "text-gray-500" : "text-gray-400"}`}>
              Powered by Groq LLaMA 3.3
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-full
              ${isDark ? "bg-dark-500 text-gray-400" : "bg-light-700 text-gray-500"}
            `}>
              <Shield size={12} className="text-brand-purple" />
              <span>NEXUS TRADE AI v1.0</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  );
}