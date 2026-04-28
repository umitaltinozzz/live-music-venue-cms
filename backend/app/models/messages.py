from sqlalchemy import Column, Integer, String, DateTime, Boolean, func
from sqlalchemy.sql.sqltypes import VARCHAR, TEXT
from app.db.session import Base

class Message(Base):
    __tablename__ = "messages"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(VARCHAR(255), nullable=False)  # GÃ¶nderenin adÄ±
    email = Column(VARCHAR(255), nullable=False)  # GÃ¶nderenin e-posta adresi
    subject = Column(VARCHAR(255), nullable=True)  # Mesaj konusu
    message = Column(TEXT, nullable=False)  # Mesaj iÃ§eriÄŸi
    is_read = Column(Boolean, default=False)  # Okundu mu?
    
    received_at = Column(DateTime(timezone=True), server_default=func.now())  # MesajÄ±n alÄ±ndÄ±ÄŸÄ± zaman 
