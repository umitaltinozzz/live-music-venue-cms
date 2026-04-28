import os
import uuid
import aiofiles
import mimetypes
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status, Request, Body
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
from typing import List, Optional
import logging

from app.db.session import get_db
from app.core.config import settings
from app.core.r2 import r2_client
from app.crud import artists
from app.schemas.artists import ArtistCreate, ArtistInDB, ArtistUpdate
from app.routers.auth import verify_jwt

# Loglama yapÄ±landÄ±rmasÄ±
logger = logging.getLogger(__name__)

router = APIRouter()

@router.get("/", response_model=List[ArtistInDB])
@router.get("", response_model=List[ArtistInDB])  # Trailing slash olmadan da Ã§alÄ±ÅŸsÄ±n
def get_artists(
    skip: int = 0, 
    limit: int = 100, 
    db: Session = Depends(get_db)
):
    """TÃ¼m sanatÃ§Ä±larÄ± listele"""
    return artists.get_all(db, skip=skip, limit=limit)

@router.get("/{id}", response_model=ArtistInDB)
def get_artist(id: int, db: Session = Depends(get_db)):
    """Belirtilen sanatÃ§Ä±yÄ± getir"""
    db_artist = artists.get(db, id=id)
    if not db_artist:
        raise HTTPException(
            status_code=404,
            detail="SanatÃ§Ä± bulunamadÄ±"
        )
    return db_artist

@router.post("", response_model=ArtistInDB, status_code=status.HTTP_201_CREATED, dependencies=[Depends(verify_jwt)])
async def create_artist_json(
    artist_data: ArtistCreate = Body(...),
    db: Session = Depends(get_db)
):
    """Yeni bir sanatÃ§Ä± oluÅŸtur (JSON formatÄ±nda)"""
    return artists.create(db, obj_in=artist_data)

@router.post("/", response_model=ArtistInDB, status_code=status.HTTP_201_CREATED, dependencies=[Depends(verify_jwt)])
async def create_artist(
    name: str = Form(...),
    image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db)
):
    """Yeni bir sanatÃ§Ä± oluÅŸtur (multipart/form-data)"""
    
    # GÃ¶rsel yÃ¼kleme
    image_url = None
    if image:
        try:
            # Dosya uzantÄ±sÄ±nÄ± kontrol et
            file_ext = os.path.splitext(image.filename)[1].lower()
            
            # GeÃ§erli resim formatlarÄ±
            valid_image_exts = [".jpg", ".jpeg", ".png", ".gif", ".webp"]
            
            if file_ext not in valid_image_exts:
                raise HTTPException(
                    status_code=400,
                    detail=f"GeÃ§ersiz resim formatÄ±. GeÃ§erli formatlar: {', '.join(valid_image_exts)}"
                )
            
            # Dosya iÃ§eriÄŸini oku - Ã¶nce pozisyonu sÄ±fÄ±rla
            await image.seek(0)
            content = await image.read()
            
            # R2'ye yÃ¼kle
            upload_result = r2_client.upload_file(
                file_data=content,
                original_filename=image.filename,
                folder="artists"
            )
            
            # Tam URL'yi al
            image_url = upload_result.get("file_url")
            
        except Exception as e:
            # Hata durumunda aÃ§Ä±klayÄ±cÄ± mesaj ver
            logger.error(f"GÃ¶rsel yÃ¼klenirken hata: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail=f"GÃ¶rsel yÃ¼klenirken bir hata oluÅŸtu: {str(e)}"
            )
    
    # VeritabanÄ±na kaydet - sadece metin verileri iÃ§eren bir nesne oluÅŸtur
    artist_data = ArtistCreate(
        name=name,
        image_url=image_url,
    )
    
    # VeritabanÄ± iÅŸlemi gerÃ§ekleÅŸtir
    return artists.create(db, obj_in=artist_data)

@router.post("/json", response_model=ArtistInDB, status_code=status.HTTP_201_CREATED)
async def create_artist_with_url(
    data: ArtistCreate,
    db: Session = Depends(get_db)
):
    """Yeni bir sanatÃ§Ä± oluÅŸtur (JSON formatÄ±nda, image_url ile)"""
    return artists.create(db, obj_in=data)

