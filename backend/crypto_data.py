import httpx
import asyncio
from datetime import datetime


# ─── DEXSCREENER ────────────────────────────────────────────
async def get_new_meme_coins(chain: str = "solana") -> list:
    """Fetch newest token pairs from DexScreener"""
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            res = await client.get(
                f"https://api.dexscreener.com/latest/dex/tokens/latest",
            )
            if res.status_code == 200:
                data = res.json()
                pairs = data.get("pairs", []) or []
                filtered = []
                for pair in pairs[:50]:
                    if pair.get("chainId", "").lower() == chain.lower():
                        filtered.append({
                            "name": pair.get("baseToken", {}).get("name", "Unknown"),
                            "symbol": pair.get("baseToken", {}).get("symbol", "???"),
                            "address": pair.get("baseToken", {}).get("address", ""),
                            "price_usd": float(pair.get("priceUsd", 0) or 0),
                            "volume_24h": float(pair.get("volume", {}).get("h24", 0) or 0),
                            "liquidity": float(pair.get("liquidity", {}).get("usd", 0) or 0),
                            "price_change_24h": float(pair.get("priceChange", {}).get("h24", 0) or 0),
                            "pair_address": pair.get("pairAddress", ""),
                            "dex": pair.get("dexId", ""),
                            "url": pair.get("url", ""),
                            "created_at": pair.get("pairCreatedAt", ""),
                            "chain": chain,
                            "market_cap": float(pair.get("fdv", 0) or 0),
                            "txns_24h": pair.get("txns", {}).get("h24", {})
                        })
                return filtered
    except Exception as e:
        print(f"DexScreener error: {e}")
    return []


async def search_token(query: str) -> list:
    """Search for a specific token"""
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            res = await client.get(
                f"https://api.dexscreener.com/latest/dex/search?q={query}"
            )
            if res.status_code == 200:
                data = res.json()
                pairs = data.get("pairs", []) or []
                results = []
                for pair in pairs[:10]:
                    results.append({
                        "name": pair.get("baseToken", {}).get("name", "Unknown"),
                        "symbol": pair.get("baseToken", {}).get("symbol", "???"),
                        "address": pair.get("baseToken", {}).get("address", ""),
                        "price_usd": float(pair.get("priceUsd", 0) or 0),
                        "volume_24h": float(pair.get("volume", {}).get("h24", 0) or 0),
                        "liquidity": float(pair.get("liquidity", {}).get("usd", 0) or 0),
                        "price_change_24h": float(pair.get("priceChange", {}).get("h24", 0) or 0),
                        "url": pair.get("url", ""),
                        "chain": pair.get("chainId", ""),
                        "dex": pair.get("dexId", ""),
                        "market_cap": float(pair.get("fdv", 0) or 0),
                    })
                return results
    except Exception as e:
        print(f"Search error: {e}")
    return []


# ─── COINGECKO ───────────────────────────────────────────────
async def get_market_data() -> dict:
    """Get global crypto market data"""
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            res = await client.get(
                "https://api.coingecko.com/api/v3/global"
            )
            if res.status_code == 200:
                data = res.json().get("data", {})
                return {
                    "total_market_cap_usd": data.get("total_market_cap", {}).get("usd", 0),
                    "total_volume_usd": data.get("total_volume", {}).get("usd", 0),
                    "market_cap_change_24h": data.get("market_cap_change_percentage_24h_usd", 0),
                    "btc_dominance": data.get("market_cap_percentage", {}).get("btc", 0),
                    "eth_dominance": data.get("market_cap_percentage", {}).get("eth", 0),
                    "active_coins": data.get("active_cryptocurrencies", 0),
                }
    except Exception as e:
        print(f"CoinGecko error: {e}")
    return {}


async def get_top_coins() -> list:
    """Get top coins by market cap"""
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            res = await client.get(
                "https://api.coingecko.com/api/v3/coins/markets",
                params={
                    "vs_currency": "usd",
                    "order": "market_cap_desc",
                    "per_page": 20,
                    "page": 1,
                    "sparkline": False,
                    "price_change_percentage": "24h,7d"
                }
            )
            if res.status_code == 200:
                coins = res.json()
                return [{
                    "id": c.get("id"),
                    "name": c.get("name"),
                    "symbol": c.get("symbol", "").upper(),
                    "price": c.get("current_price", 0),
                    "market_cap": c.get("market_cap", 0),
                    "volume_24h": c.get("total_volume", 0),
                    "change_24h": c.get("price_change_percentage_24h", 0),
                    "change_7d": c.get("price_change_percentage_7d_in_currency", 0),
                    "image": c.get("image", ""),
                    "rank": c.get("market_cap_rank", 0),
                } for c in coins]
    except Exception as e:
        print(f"Top coins error: {e}")
    return []


async def get_fear_greed_index() -> dict:
    """Get crypto fear and greed index"""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.get("https://api.alternative.me/fng/?limit=1")
            if res.status_code == 200:
                data = res.json()
                item = data.get("data", [{}])[0]
                return {
                    "value": int(item.get("value", 50)),
                    "classification": item.get("value_classification", "Neutral"),
                    "timestamp": item.get("timestamp", "")
                }
    except Exception as e:
        print(f"Fear greed error: {e}")
    return {"value": 50, "classification": "Neutral", "timestamp": ""}


# ─── DEFILLAMA ───────────────────────────────────────────────
async def get_defi_yields() -> list:
    """Get top DeFi yield opportunities"""
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            res = await client.get("https://yields.llama.fi/pools")
            if res.status_code == 200:
                data = res.json()
                pools = data.get("data", [])
                # Filter for high APY, good TVL, and stable coins
                filtered = []
                for pool in pools:
                    apy = pool.get("apy", 0) or 0
                    tvl = pool.get("tvlUsd", 0) or 0
                    if apy > 5 and tvl > 100000:
                        filtered.append({
                            "project": pool.get("project", ""),
                            "chain": pool.get("chain", ""),
                            "symbol": pool.get("symbol", ""),
                            "apy": round(apy, 2),
                            "tvl_usd": tvl,
                            "stable": pool.get("stablecoin", False),
                            "il_risk": pool.get("ilRisk", "low"),
                            "pool_id": pool.get("pool", ""),
                        })
                filtered.sort(key=lambda x: x["apy"], reverse=True)
                return filtered[:20]
    except Exception as e:
        print(f"DefiLlama error: {e}")
    return []


# ─── WALLET ANALYSIS ─────────────────────────────────────────
async def analyze_wallet_onchain(address: str, chain: str) -> dict:
    """Get basic wallet info from public APIs"""
    try:
        if chain.lower() == "ethereum":
            async with httpx.AsyncClient(timeout=15.0) as client:
                res = await client.get(
                    f"https://api.etherscan.io/api",
                    params={
                        "module": "account",
                        "action": "balance",
                        "address": address,
                        "tag": "latest",
                        "apikey": "YourApiKeyToken"
                    }
                )
                if res.status_code == 200:
                    data = res.json()
                    balance_wei = int(data.get("result", 0))
                    balance_eth = balance_wei / 1e18
                    return {
                        "address": address,
                        "chain": chain,
                        "balance": round(balance_eth, 4),
                        "currency": "ETH"
                    }
    except Exception as e:
        print(f"Wallet analysis error: {e}")
    return {"address": address, "chain": chain, "balance": 0, "currency": ""}