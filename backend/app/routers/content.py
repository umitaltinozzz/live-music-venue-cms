import os
import uuid
import aiofiles
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.db.session import get_db
from app.core.config import settings
from app.crud import site_content
from app.schemas.site_content import SiteContentInDB, SiteContentUpdate

router = APIRouter()

@router.get("/{section_key}", response_model=SiteContentInDB)
def get_content(section_key: str, db: Session = Depends(get_db)):
    """Belirtilen bÃ¶lÃ¼mÃ¼n iÃ§eriÄŸini getir (Ã¶rn: 'about', 'contact')"""
    content = site_content.get(db, section_key=section_key)
    if not content:
        # Ä°Ã§erik yoksa boÅŸ bir kayÄ±t oluÅŸtur
        empty_content = SiteContentUpdate()
        content = site_content.create_or_update(db, section_key=section_key, obj_in=empty_content)
    
    return content

@router.put("/{section_key}", response_model=SiteContentInDB)
async def update_content(
    section_key: str,
    title: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db)
):
    """Belirtilen bÃ¶lÃ¼mÃ¼n iÃ§eriÄŸini gÃ¼ncelle"""
    
    # Mevcut iÃ§eriÄŸi kontrol et
    db_content = site_content.get(db, section_key=section_key)
    
    # Update verileri oluÅŸtur
    update_data = {}
    if title is not None:
        update_data["title"] = title
    if description is not None:
        update_data["description"] = description
    
    # GÃ¶rsel yÃ¼kleme
    if image:
        # Dosya uzantÄ±sÄ±nÄ± kontrol et
        file_ext = os.path.splitext(image.filename)[1].lower()
        
        # GeÃ§erli resim formatlarÄ±
        valid_image_exts = [".jpg", ".jpeg", ".png", ".gif", ".webp"]
        
        if file_ext not in valid_image_exts:
            raise HTTPException(
                status_code=400,
                detail=f"GeÃ§ersiz resim formatÄ±. GeÃ§erli formatlar: {', '.join(valid_image_exts)}"
            )
        
        # Benzersiz dosya adÄ± oluÅŸtur
        unique_filename = f"{uuid.uuid4()}{file_ext}"
        file_location = os.path.join(settings.UPLOADS_DIR, unique_filename)
        
        # DosyayÄ± kaydet
        async with aiofiles.open(file_location, "wb") as out_file:
            content = await image.read()
            await out_file.write(content)
        
        # URL oluÅŸtur
        update_data["image_url"] = f"/static/uploads/{unique_filename}"
        
        # Eski gÃ¶rsel varsa silmeyi dene
        if db_content and db_content.image_url:
            try:
                if db_content.image_url.startswith("/static/uploads/"):
                    old_file_name = os.path.basename(db_content.image_url)
                    old_file_path = os.path.join(settings.UPLOADS_DIR, old_file_name)
                    if os.path.exists(old_file_path):
                        os.remove(old_file_path)
            except Exception as e:
                # Eski dosya silinmese bile devam et
                print(f"Eski gÃ¶rsel silinirken hata: {str(e)}")
    
    content_update = SiteContentUpdate(**update_data)
    return site_content.create_or_update(db, section_key=section_key, obj_in=content_update) 
