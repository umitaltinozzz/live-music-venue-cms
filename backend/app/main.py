from fastapi import FastAPI, HTTPException, Depends, status, UploadFile, File, Form, Request
from fastapi.responses import JSONResponse, RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.exceptions import RequestValidationError  
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import List, Optional, Dict, Any
import os
import shutil
import uuid
import traceback
from urllib.parse import urljoin
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import RedirectResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from . import models, schemas
from app.db.session import engine, get_db
from app.routers import hero_media, artists, events, content, messages, uploads, auth
from app.core.config import settings
from app.core.logger import app_logger, error_logger, configure_prod_logging

# Production modunda loglama ayarlarÄ±nÄ± yapÄ±landÄ±r
if not settings.DEBUG:
    configure_prod_logging()

# Settings nesnesini logla (DEBUG iÃ§in)
app_logger.info(f"Uygulama baÅŸlatÄ±lÄ±yor - CORS Origins: {settings.CORS_ORIGINS}")

# HTTPS YÃ¶nlendirme Middleware
class HTTPSRedirectMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # Ana sayfa iÃ§in Ã¶zel durum - hiÃ§bir yÃ¶nlendirme yapma
        if request.url.path == "/" or request.url.path == "/health":
            return await call_next(request)
            
        # HTTP isteklerini HTTPS'e yÃ¶nlendir - Sadece production ortamÄ±nda yap
        if settings.ENFORCE_HTTPS and not settings.DEBUG and request.url.scheme == "http":
            https_url = str(request.url).replace("http://", "https://", 1)
            return RedirectResponse(https_url, status_code=301)
        
        # ** TRAÄ°LÄ°NG SLASH YÃ–NLENDÄ°RMESÄ°NÄ° KALDIRDIM **
        
        # DiÄŸer tÃ¼m istekler iÃ§in normal iÅŸlem devam etsin
        response = await call_next(request)
        return response

# VeritabanÄ± tablolarÄ±nÄ± oluÅŸtur
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Live Music Venue CMS API",
    description="Live Music Venue Etkinlik ve SanatÃ§Ä± YÃ¶netim API'si",
    version="1.0.0"
)

# HTTPS yÃ¶nlendirme middleware'ini etkinleÅŸtir
app.add_middleware(HTTPSRedirectMiddleware)

# CORS ayarlarÄ± - Sadece frontend domain'ine izin ver
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS + ["http://localhost:3001"],  # Sadece belirtilen originlere izin ver
    allow_credentials=True,
    allow_methods=["*"],  # TÃ¼m HTTP methodlarÄ±na izin ver
    allow_headers=["*"],  # TÃ¼m header'lara izin ver
)

# Ã–zel hata yÃ¶neticileri
@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    """HTTP hatalarÄ±nÄ± ele alÄ±r ve loglar"""
    error_logger.error(f"HTTP HatasÄ±: {exc.status_code} - {exc.detail}")
    
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": f"Ä°ÅŸlem sÄ±rasÄ±nda bir hata oluÅŸtu. Referans kodu: {uuid.uuid4().hex[:8]}",
            "message": f"Sorun devam ederse lÃ¼tfen {settings.CONTACT_EMAIL} adresine bildiriniz."
        }
    )

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """DoÄŸrulama hatalarÄ±nÄ± ele alÄ±r ve loglar"""
    error_details = str(exc)
    error_logger.error(f"DoÄŸrulama HatasÄ±: {error_details}")
    
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "error": "Girilen veriler geÃ§ersiz. LÃ¼tfen girdiÄŸiniz bilgileri kontrol ediniz.",
            "message": f"Sorun devam ederse lÃ¼tfen {settings.CONTACT_EMAIL} adresine bildiriniz."
        }
    )

@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """Genel hatalarÄ± ele alÄ±r ve loglar"""
    error_id = uuid.uuid4().hex[:8]
    error_details = traceback.format_exc()
    error_logger.critical(
        f"Beklenmeyen Hata (ID: {error_id}): {str(exc)}\n{error_details}",
        exc_info=True
    )
    
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": f"Sunucu hatasÄ± oluÅŸtu. Referans kodu: {error_id}",
            "message": f"Sorun devam ederse lÃ¼tfen {settings.CONTACT_EMAIL} adresine bildiriniz."
        }
    )

# Statik dosyalarÄ± sunmak iÃ§in
app.mount("/static", StaticFiles(directory="app/static"), name="static")

