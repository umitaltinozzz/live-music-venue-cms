from pydantic import BaseModel, Field
from typing import Dict, Any, Optional, List


# Artist schemas
# class SocialLinks(BaseModel): # KaldÄ±rÄ±ldÄ±
#     instagram: Optional[str] = None
#     twitter: Optional[str] = None
#     spotify: Optional[str] = None


class ArtistBase(BaseModel):
    name: str
    # role: str # KaldÄ±rÄ±ldÄ±
    # bio: str # KaldÄ±rÄ±ldÄ±
    image: Optional[str] = None
    # social_links: Optional[Dict[str, str]] = None # KaldÄ±rÄ±ldÄ±


class ArtistCreate(ArtistBase):
    pass


class ArtistUpdate(BaseModel):
    name: Optional[str] = None
    # role: Optional[str] = None # KaldÄ±rÄ±ldÄ±
    # bio: Optional[str] = None # KaldÄ±rÄ±ldÄ±
    image: Optional[str] = None
    # social_links: Optional[Dict[str, str]] = None # KaldÄ±rÄ±ldÄ±


class ArtistResponse(ArtistBase):
    id: int

    class Config:
        orm_mode = True


# Event schemas
class EventBase(BaseModel):
    title: str
    artist: str
    location: str
    date: str
    time: str
    image: Optional[str] = None


class EventCreate(EventBase):
    pass


class EventUpdate(BaseModel):
    title: Optional[str] = None
    artist: Optional[str] = None
    location: Optional[str] = None
    date: Optional[str] = None
    time: Optional[str] = None
    image: Optional[str] = None


class EventResponse(EventBase):
    id: int

    class Config:
        orm_mode = True


# Site Content schemas
class SiteContentBase(BaseModel):
    section: str
    title: Optional[str] = None
    description: Optional[str] = None
    image: Optional[str] = None
    content_data: Optional[Dict[str, Any]] = None


class SiteContentCreate(SiteContentBase):
    pass


class SiteContentUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    image: Optional[str] = None
    content_data: Optional[Dict[str, Any]] = None


class SiteContentResponse(SiteContentBase):
    id: int

    class Config:
        orm_mode = True


# Home Page Response
class HomeResponse(BaseModel):
    hero: Optional[SiteContentResponse] = None
    about: Optional[SiteContentResponse] = None
    artists: List[ArtistResponse] = []
    events: List[EventResponse] = []
    footer: Optional[SiteContentResponse] = None 
