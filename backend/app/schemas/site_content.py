from pydantic import BaseModel, HttpUrl
from typing import Optional
from datetime import datetime

class SiteContentBase(BaseModel):
    section_key: str
    title: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None

class SiteContentUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None

class SiteContentInDB(SiteContentBase):
    updated_at: datetime
    
    class Config:
        orm_mode = True
        from_attributes = True 
