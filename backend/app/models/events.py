from sqlalchemy import Column, Integer, String, DateTime, func, Boolean, JSON
from sqlalchemy.sql.sqltypes import VARCHAR, TEXT
from app.db.session import Base

class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(VARCHAR(255), nullable=False)
    artist = Column(VARCHAR(255), nullable=False)
    location = Column(VARCHAR(255), nullable=False, default="Live Music Venue")
    event_datetime = Column(DateTime(timezone=True), nullable=False)
    image_url = Column(TEXT, nullable=True)
    ticket_url = Column(TEXT, nullable=True)
    content_data = Column(JSON, nullable=True)
    has_details_page = Column(Boolean, default=False, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

