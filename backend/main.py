from fastapi import FastAPI, Depends, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import get_db, CoinAlert, WalletAnalysis, TradeJournal, ChatMessage
from ai_analysis import (
    analyze_coin_safety, analyze_wallet_intelligence,
    analyze_market_sentiment, analyze_trading_psychology,
    trading_coach_chat, generate_market_briefing
)
from crypto_data import (
    get_new_meme_coins, search_token, get_market_data,
    get_top_coins, get_fear_greed_index, get_defi_yields,
    analyze_wallet_onchain
)
from dotenv import load_dotenv
import traceback
import httpx
import json
import os

load_dotenv()

app = FastAPI(title="NEXUS TRADE AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── Route 1: Market Dashboard ───────────────────────────────
@app.get("/api/market/dashboard")
async def market_dashboard():
    try:
        market_data = await get_market_data()
        fear_greed = await get_fear_greed_index()
        top_coins = await get_top_coins()
        return {
            "market_data": market_data,
            "fear_greed": fear_greed,
            "top_coins": top_coins
        }
    except Exception as e:
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))


# ─── Route 2: Market Briefing ────────────────────────────────
@app.get("/api/market/briefing")
async def market_briefing():
    try:
        market_data = await get_market_data()
        fear_greed = await get_fear_greed_index()
        briefing = generate_market_briefing(market_data, fear_greed)
        return briefing
    except Exception as e:
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))


# ─── Route 3: Market Sentiment ───────────────────────────────
@app.get("/api/market/sentiment")
async def market_sentiment():
    try:
        market_data = await get_market_data()
        fear_greed = await get_fear_greed_index()
        top_coins = await get_top_coins()
        sentiment = analyze_market_sentiment(market_data, fear_greed, top_coins)
        return sentiment
    except Exception as e:
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))


# ─── Route 4: Scan New Meme Coins ────────────────────────────
@app.get("/api/coins/scan")
async def scan_meme_coins(chain: str = "solana", db: Session = Depends(get_db)):
    try:
        coins = await get_new_meme_coins(chain)
        return {"coins": coins, "total": len(coins), "chain": chain}
    except Exception as e:
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))


# ─── Route 5: Analyze Coin Safety ────────────────────────────
@app.post("/api/coins/analyze")
async def analyze_coin(data: dict, db: Session = Depends(get_db)):
    try:
        analysis = analyze_coin_safety(data)
        alert = CoinAlert(
            coin_name=data.get("name", ""),
            coin_address=data.get("address", ""),
            chain=data.get("chain", ""),
            safety_score=analysis.get("safety_score", 0),
            price_usd=data.get("price_usd", 0),
            volume_24h=data.get("volume_24h", 0),
            liquidity=data.get("liquidity", 0),
            alert_type="manual_scan"
        )
        db.add(alert)
        db.commit()
        return analysis
    except Exception as e:
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))


# ─── Route 6: Search Token ───────────────────────────────────
@app.get("/api/coins/search")
async def search_coins(q: str):
    try:
        results = await search_token(q)
        return {"results": results}
    except Exception as e:
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))


# ─── Route 7: Wallet Intelligence ────────────────────────────
@app.post("/api/wallet/analyze")
async def analyze_wallet(data: dict, db: Session = Depends(get_db)):
    try:
        address = data.get("address", "")
        chain = data.get("chain", "ethereum")
        onchain = await analyze_wallet_onchain(address, chain)
        analysis = analyze_wallet_intelligence(address, chain, onchain)
        record = WalletAnalysis(
            wallet_address=address,
            chain=chain,
            trust_score=analysis.get("trust_score", 0),
            wallet_type=analysis.get("wallet_type", "Unknown"),
            analysis=json.dumps(analysis)
        )
        db.add(record)
        db.commit()
        return {**analysis, "onchain_data": onchain}
    except Exception as e:
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))


# ─── Route 8: DeFi Yields ────────────────────────────────────
@app.get("/api/defi/yields")
async def defi_yields():
    try:
        yields = await get_defi_yields()
        return {"yields": yields, "total": len(yields)}
    except Exception as e:
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))


