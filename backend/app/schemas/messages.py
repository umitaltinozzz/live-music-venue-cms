from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class MessageBase(BaseModel):
    name: str
    email: EmailStr
    subject: Optional[str] = None
    message: str

class MessageCreate(MessageBase):
    pass

class MessageInDB(MessageBase):
    id: int
    is_read: bool
    received_at: datetime
    
    class Config:
        orm_mode = True
        from_attributes = True

class MessageUpdateReadState(BaseModel):
    is_read: bool 
