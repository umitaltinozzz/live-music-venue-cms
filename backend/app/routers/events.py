import os
import uuid
import aiofiles
import mimetypes
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status, Body
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from datetime import datetime
import logging
import json

from app.db.session import get_db
from app.core.config import settings
from app.core.r2 import r2_client
from app.crud import events
from app.schemas.events import EventCreate, EventUpdate, EventResponse, EventContentDataSchema
from app.routers.auth import verify_jwt

router = APIRouter()

# Loglama yapÄ±landÄ±rmasÄ±
logger = logging.getLogger(__name__)

@router.get("/", response_model=List[EventResponse])
@router.get("", response_model=List[EventResponse])
def get_events(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return events.get_all(db, skip=skip, limit=limit)

@router.get("/upcoming", response_model=List[EventResponse])
def get_upcoming_events(limit: int = 4, db: Session = Depends(get_db)):
    return events.get_upcoming(db, limit=limit)

@router.get("/{id}", response_model=EventResponse)
def get_event(id: int, db: Session = Depends(get_db)):
    db_event = events.get(db, id=id)
    if not db_event:
        raise HTTPException(status_code=404, detail="Etkinlik bulunamadÄ±")
    return db_event

@router.post("/", response_model=EventResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(verify_jwt)])
async def create_event(
    title: str = Form(...),
    artist: str = Form(...),
    location: Optional[str] = Form("Live Music Venue"),
    event_date: str = Form(...),
    event_time: str = Form(...),
    ticket_url: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    content_data_json: Optional[str] = Form(None),
    has_details_page: bool = Form(False),
    db: Session = Depends(get_db)
):
    try:
        event_datetime = datetime.strptime(f"{event_date} {event_time}", "%Y-%m-%d %H:%M")
    except ValueError:
        raise HTTPException(status_code=400, detail="Tarih/Saat formatÄ± geÃ§ersiz.")
        
    # Parse content_data from JSON if provided
    content_data = None
    if content_data_json:
        try:
            content_data = json.loads(content_data_json)
            # If content_data is provided, set has_details_page to True
            has_details_page = True
        except json.JSONDecodeError:
            raise HTTPException(status_code=400, detail="content_data JSON formatÄ± geÃ§ersiz.")

    image_url = None
    if image:
        try:
            ext = os.path.splitext(image.filename)[1].lower()
            if ext not in [".jpg", ".jpeg", ".png", ".gif", ".webp"]:
                raise HTTPException(status_code=400, detail="GeÃ§ersiz resim formatÄ±.")
                
            # Dosya iÃ§eriÄŸini oku - Ã¶nce pozisyonu sÄ±fÄ±rla
            await image.seek(0)
            content = await image.read()
            
            # MIME tÃ¼rÃ¼nÃ¼ belirle
            content_type = mimetypes.guess_type(image.filename)[0] or "image/jpeg"
            
            # Benzersiz dosya adÄ± oluÅŸtur
            unique_filename = f"events/{uuid.uuid4()}{ext}"
            
            # R2'ye yÃ¼kle
            upload_result = r2_client.upload_file(
                file_data=content,
                original_filename=image.filename,
                folder="events"
            )
            
            # Tam URL'yi al
            image_url = upload_result.get("file_url")
            
        except Exception as e:
            # Hata durumunda aÃ§Ä±klayÄ±cÄ± mesaj ver
            print(f"GÃ¶rsel yÃ¼klenirken hata: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail=f"GÃ¶rsel yÃ¼klenirken bir hata oluÅŸtu: {str(e)}"
            )

    # Create event data object
    event_data = EventCreate(
        title=title,
        artist=artist,
        location=location,
        event_datetime=event_datetime,
        image_url=image_url,
        ticket_url=ticket_url,
        content_data=content_data,
        has_details_page=has_details_page
    )
    
    # Create event in database
    return events.create(db, obj_in=event_data)

