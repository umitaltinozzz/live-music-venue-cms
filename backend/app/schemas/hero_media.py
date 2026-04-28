from pydantic import BaseModel, HttpUrl, validator
from typing import Optional, Literal
from datetime import datetime

class HeroMediaBase(BaseModel):
    media_type: Literal['image', 'video']
    media_url: str
    mobil_media_type: Optional[Literal['image', 'video']] = None
    mobil_media_url: Optional[str] = None
    display_order: Optional[int] = 0
    title: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = True

class HeroMediaCreate(HeroMediaBase):
    pass

class HeroMediaUpdate(BaseModel):
    media_type: Optional[Literal['image', 'video']] = None
    media_url: Optional[str] = None
    mobil_media_type: Optional[Literal['image', 'video']] = None
    mobil_media_url: Optional[str] = None
    display_order: Optional[int] = None
    title: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None

class HeroMediaInDB(HeroMediaBase):
    id: int
    created_at: datetime
    
    class Config:
        orm_mode = True
        from_attributes = True 
