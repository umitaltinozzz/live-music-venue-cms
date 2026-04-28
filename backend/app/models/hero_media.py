from sqlalchemy import Column, Integer, String, DateTime, func, Boolean, Text
from sqlalchemy.sql.sqltypes import VARCHAR, TEXT
from app.db.session import Base

class HeroMedia(Base):
    __tablename__ = "hero_media"
    
    id = Column(Integer, primary_key=True, index=True)
    media_type = Column(VARCHAR(10), nullable=False)  # 'image' veya 'video'
    media_url = Column(TEXT, nullable=False)  # Medya dosyasÄ±nÄ±n URL'si
    mobil_media_type = Column(VARCHAR(10), nullable=True)  # Mobil iÃ§in 'image' veya 'video'
    mobil_media_url = Column(TEXT, nullable=True)  # Mobil medya dosyasÄ±nÄ±n URL'si
    display_order = Column(Integer, default=0)  # GÃ¶sterim sÄ±rasÄ±
    title = Column(Text, nullable=True)  # BaÅŸlÄ±k
    description = Column(Text, nullable=True)  # AÃ§Ä±klama
    is_active = Column(Boolean, default=True)  # Aktif mi?
    created_at = Column(DateTime(timezone=True), server_default=func.now()) 
