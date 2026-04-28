from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

# Content data schemas
class TicketSchema(BaseModel):
    id: int 
    name: str
    price: float
    type: str = Field(..., pattern="^(yemekli|yemeksiz)$") # Only 'yemekli' or 'yemeksiz'

class ScheduleItemSchema(BaseModel):
    time: str # Example: "20:00"
    description: str

class EventContentDataSchema(BaseModel):
    tickets: Optional[List[TicketSchema]] = None
    schedule: Optional[List[ScheduleItemSchema]] = None
    rules: Optional[str] = None
    menu_image: Optional[str] = None

class EventBase(BaseModel):
    title: str
    artist: str
    location: str = "Live Music Venue"
    event_datetime: datetime
    image_url: Optional[str] = None
    ticket_url: Optional[str] = None
    content_data: Optional[EventContentDataSchema] = None
    has_details_page: bool = False

class EventCreate(EventBase):
    pass

class EventUpdate(BaseModel):
    title: Optional[str] = None
    artist: Optional[str] = None
    location: Optional[str] = None
    event_datetime: Optional[datetime] = None
    image_url: Optional[str] = None
    ticket_url: Optional[str] = None
    content_data: Optional[EventContentDataSchema] = None
    has_details_page: Optional[bool] = None

class EventInDB(EventBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class EventResponse(EventBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True

