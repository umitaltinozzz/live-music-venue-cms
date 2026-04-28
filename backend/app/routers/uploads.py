import os
import uuid
import mimetypes
from fastapi import APIRouter, HTTPException, UploadFile, File, Depends
from typing import Optional
import logging

from app.core.config import settings
from app.core.r2 import r2_client
from app.routers.auth import verify_jwt

# Loglama yapÄ±landÄ±rmasÄ±
logger = logging.getLogger(__name__)

router = APIRouter()

@router.post("/")
async def upload_file(
    file: UploadFile = File(...),
    folder: str = "uploads"
):
    """
    DosyayÄ± Cloudflare R2'ye yÃ¼kler ve URL dÃ¶ndÃ¼rÃ¼r
    """
    if not file:
        raise HTTPException(status_code=400, detail="Dosya gerekli")
    
    try:
        # Dosya uzantÄ±sÄ±nÄ± kontrol et
        file_ext = os.path.splitext(file.filename)[1].lower()
        
        # GeÃ§erli dosya uzantÄ±larÄ±
        valid_exts = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".mp4", ".webm", ".ogg"]
        
        if file_ext not in valid_exts:
            raise HTTPException(
                status_code=400, 
                detail=f"GeÃ§ersiz dosya formatÄ±. Desteklenen formatlar: {', '.join(valid_exts)}"
            )
        
        # Dosya iÃ§eriÄŸini oku
        content = await file.read()
        
        # R2'ye yÃ¼kle
        upload_result = r2_client.upload_file(
            file_data=content,
            original_filename=file.filename,
            folder=folder
        )
        
        # DÃ¶nen URL'yi kontrol et ve istemciye dÃ¶ndÃ¼r
        return {
            "success": True,
            "file_url": upload_result.get("file_url"),
            "file_path": upload_result["file_path"]
        }
        
    except Exception as e:
        logger.error(f"Dosya yÃ¼klenirken hata: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Dosya yÃ¼klenirken hata: {str(e)}")

@router.delete("/", dependencies=[Depends(verify_jwt)])
def delete_file(file_url: str):
    """
    Cloudflare R2'den dosya siler. file_url'den file_path Ã§Ä±karÄ±lÄ±r ve silinir.
    """
    try:
        # file_url'den file_path'i bul
        public_url_base = settings.R2_PUBLIC_URL.rstrip('/') if hasattr(settings, 'R2_PUBLIC_URL') and settings.R2_PUBLIC_URL else None
        if public_url_base and file_url.startswith(public_url_base):
            file_path = file_url[len(public_url_base):].lstrip('/')
        else:
            # EÄŸer tam URL deÄŸilse, doÄŸrudan path olarak kullan
            file_path = file_url
        result = r2_client.delete_file(file_path)
        return result
    except Exception as e:
        logger.error(f"Dosya silinirken hata: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Dosya silinemedi: {str(e)}") 
