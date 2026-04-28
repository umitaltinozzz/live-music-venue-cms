from sqlalchemy import Column, Integer, String, DateTime, func
from sqlalchemy.sql.sqltypes import VARCHAR, TEXT
from app.db.session import Base

class Artist(Base):
    __tablename__ = "artists"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(VARCHAR(255), nullable=False)
    image_url = Column(TEXT, nullable=True)  # FotoÄŸraf URL'si
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now()) 
