from pydantic import BaseModel, EmailStr, HttpUrl
from typing import Optional, Dict, List
from datetime import datetime

class ArtistBase(BaseModel):
    name: str
    image_url: Optional[str] = None

class ArtistCreate(ArtistBase):
    pass

class ArtistUpdate(BaseModel):
    name: Optional[str] = None
    image_url: Optional[str] = None

class ArtistInDB(ArtistBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        orm_mode = True
        from_attributes = True 
