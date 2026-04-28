from sqlalchemy import Column, String, DateTime, func
from sqlalchemy.sql.sqltypes import VARCHAR, TEXT
from app.db.session import Base

class SiteContent(Base):
    __tablename__ = "site_content"
    
    section_key = Column(VARCHAR(50), primary_key=True)  # 'about', 'contact' gibi bÃ¶lÃ¼m anahtarÄ±
    title = Column(VARCHAR(255), nullable=True)  # BÃ¶lÃ¼m baÅŸlÄ±ÄŸÄ±
    description = Column(TEXT, nullable=True)  # BÃ¶lÃ¼m aÃ§Ä±klamasÄ±
    image_url = Column(TEXT, nullable=True)  # BÃ¶lÃ¼m gÃ¶rseli URL'si
    
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now()) 
