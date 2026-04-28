import os
import uuid
import aiofiles
import mimetypes
import logging
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status, Body
from sqlalchemy.orm import Session
from typing import List, Optional

from app.db.session import get_db
from app.core.config import settings
from app.core.r2 import r2_client
from app.crud import hero_media
from app.schemas.hero_media import HeroMediaCreate, HeroMediaInDB, HeroMediaUpdate
from app.routers.auth import verify_jwt

# Loglama yapÄ±landÄ±rmasÄ±
logger = logging.getLogger(__name__)

router = APIRouter()

@router.get("/", response_model=List[HeroMediaInDB])
def get_hero_media(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """TÃ¼m hero medya Ã¶ÄŸelerini gÃ¶rÃ¼ntÃ¼le"""
    return hero_media.get_all(db, skip=skip, limit=limit)

@router.post("/", response_model=HeroMediaInDB, status_code=status.HTTP_201_CREATED, dependencies=[Depends(verify_jwt)])
async def create_hero_media(
    media_type: str = Form(...),
    display_order: Optional[int] = Form(0),
    file: UploadFile = File(...),
    title: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    is_active: Optional[bool] = Form(True),
    is_mobile: Optional[bool] = Form(False),
    db: Session = Depends(get_db)
):
    """Yeni bir hero medya Ã¶ÄŸesi oluÅŸtur (multipart/form-data)"""

    valid_media_types = ["image", "video"]
    if media_type not in valid_media_types:
        raise HTTPException(
            status_code=400,
            detail=f"GeÃ§ersiz medya tÃ¼rÃ¼. Åunlardan biri olmalÄ±: {', '.join(valid_media_types)}"
        )

    file_ext = os.path.splitext(file.filename)[1].lower()
    valid_image_exts = [".jpg", ".jpeg", ".png", ".gif", ".webp"]
    valid_video_exts = [".mp4", ".webm", ".ogg"]

    if media_type == "image" and file_ext not in valid_image_exts:
        raise HTTPException(
            status_code=400,
            detail=f"GeÃ§ersiz resim formatÄ±. GeÃ§erli formatlar: {', '.join(valid_image_exts)}"
        )

    if media_type == "video" and file_ext not in valid_video_exts:
        raise HTTPException(
            status_code=400,
            detail=f"GeÃ§ersiz video formatÄ±. GeÃ§erli formatlar: {', '.join(valid_video_exts)}"
        )

    try:
        await file.seek(0)
        content = await file.read()
        
        # R2'ye yÃ¼kle
        upload_result = r2_client.upload_file(
            file_data=content,
            original_filename=file.filename,
            folder="hero-media"
        )

        file_url = upload_result.get("file_url")
        if not file_url:
            raise HTTPException(
                status_code=500,
                detail="Dosya URL'i oluÅŸturulamadÄ±"
            )

    except Exception as e:
        logger.error(f"Medya yÃ¼klenirken hata: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Medya yÃ¼klenirken bir hata oluÅŸtu: {str(e)}"
        )

    # Yeni bir medya oluÅŸturulurken is_mobile parametresine gÃ¶re mobil veya masaÃ¼stÃ¼ alanlarÄ± doldur
    if is_mobile:
        media_data = HeroMediaCreate(
            media_type=media_type,
            media_url="", # BoÅŸ bir deÄŸer
            mobil_media_type=media_type,
            mobil_media_url=file_url,
            display_order=display_order,
            title=title,
            description=description,
            is_active=is_active
        )
    else:
        media_data = HeroMediaCreate(
            media_type=media_type,
            media_url=file_url,
            display_order=display_order,
            title=title,
            description=description,
            is_active=is_active
        )

    return hero_media.create(db, obj_in=media_data)

# Mevcut bir kayda mobil gÃ¶rsel ekleme iÃ§in yeni endpoint
@router.post("/{id}/mobile", response_model=HeroMediaInDB)
async def add_mobile_media(
    id: int,
    media_type: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Mevcut hero medya Ã¶ÄŸesine mobil gÃ¶rsel/video ekle"""
    
    # MedyayÄ± kontrol et
    db_obj = hero_media.get(db, id=id)
    if not db_obj:
        raise HTTPException(
            status_code=404,
            detail="Medya bulunamadÄ±"
        )
    
    # Medya tipini doÄŸrula
    valid_media_types = ["image", "video"]
    if media_type not in valid_media_types:
        raise HTTPException(
            status_code=400,
            detail=f"GeÃ§ersiz medya tÃ¼rÃ¼. Åunlardan biri olmalÄ±: {', '.join(valid_media_types)}"
        )
    
    # Dosya uzantÄ±sÄ±nÄ± kontrol et
    file_ext = os.path.splitext(file.filename)[1].lower()
    valid_image_exts = [".jpg", ".jpeg", ".png", ".gif", ".webp"]
    valid_video_exts = [".mp4", ".webm", ".ogg"]
    
    if media_type == "image" and file_ext not in valid_image_exts:
        raise HTTPException(
            status_code=400,
            detail=f"GeÃ§ersiz resim formatÄ±. GeÃ§erli formatlar: {', '.join(valid_image_exts)}"
        )
    
    if media_type == "video" and file_ext not in valid_video_exts:
        raise HTTPException(
            status_code=400,
            detail=f"GeÃ§ersiz video formatÄ±. GeÃ§erli formatlar: {', '.join(valid_video_exts)}"
        )
    
    # DosyayÄ± yÃ¼kle
    try:
        await file.seek(0)
        content = await file.read()
        
        # R2'ye yÃ¼kle
        upload_result = r2_client.upload_file(
            file_data=content,
            original_filename=file.filename,
            folder="hero-media"
        )
        
        file_url = upload_result.get("file_url")
        if not file_url:
            raise HTTPException(
                status_code=500,
                detail="Dosya URL'i oluÅŸturulamadÄ±"
            )
        
    except Exception as e:
        logger.error(f"Mobil medya yÃ¼klenirken hata: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Mobil medya yÃ¼klenirken bir hata oluÅŸtu: {str(e)}"
        )
    
    # Mobil medya alanlarÄ±nÄ± gÃ¼ncelle
    hero_media_update = HeroMediaUpdate(
        mobil_media_type=media_type,
        mobil_media_url=file_url
    )
    
    updated_media = hero_media.update(db, id=id, obj_in=hero_media_update)
    if not updated_media:
        raise HTTPException(
            status_code=404,
            detail="GÃ¼ncelleme baÅŸarÄ±sÄ±z oldu"
        )
    
    return updated_media

# /order rotasÄ±nÄ± /{id} rotalarÄ±ndan Ã¶nce tanÄ±mla
@router.put("/order", response_model=List[HeroMediaInDB])
def update_hero_media_order(id_list: List[int] = Body(...), db: Session = Depends(get_db)):
    """Medya Ã¶ÄŸelerinin gÃ¶sterim sÄ±rasÄ±nÄ± gÃ¼ncelle"""
    return hero_media.update_order(db, id_list=id_list)

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(verify_jwt)])
def delete_hero_media(id: int, db: Session = Depends(get_db)):
    """Belirtilen hero medya Ã¶ÄŸesini sil"""
    media = hero_media.get(db, id=id)
    if not media:
        raise HTTPException(
            status_code=404,
            detail="Medya bulunamadÄ±"
        )

    try:
        # Ana medya URL'sini sil
        if media.media_url:
            file_path = None
            if "r2.dev" in media.media_url:  # R2 URL
                # R2 URL'den path kÄ±smÄ±nÄ± Ã§Ä±kar - Ã¶nce domain'i bul, sonra parÃ§ala
                domain_parts = media.media_url.split(".r2.dev/")
                if len(domain_parts) > 1:
                    file_path = domain_parts[1]
            elif "storage/v1/object/public" in media.media_url:  # Supabase URL
                # Supabase URL'den path kÄ±smÄ±nÄ± Ã§Ä±kar
                file_path = media.media_url.split("/public/")[1]
            
            if file_path:
                # R2'den sil
                r2_client.delete_file(file_path)
                
        # Mobil medya URL'sini sil (varsa)
        if media.mobil_media_url:
            file_path = None
            if "r2.dev" in media.mobil_media_url:  # R2 URL
                domain_parts = media.mobil_media_url.split(".r2.dev/")
                if len(domain_parts) > 1:
                    file_path = domain_parts[1]
            elif "storage/v1/object/public" in media.mobil_media_url:  # Supabase URL
                file_path = media.mobil_media_url.split("/public/")[1]
            
            if file_path:
                r2_client.delete_file(file_path)
    except Exception as e:
        logger.warning(f"Dosya silinirken hata: {str(e)}")

    hero_media.delete(db, id=id)
    return None

@router.put("/{id}", response_model=HeroMediaInDB, dependencies=[Depends(verify_jwt)])
def update_hero_media(
    id: int,
    title: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    is_active: Optional[bool] = Form(None),
    db: Session = Depends(get_db)
):
    """Belirtilen hero medya Ã¶ÄŸesini gÃ¼ncelle (multipart/form-data)"""
    db_obj = hero_media.get(db, id=id)
    if not db_obj:
        raise HTTPException(
            status_code=404,
            detail="Medya bulunamadÄ±"
        )

    # Sadece verilmiÅŸ alanlarÄ± gÃ¼ncelle
    update_data = {}
    if title is not None:
        update_data["title"] = title
    if description is not None:
        update_data["description"] = description
    if is_active is not None:
        update_data["is_active"] = is_active

    hero_media_in = HeroMediaUpdate(**update_data)

    updated_media = hero_media.update(db, id=id, obj_in=hero_media_in)
    if not updated_media:
        raise HTTPException(
            status_code=404,
            detail="GÃ¼ncelleme baÅŸarÄ±sÄ±z oldu"
        )

    return updated_media