# ─── Route 9: Trade Journal ──────────────────────────────────
@app.post("/api/journal/add")
async def add_trade(data: dict, db: Session = Depends(get_db)):
    try:
        trades = db.query(TradeJournal).all()
        trades_data = [{
            "coin": t.coin,
            "entry_price": t.entry_price,
            "exit_price": t.exit_price,
            "outcome": t.outcome,
            "emotion": t.emotion
        } for t in trades]

        psychology = analyze_trading_psychology(trades_data + [data])
        trade = TradeJournal(
            coin=data.get("coin", ""),
            entry_price=data.get("entry_price", 0),
            exit_price=data.get("exit_price", 0),
            position_size=data.get("position_size", 0),
            trade_type=data.get("trade_type", ""),
            emotion=data.get("emotion", ""),
            outcome=data.get("outcome", ""),
            ai_feedback=json.dumps(psychology)
        )
        db.add(trade)
        db.commit()
        return {"trade_saved": True, "psychology_analysis": psychology}
    except Exception as e:
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))


# ─── Route 10: Get Trade Journal ─────────────────────────────
@app.get("/api/journal")
async def get_journal(db: Session = Depends(get_db)):
    try:
        trades = db.query(TradeJournal).order_by(
            TradeJournal.created_at.desc()
        ).limit(50).all()
        return [{
            "id": t.id,
            "coin": t.coin,
            "entry_price": t.entry_price,
            "exit_price": t.exit_price,
            "position_size": t.position_size,
            "trade_type": t.trade_type,
            "emotion": t.emotion,
            "outcome": t.outcome,
            "created_at": str(t.created_at)
        } for t in trades]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── Route 11: Psychology Analysis ───────────────────────────
@app.get("/api/psychology")
async def psychology_analysis(db: Session = Depends(get_db)):
    try:
        trades = db.query(TradeJournal).order_by(
            TradeJournal.created_at.desc()
        ).limit(20).all()
        trades_data = [{
            "coin": t.coin,
            "entry_price": t.entry_price,
            "exit_price": t.exit_price,
            "outcome": t.outcome,
            "emotion": t.emotion
        } for t in trades]

        if not trades_data:
            return {
                "psychology_score": 75,
                "dominant_emotion": "NEUTRAL",
                "trading_style": "No trades yet",
                "should_trade_now": True,
                "message": "Add trades to your journal to get psychology analysis"
            }
        analysis = analyze_trading_psychology(trades_data)
        return analysis
    except Exception as e:
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))


# ─── Route 12: AI Trading Coach Chat ─────────────────────────
@app.post("/api/chat")
async def chat(data: dict, db: Session = Depends(get_db)):
    try:
        message = data.get("message", "")
        history = data.get("history", [])
        response = trading_coach_chat(message, history)
        db.add(ChatMessage(role="user", content=message))
        db.add(ChatMessage(role="assistant", content=response))
        db.commit()
        return {"response": response}
    except Exception as e:
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))


# ─── Route 13: Send Discord Alert ────────────────────────────
@app.post("/api/alerts/discord")
async def send_discord_alert(data: dict):
    try:
        webhook_url = os.environ.get("DISCORD_WEBHOOK_URL")
        if not webhook_url:
            return {"sent": False, "reason": "No Discord webhook configured"}
        coin = data.get("coin_name", "Unknown")
        score = data.get("safety_score", 0)
        price = data.get("price_usd", 0)
        url = data.get("url", "")
        message = {
            "embeds": [{
                "title": f"🚨 NEW COIN ALERT: {coin}",
                "color": 5763719 if score >= 70 else 16711680,
                "fields": [
                    {"name": "Safety Score", "value": f"{score}/100", "inline": True},
                    {"name": "Price", "value": f"${price}", "inline": True},
                    {"name": "DexScreener", "value": url or "N/A", "inline": False},
                ],
                "footer": {"text": "NEXUS TRADE AI — Not financial advice"}
            }]
        }
        async with httpx.AsyncClient() as client:
            await client.post(webhook_url, json=message)
        return {"sent": True}
    except Exception as e:
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))


# ─── Route 14: Health Check ──────────────────────────────────
@app.get("/")
def root():
    return {
        "status": "NEXUS TRADE AI is running",
        "version": "1.0.0",
        "features": [
            "Market Dashboard", "Coin Scanner",
            "Wallet Intelligence", "Sentiment Oracle",
            "DeFi Yields", "Trade Journal",
            "Psychology Tracker", "AI Coach"
        ]
    }