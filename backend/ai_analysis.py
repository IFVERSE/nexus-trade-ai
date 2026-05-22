from dotenv import load_dotenv
from groq import Groq
import json
import os

load_dotenv()


def get_client():
    api_key = os.environ.get("GROQ_API_KEY")
    if not api_key:
        raise ValueError("GROQ_API_KEY is not set!")
    return Groq(api_key=api_key)


# ─── MEME COIN SAFETY ANALYSIS ───────────────────────────────
def analyze_coin_safety(coin_data: dict) -> dict:
    client = get_client()
    prompt = f"""You are an expert crypto analyst and rug pull detector.
Analyze this token and respond ONLY with valid JSON:

Token Data:
Name: {coin_data.get('name')}
Symbol: {coin_data.get('symbol')}
Price USD: {coin_data.get('price_usd')}
Volume 24h: {coin_data.get('volume_24h')}
Liquidity USD: {coin_data.get('liquidity')}
Price Change 24h: {coin_data.get('price_change_24h')}%
Market Cap: {coin_data.get('market_cap')}
DEX: {coin_data.get('dex')}
Chain: {coin_data.get('chain')}

{{
  "safety_score": <0-100>,
  "risk_level": "<SAFE/MODERATE/HIGH RISK/EXTREME RISK>",
  "rug_pull_probability": "<LOW/MEDIUM/HIGH/VERY HIGH>",
  "verdict": "<one sentence verdict>",
  "green_flags": ["<positive sign 1>", "<positive sign 2>"],
  "red_flags": ["<warning 1>", "<warning 2>"],
  "liquidity_assessment": "<assessment of liquidity>",
  "recommendation": "<BUY/AVOID/RESEARCH MORE>",
  "reasoning": "<2-3 sentence explanation>",
  "potential": "<LOW/MEDIUM/HIGH/MOONSHOT>"
}}"""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.1,
        max_tokens=1000
    )
    raw = response.choices[0].message.content.strip()
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw.strip())


# ─── WALLET INTELLIGENCE ─────────────────────────────────────
def analyze_wallet_intelligence(address: str, chain: str, onchain_data: dict) -> dict:
    client = get_client()
    prompt = f"""You are an expert blockchain analyst.
Analyze this wallet address and respond ONLY with valid JSON:

Wallet Address: {address}
Chain: {chain}
Balance: {onchain_data.get('balance')} {onchain_data.get('currency', '')}

Based on the address pattern and available data:
{{
  "trust_score": <0-100>,
  "wallet_type": "<Retail Trader/Whale/Bot/Exchange/Potential Insider/Unknown>",
  "risk_level": "<LOW/MEDIUM/HIGH>",
  "behavioral_analysis": "<what this wallet's pattern suggests>",
  "red_flags": ["<flag 1>", "<flag 2>"],
  "green_flags": ["<flag 1>", "<flag 2>"],
  "recommendation": "<FOLLOW/AVOID/MONITOR/NEUTRAL>",
  "reasoning": "<2-3 sentence explanation>",
  "is_whale": <true/false>,
  "is_bot": <true/false>
}}"""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.1,
        max_tokens=800
    )
    raw = response.choices[0].message.content.strip()
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw.strip())


# ─── MARKET SENTIMENT ────────────────────────────────────────
def analyze_market_sentiment(market_data: dict, fear_greed: dict, top_coins: list) -> dict:
    client = get_client()

    top_coins_summary = [
        f"{c['symbol']}: ${c['price']} ({c['change_24h']:+.1f}%)"
        for c in top_coins[:10]
    ]

    prompt = f"""You are an expert crypto market analyst.
Analyze current market conditions and respond ONLY with valid JSON:

Global Market Data:
Total Market Cap: ${market_data.get('total_market_cap_usd', 0):,.0f}
24h Volume: ${market_data.get('total_volume_usd', 0):,.0f}
Market Cap Change 24h: {market_data.get('market_cap_change_24h', 0):.2f}%
BTC Dominance: {market_data.get('btc_dominance', 0):.1f}%
Fear & Greed Index: {fear_greed.get('value', 50)} ({fear_greed.get('classification', 'Neutral')})

Top Coins Performance:
{chr(10).join(top_coins_summary)}

{{
  "overall_sentiment": "<EXTREME FEAR/FEAR/NEUTRAL/GREED/EXTREME GREED>",
  "market_phase": "<ACCUMULATION/MARKUP/DISTRIBUTION/MARKDOWN>",
  "manipulation_score": <0-100>,
  "trend": "<STRONG BULL/BULL/SIDEWAYS/BEAR/STRONG BEAR>",
  "btc_signal": "<BUY/HOLD/SELL>",
  "altcoin_season": <true/false>,
  "key_observations": ["<observation 1>", "<observation 2>", "<observation 3>"],
  "risks": ["<risk 1>", "<risk 2>"],
  "opportunities": ["<opportunity 1>", "<opportunity 2>"],
  "short_term_outlook": "<1-7 days outlook>",
  "recommended_strategy": "<what traders should do now>"
}}"""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.2,
        max_tokens=1000
    )
    raw = response.choices[0].message.content.strip()
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw.strip())


