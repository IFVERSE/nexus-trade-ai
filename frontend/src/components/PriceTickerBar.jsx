import { useEffect, useState } from "react";
import axios from "axios";
import { useTheme } from "../context/ThemeContext";
import { TrendingUp, TrendingDown } from "lucide-react";

export default function PriceTickerBar() {
  const { isDark } = useTheme();
  const [coins, setCoins] = useState([]);

  useEffect(() => {
    fetchCoins();
    const interval = setInterval(fetchCoins, 60000);
    return () => clearInterval(interval);
  }, []);

  const fetchCoins = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/market/dashboard");
      setCoins(res.data.top_coins?.slice(0, 15) || []);
    } catch { }
  };

  if (!coins.length) return null;

  const tickerItems = [...coins, ...coins];

  return (
    <div className={`
      ${isDark ? "bg-dark-600/50 border-dark-300" : "bg-white/50 border-light-500"}
      border-b backdrop-blur-sm py-2 ticker-wrap flex-shrink-0
    `}>
      <div className="flex gap-8 animate-ticker w-max">
        {tickerItems.map((coin, i) => (
          <div key={i} className="flex items-center gap-2 px-4">
            <span className={`text-xs font-bold ${isDark ? "text-white" : "text-dark-700"}`}>
              {coin.symbol}
            </span>
            <span className="text-xs text-gray-400">
              ${coin.price?.toLocaleString(undefined, { maximumFractionDigits: 4 })}
            </span>
            <span className={`text-xs font-semibold flex items-center gap-0.5 ${
              coin.change_24h >= 0 ? "text-green-400" : "text-red-400"
            }`}>
              {coin.change_24h >= 0
                ? <TrendingUp size={10} />
                : <TrendingDown size={10} />
              }
              {Math.abs(coin.change_24h || 0).toFixed(2)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}