@router.post("/json", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
async def create_event_with_url(
    data: EventCreate,
    db: Session = Depends(get_db)
):
    """Yeni bir etkinlik oluÅŸtur (JSON formatÄ±nda, image_url ile)"""
    # If content_data is provided, set has_details_page to True
    if data.content_data:
        data.has_details_page = True
        
    return events.create(db, obj_in=data)

@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
async def create_event_json(
    event_data: EventCreate = Body(...),
    db: Session = Depends(get_db)
):
    """Yeni bir etkinlik oluÅŸtur (JSON formatÄ±nda)"""
    # If content_data is provided, set has_details_page to True
    if event_data.content_data:
        event_data.has_details_page = True
        
    return events.create(db, obj_in=event_data)

@router.put("/{id}", response_model=EventResponse, dependencies=[Depends(verify_jwt)])
async def update_event(
    id: int,
    title: Optional[str] = Form(None),
    artist: Optional[str] = Form(None),
    location: Optional[str] = Form(None),
    event_date: Optional[str] = Form(None),
    event_time: Optional[str] = Form(None),
    ticket_url: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    content_data_json: Optional[str] = Form(None),
    has_details_page: Optional[bool] = Form(None),
    db: Session = Depends(get_db)
):
    db_event = events.get(db, id=id)
    if not db_event:
        raise HTTPException(status_code=404, detail="Etkinlik bulunamadÄ±")

    update_data = {}
    if title: update_data["title"] = title
    if artist: update_data["artist"] = artist
    if location: update_data["location"] = location
    if ticket_url: update_data["ticket_url"] = ticket_url

    # Parse content_data from JSON if provided
    if content_data_json:
        try:
            update_data["content_data"] = json.loads(content_data_json)
            # If content_data is provided, set has_details_page to True
            update_data["has_details_page"] = True
        except json.JSONDecodeError:
            raise HTTPException(status_code=400, detail="content_data JSON formatÄ± geÃ§ersiz.")
    elif has_details_page is not None:
        update_data["has_details_page"] = has_details_page

    if event_date or event_time:
        try:
            current = db_event.event_datetime
            date = event_date or current.strftime("%Y-%m-%d")
            time = event_time or current.strftime("%H:%M")
            update_data["event_datetime"] = datetime.strptime(f"{date} {time}", "%Y-%m-%d %H:%M")
        except ValueError:
            raise HTTPException(status_code=400, detail="GeÃ§ersiz tarih/saat.")

    if image:
        try:
            ext = os.path.splitext(image.filename)[1].lower()
            if ext not in [".jpg", ".jpeg", ".png", ".gif", ".webp"]:
                raise HTTPException(status_code=400, detail="GeÃ§ersiz resim formatÄ±.")
                
            # Dosya iÃ§eriÄŸini oku - Ã¶nce pozisyonu sÄ±fÄ±rla
            await image.seek(0)
            content = await image.read()
            
            # MIME tÃ¼rÃ¼nÃ¼ belirle
            content_type = mimetypes.guess_type(image.filename)[0] or "image/jpeg"
            
            # Benzersiz dosya adÄ± oluÅŸtur
            unique_filename = f"events/{uuid.uuid4()}{ext}"
            
            # R2'ye yÃ¼kle
            upload_result = r2_client.upload_file(
                file_data=content,
                original_filename=image.filename,
                folder="events"
            )
            
            # Tam URL'yi al
            update_data["image_url"] = upload_result.get("file_url")
            
            # Eski gÃ¶rsel varsa R2'den silmeyi dene
            if db_event.image_url:
                try:
                    # URL'den dosya yolunu Ã§Ä±kar
                    if "r2.dev" in db_event.image_url:  # R2 URL
                        # R2 URL'den path kÄ±smÄ±nÄ± Ã§Ä±kar - Ã¶nce domain'i bul, sonra parÃ§ala
                        domain_parts = db_event.image_url.split(".r2.dev/")
                        if len(domain_parts) > 1:
                            old_path = domain_parts[1]
                            # R2'den sil
                            r2_client.delete_file(old_path)
                    elif "storage/v1/object/public" in db_event.image_url:  # Supabase URL
                        # Supabase URL'den path kÄ±smÄ±nÄ± Ã§Ä±kar
                        old_path = db_event.image_url.split("/public/")[1]
                        # R2'den sil (Supabase'den dosyalar R2'ye aktarÄ±ldÄ±ysa)
                        r2_client.delete_file(old_path)
                except Exception as e:
                    logger.warning(f"Eski gÃ¶rsel silinirken hata: {str(e)}")
        except Exception as e:
            # Hata durumunda aÃ§Ä±klayÄ±cÄ± mesaj ver
            print(f"GÃ¶rsel yÃ¼klenirken hata: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail=f"GÃ¶rsel yÃ¼klenirken bir hata oluÅŸtu: {str(e)}"
            )

    # Update event
    event_update = EventUpdate(**update_data)
    return events.update(db, id=id, obj_in=event_update)

@router.put("/{id}/json", response_model=EventResponse, dependencies=[Depends(verify_jwt)])
async def update_event_json(
    id: int,
    event_data: EventUpdate = Body(...),
    db: Session = Depends(get_db)
):
    """Var olan bir etkinliÄŸi JSON verisiyle gÃ¼ncelle"""
    db_event = events.get(db, id=id)
    if not db_event:
        raise HTTPException(status_code=404, detail="Etkinlik bulunamadÄ±")
    
    # If content_data is provided, set has_details_page to True
    if event_data.content_data:
        event_data.has_details_page = True
    
    return events.update(db, id=id, obj_in=event_data)

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(verify_jwt)])
def delete_event(id: int, db: Session = Depends(get_db)):
    db_event = events.get(db, id=id)
    if not db_event:
        raise HTTPException(status_code=404, detail="Etkinlik bulunamadÄ±")
        
    # GÃ¶rseli R2'den veya Supabase'den silmeye Ã§alÄ±ÅŸ
    try:
        if db_event.image_url:
            file_path = None
            if "r2.dev" in db_event.image_url:  # R2 URL
                # R2 URL'den path kÄ±smÄ±nÄ± Ã§Ä±kar - Ã¶nce domain'i bul, sonra parÃ§ala
                domain_parts = db_event.image_url.split(".r2.dev/")
                if len(domain_parts) > 1:
                    file_path = domain_parts[1]
            elif "storage/v1/object/public" in db_event.image_url:  # Supabase URL
                # Supabase URL'den path kÄ±smÄ±nÄ± Ã§Ä±kar
                file_path = db_event.image_url.split("/public/")[1]
            
            if file_path:
                # R2'den sil
                r2_client.delete_file(file_path)
    except Exception as e:
        # Dosya silinmese bile DB kaydÄ±nÄ± sil
        logger.warning(f"GÃ¶rsel silinirken hata: {str(e)}")
        
    events.delete(db, id=id)
    return None

# Event details management endpoint
@router.put("/{id}/add-details", response_model=EventResponse, dependencies=[Depends(verify_jwt)])
async def add_event_details(
    id: int,
    content_data: EventContentDataSchema = Body(...),
    db: Session = Depends(get_db)
):
    """Var olan bir etkinliÄŸe detay bilgisi ekle"""
    db_event = events.get(db, id=id)
    if not db_event:
        raise HTTPException(status_code=404, detail="Etkinlik bulunamadÄ±")
    
    update_data = {
        "content_data": content_data.dict(exclude_unset=True),
        "has_details_page": True  # Set to True when details are added
    }
    
    event_update = EventUpdate(**update_data)
    return events.update(db, id=id, obj_in=event_update)