@router.put("/{id}", response_model=ArtistInDB, dependencies=[Depends(verify_jwt)])
async def update_artist(
    id: int,
    name: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db)
):
    """Var olan bir sanatÃ§Ä±yÄ± gÃ¼ncelle (multipart/form-data)"""
    
    # SanatÃ§Ä±yÄ± kontrol et
    db_artist = artists.get(db, id=id)
    if not db_artist:
        raise HTTPException(
            status_code=404,
            detail="SanatÃ§Ä± bulunamadÄ±"
        )
    
    # Update verileri oluÅŸtur
    update_data = {}
    if name is not None:
        update_data["name"] = name
    
    # GÃ¶rsel yÃ¼kleme
    if image:
        try:
            # Dosya uzantÄ±sÄ±nÄ± kontrol et
            file_ext = os.path.splitext(image.filename)[1].lower()
            
            # GeÃ§erli resim formatlarÄ±
            valid_image_exts = [".jpg", ".jpeg", ".png", ".gif", ".webp"]
            
            if file_ext not in valid_image_exts:
                raise HTTPException(
                    status_code=400,
                    detail=f"GeÃ§ersiz resim formatÄ±. GeÃ§erli formatlar: {', '.join(valid_image_exts)}"
                )
            
            # Dosya iÃ§eriÄŸini oku - Ã¶nce pozisyonu sÄ±fÄ±rla
            await image.seek(0)
            content = await image.read()
            
            # R2'ye yÃ¼kle
            upload_result = r2_client.upload_file(
                file_data=content,
                original_filename=image.filename,
                folder="artists"
            )
            
            # Tam URL'yi al
            update_data["image_url"] = upload_result.get("file_url")
            
            # Eski gÃ¶rsel varsa R2'den veya Supabase'den silmeyi dene
            if db_artist.image_url:
                try:
                    # URL'den dosya yolunu Ã§Ä±kar
                    if "r2.dev" in db_artist.image_url:  # R2 URL
                        # R2 URL'den path kÄ±smÄ±nÄ± Ã§Ä±kar - Ã¶nce domain'i bul, sonra parÃ§ala
                        domain_parts = db_artist.image_url.split(".r2.dev/")
                        if len(domain_parts) > 1:
                            old_path = domain_parts[1]
                            # R2'den sil
                            r2_client.delete_file(old_path)
                    elif "storage/v1/object/public" in db_artist.image_url:  # Supabase URL
                        # Supabase URL'den path kÄ±smÄ±nÄ± Ã§Ä±kar
                        old_path = db_artist.image_url.split("/public/")[1]
                        # R2'den sil (Supabase'den dosyalar R2'ye aktarÄ±ldÄ±ysa)
                        r2_client.delete_file(old_path)
                except Exception as e:
                    logger.warning(f"Eski gÃ¶rsel silinirken hata: {str(e)}")
                    
        except Exception as e:
            # Hata durumunda aÃ§Ä±klayÄ±cÄ± mesaj ver
            logger.error(f"GÃ¶rsel yÃ¼klenirken hata: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail=f"GÃ¶rsel yÃ¼klenirken bir hata oluÅŸtu: {str(e)}"
            )
    
    # TÃ¼m gÃ¼ncelleme verisi metin iÃ§erdiÄŸinden emin ol
    artist_update = ArtistUpdate(**update_data)
    return artists.update(db, id=id, obj_in=artist_update)

@router.put("/{id}/json", response_model=ArtistInDB, dependencies=[Depends(verify_jwt)])
async def update_artist_json(
    id: int,
    artist_data: ArtistUpdate = Body(...),
    db: Session = Depends(get_db)
):
    """Var olan bir sanatÃ§Ä±yÄ± JSON verisiyle gÃ¼ncelle"""
    db_artist = artists.get(db, id=id)
    if not db_artist:
        raise HTTPException(
            status_code=404,
            detail="SanatÃ§Ä± bulunamadÄ±"
        )
    
    return artists.update(db, id=id, obj_in=artist_data)

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(verify_jwt)])
def delete_artist(id: int, db: Session = Depends(get_db)):
    """Belirtilen sanatÃ§Ä±yÄ± sil"""
    db_artist = artists.get(db, id=id)
    if not db_artist:
        raise HTTPException(
            status_code=404,
            detail="SanatÃ§Ä± bulunamadÄ±"
        )
    
    # GÃ¶rseli R2'den veya Supabase'den silmeye Ã§alÄ±ÅŸ
    try:
        if db_artist.image_url:
            file_path = None
            if "r2.dev" in db_artist.image_url:  # R2 URL
                # R2 URL'den path kÄ±smÄ±nÄ± Ã§Ä±kar - Ã¶nce domain'i bul, sonra parÃ§ala
                domain_parts = db_artist.image_url.split(".r2.dev/")
                if len(domain_parts) > 1:
                    file_path = domain_parts[1]
            elif "storage/v1/object/public" in db_artist.image_url:  # Supabase URL
                # Supabase URL'den path kÄ±smÄ±nÄ± Ã§Ä±kar
                file_path = db_artist.image_url.split("/public/")[1]
            
            if file_path:
                # R2'den sil
                r2_client.delete_file(file_path)
    except Exception as e:
        # Dosya silinmese bile DB kaydÄ±nÄ± sil
        logger.warning(f"GÃ¶rsel silinirken hata: {str(e)}")
    
    artists.delete(db, id=id)
    return None 
