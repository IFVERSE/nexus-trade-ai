from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime, Float, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime

SQLALCHEMY_DATABASE_URL = "sqlite:///./nexus_trade.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class CoinAlert(Base):
    __tablename__ = "coin_alerts"
    id = Column(Integer, primary_key=True, index=True)
    coin_name = Column(String)
    coin_address = Column(String)
    chain = Column(String)
    safety_score = Column(Float)
    price_usd = Column(Float)
    volume_24h = Column(Float)
    liquidity = Column(Float)
    alert_type = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)


class WalletAnalysis(Base):
    __tablename__ = "wallet_analyses"
    id = Column(Integer, primary_key=True, index=True)
    wallet_address = Column(String)
    chain = Column(String)
    trust_score = Column(Float)
    wallet_type = Column(String)
    analysis = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)


class TradeJournal(Base):
    __tablename__ = "trade_journal"
    id = Column(Integer, primary_key=True, index=True)
    coin = Column(String)
    entry_price = Column(Float)
    exit_price = Column(Float)
    position_size = Column(Float)
    trade_type = Column(String)
    emotion = Column(String)
    outcome = Column(String)
    ai_feedback = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)


class ChatMessage(Base):
    __tablename__ = "chat_messages"
    id = Column(Integer, primary_key=True, index=True)
    role = Column(String)
    content = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)


Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()