# Router'larÄ± ekle
app.include_router(hero_media.router, prefix="/api/v1/hero-media", tags=["hero-media"])
app.include_router(artists.router, prefix="/api/v1/artists", tags=["artists"])
app.include_router(events.router, prefix="/api/v1/events", tags=["events"])
app.include_router(content.router, prefix="/api/v1/content", tags=["content"])
app.include_router(messages.router, prefix="/api/v1/messages", tags=["messages"])
app.include_router(uploads.router, prefix="/api/v1/uploads", tags=["uploads"])
app.include_router(auth.router, prefix="/api/v1", tags=["auth"])

# GÃ¶rsel yÃ¼kleme yardÄ±mcÄ± fonksiyonu - TAM URL DÃ–NÃœÅÃœ Ä°Ã‡Ä°N GÃœNCELLENDÄ°
async def save_upload_file(upload_file: UploadFile, folder: str = "general") -> str:
    # Dizin kontrolÃ¼
    folder_path = os.path.join(settings.UPLOADS_DIR, folder)
    os.makedirs(folder_path, exist_ok=True)
    
    # Dosya adÄ± oluÅŸturma
    file_ext = upload_file.filename.split(".")[-1] if "." in upload_file.filename else "jpg"
    unique_filename = f"{str(uuid.uuid4())}.{file_ext}"
    file_path = os.path.join(folder_path, unique_filename)
    
    # DosyayÄ± kaydetme
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(upload_file.file, buffer)
    
    # TAM URL dÃ¶nÃ¼ÅŸÃ¼ (HTTPS) - URL birleÅŸtirme ile gÃ¼venli 
    relative_path = f"/static/uploads/{folder}/{unique_filename}"
    full_url = urljoin(settings.BACKEND_URL, relative_path)
    return full_url

# --- API Endpoints ---

# Ana sayfa verileri
@app.get("/api/home", response_model=Dict[str, Any])
def get_home_data(db: Session = Depends(get_db)):
    # Hero bÃ¶lÃ¼mÃ¼
    hero = db.query(models.SiteContent).filter(models.SiteContent.section == "hero").first()
    
    # HakkÄ±mÄ±zda bÃ¶lÃ¼mÃ¼
    about = db.query(models.SiteContent).filter(models.SiteContent.section == "about").first()
    
    # Footer bilgileri
    footer = db.query(models.SiteContent).filter(models.SiteContent.section == "footer").first()
    
    # Etkinlikler (son 4 - yaklaÅŸan)
    events = db.query(models.Event).limit(4).all()

    # Ana sayfada sanatÃ§Ä±larÄ± gÃ¶stermek iÃ§in router'dan Ã§ekmek daha doÄŸru olabilir
    # Ancak ÅŸimdilik boÅŸ liste dÃ¶ndÃ¼relim veya router'Ä± burada kullanalÄ±m
    try:
        # Router'dan sanatÃ§Ä±larÄ± Ã§ekmeyi deneyelim (get_db baÄŸÄ±mlÄ±lÄ±ÄŸÄ± saÄŸlanmalÄ±)
        artists_from_router = artists.get_artists(limit=5, db=db)
        artists_list = [artist for artist in artists_from_router] # response_model uyumu iÃ§in
    except Exception as e:
        app_logger.error(f"Ana sayfada sanatÃ§Ä±lar Ã§ekilirken hata: {e}")
        artists_list = [] # Hata durumunda boÅŸ liste
    
    return {
        "hero": hero.to_dict() if hero else None,
        "about": about.to_dict() if about else None,
        "footer": footer.to_dict() if footer else None,
        "artists": artists_list, # Router'dan gelen veya boÅŸ liste
        "events": [event.to_dict() for event in events]
    }

# --- Site Ä°Ã§eriÄŸi Endpoints (Router'dan geliyor) ---

@app.get("/")
def read_root():
    return {
        "app": "Live Music Venue CMS Backend API",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/api/v1")
def read_api_root():
    """API kÃ¶k dizini iÃ§in basit mesaj dÃ¶ndÃ¼rÃ¼r"""
    return {
        "message": "Live Music Venue CMS API v1 Ã§alÄ±ÅŸÄ±yor",
        "endpoints": {
            "artists": "/api/v1/artists",
            "events": "/api/v1/events",
            "hero-media": "/api/v1/hero-media",
            "content": "/api/v1/content",
            "messages": "/api/v1/messages"
        }
    }

@app.get("/health")
def health_check(db: Session = Depends(get_db)):
    try:
        # VeritabanÄ± baÄŸlantÄ±sÄ±nÄ± kontrol et
        db.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception as e:
        error_msg = str(e)
        app_logger.error(f"VeritabanÄ± baÄŸlantÄ± hatasÄ±: {error_msg}")
        db_status = "error"
    
    return {
        "status": "ok",
        "database": db_status,
        "api_version": "1.0.0"
    } 