# ─── TRADING PSYCHOLOGY ──────────────────────────────────────
def analyze_trading_psychology(trades: list) -> dict:
    client = get_client()

    trades_summary = json.dumps(trades[-10:] if len(trades) > 10 else trades)

    prompt = f"""You are an expert trading psychologist.
Analyze these trades and respond ONLY with valid JSON:

Recent Trades:
{trades_summary}

{{
  "psychology_score": <0-100>,
  "dominant_emotion": "<FOMO/FEAR/GREED/REVENGE/DISCIPLINED/NEUTRAL>",
  "trading_style": "<Impulsive/Disciplined/Emotional/Systematic>",
  "patterns_detected": ["<pattern 1>", "<pattern 2>"],
  "emotional_trades_count": <number>,
  "profitable_emotion": "<which emotion leads to profits>",
  "biggest_weakness": "<main psychological weakness>",
  "improvement_tips": ["<tip 1>", "<tip 2>", "<tip 3>"],
  "should_trade_now": <true/false>,
  "lockout_reason": "<reason if should not trade>",
  "overall_assessment": "<2-3 sentence assessment>"
}}"""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.1,
        max_tokens=800
    )
    raw = response.choices[0].message.content.strip()
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw.strip())


# ─── AI TRADING COACH CHAT ───────────────────────────────────
def trading_coach_chat(message: str, history: list) -> str:
    client = get_client()
    messages = [
        {
            "role": "system",
            "content": """You are NEXUS AI — an elite cryptocurrency trading coach and analyst.
You have deep expertise in:
- Technical analysis (RSI, MACD, Bollinger Bands, Fibonacci, EMA/SMA)
- On-chain analysis and whale watching
- Meme coin evaluation and rug pull detection
- DeFi protocols and yield farming
- Trading psychology and risk management
- Market cycles and sentiment analysis

Always give specific, actionable advice. Include entry/exit strategies when relevant.
Add appropriate risk warnings. Never give financial advice without disclaimers.
Be direct, confident, and educational."""
        }
    ]
    for msg in history[-10:]:
        messages.append(msg)
    messages.append({"role": "user", "content": message})

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=messages,
        temperature=0.7,
        max_tokens=1500
    )
    return response.choices[0].message.content


# ─── DAILY MARKET BRIEFING ───────────────────────────────────
def generate_market_briefing(market_data: dict, fear_greed: dict) -> dict:
    client = get_client()
    prompt = f"""You are a professional crypto market analyst writing a morning briefing.
Market Cap: ${market_data.get('total_market_cap_usd', 0):,.0f}
24h Change: {market_data.get('market_cap_change_24h', 0):.2f}%
BTC Dominance: {market_data.get('btc_dominance', 0):.1f}%
Fear & Greed: {fear_greed.get('value')} - {fear_greed.get('classification')}

Respond ONLY with valid JSON:
{{
  "headline": "<attention-grabbing market headline>",
  "summary": "<2-3 sentence market summary>",
  "btc_outlook": "<Bitcoin specific outlook>",
  "altcoin_outlook": "<Altcoin market outlook>",
  "top_opportunities": ["<opportunity 1>", "<opportunity 2>", "<opportunity 3>"],
  "top_risks": ["<risk 1>", "<risk 2>"],
  "trading_advice": "<today's trading recommendation>",
  "key_levels_to_watch": "<important price levels>",
  "sentiment_emoji": "<one emoji that represents today's market>"
}}"""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.4,
        max_tokens=800
    )
    raw = response.choices[0].message.content.strip()
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw.strip())