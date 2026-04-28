from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

# SQLAlchemy engine oluÅŸtur
engine = create_engine(settings.DATABASE_URL)

# Oturum sÄ±nÄ±fÄ± oluÅŸtur
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# TÃ¼m modellerin temel sÄ±nÄ±fÄ±
Base = declarative_base()

# BaÄŸÄ±mlÄ±lÄ±k olarak oturumu saÄŸla
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close() 
