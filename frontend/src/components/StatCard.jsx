import { useTheme } from "../context/ThemeContext";

export default function StatCard({ title, value, subtitle, icon: Icon, color, trend, onClick }) {
  const { isDark } = useTheme();

  return (
    <div
      onClick={onClick}
      className={`
        relative overflow-hidden rounded-2xl p-5 card-hover
        ${isDark ? "glass" : "glass-light"}
        ${onClick ? "cursor-pointer" : ""}
      `}
      style={{ borderColor: `${color}20` }}
    >
      {/* Background glow */}
      <div
        className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-10 blur-xl"
        style={{ background: color }}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: `${color}20` }}
          >
            <Icon size={20} style={{ color }} />
          </div>
          {trend !== undefined && (
            <span className={`text-xs font-bold px-2 py-1 rounded-full ${
              trend >= 0
                ? "bg-green-500/10 text-green-400"
                : "bg-red-500/10 text-red-400"
            }`}>
              {trend >= 0 ? "▲" : "▼"} {Math.abs(trend).toFixed(2)}%
            </span>
          )}
        </div>

        <p className={`text-2xl font-black mb-1 ${isDark ? "text-white" : "text-dark-700"}`}>
          {value}
        </p>
        <p className={`text-xs font-semibold ${isDark ? "text-gray-400" : "text-gray-500"}`}>
          {title}
        </p>
        {subtitle && (
          <p className="text-xs mt-1" style={{ color }}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}