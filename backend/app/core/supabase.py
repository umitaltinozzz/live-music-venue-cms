import os
import httpx
import io
from typing import Optional, Dict, Any
from app.core.config import settings
import logging  # Loglama iÃ§in import et

# Loglama yapÄ±landÄ±rmasÄ±
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class SupabaseClient:
    def __init__(self):
        self.api_url = settings.SUPABASE_URL
        self.api_key = settings.SUPABASE_KEY
        self.bucket_name = settings.SUPABASE_BUCKET
        
        logger.info(f"Supabase Client baÅŸlatÄ±ldÄ±. URL: {self.api_url}, Bucket: {self.bucket_name}")
        
        # URL'leri hazÄ±rla
        self.storage_url = f"{self.api_url}/storage/v1"
        self.bucket_url = f"{self.storage_url}/bucket/{self.bucket_name}"
        
        # HTTP istemcisini hazÄ±rla
        self.client = httpx.Client(timeout=30.0)
        self.client.headers.update({
            "apikey": self.api_key,
            "Authorization": f"Bearer {self.api_key}"
        })
    
    def upload_file(self, file_data: bytes, file_path: str, content_type: str = "image/jpeg") -> Dict[str, Any]:
        """DosyayÄ± Supabase'e yÃ¼kle"""
        # YÃ¼kleme URL'si
        upload_url = f"{self.storage_url}/object/{self.bucket_name}/{file_path}"
        
        # GÃ¶nderilecek verileri logla
        logger.info(f"Supabase'e dosya yÃ¼kleniyor:")
        logger.info(f"  URL: {upload_url}")
        logger.info(f"  Content-Type: {content_type}")
        logger.info(f"  Dosya Boyutu: {len(file_data)} bytes")
        logger.info(f"  Dosya Yolu (path): {file_path}")
        
        try:
            # DosyayÄ± yÃ¼kle
            response = self.client.post(
                upload_url,
                content=file_data,
                headers={
                    "Content-Type": content_type,
                    "x-upsert": "true" # Dosya varsa Ã¼zerine yaz
                }
            )
            
            # YanÄ±tÄ± logla
            logger.info(f"Supabase yanÄ±t kodu: {response.status_code}")
            
            # YanÄ±tÄ± kontrol et
            response.raise_for_status() # Hata varsa burada exception fÄ±rlatÄ±r
            
            # YanÄ±tÄ± JSON'dan Python sÃ¶zlÃ¼ÄŸÃ¼ne Ã§evir (varsa)
            try:
                result = response.json()
                logger.info(f"Supabase yanÄ±t iÃ§eriÄŸi: {result}")
            except Exception as json_err:
                logger.warning(f"Supabase yanÄ±tÄ± JSON deÄŸil veya boÅŸ: {json_err}")
                result = {} # BaÅŸarÄ±lÄ± ama iÃ§erik yoksa boÅŸ dict ata
            
            # Tam URL'yi oluÅŸtur
            public_url = f"{self.api_url}/storage/v1/object/public/{self.bucket_name}/{file_path}"
            
            return {
                "path": file_path,
                "url": public_url,
                **result
            }
        except httpx.HTTPStatusError as e:
            logger.error(f"Supabase yÃ¼kleme hatasÄ± (HTTPStatusError): {e.response.status_code} - {e.response.text}")
            raise e
        except Exception as e:
            logger.error(f"Supabase yÃ¼kleme sÄ±rasÄ±nda genel hata: {str(e)}")
            raise e
    
    def get_file_url(self, file_path: str) -> str:
        """DosyanÄ±n public URL'sini dÃ¶ndÃ¼r"""
        return f"{self.api_url}/storage/v1/object/public/{self.bucket_name}/{file_path}"
    
    def delete_file(self, file_path: str) -> Dict[str, Any]:
        """DosyayÄ± Supabase'den sil"""
        # Silme URL'si
        delete_url = f"{self.storage_url}/object/{self.bucket_name}/{file_path}"
        logger.info(f"Supabase'den dosya siliniyor: {delete_url}")
        
        try:
            # DosyayÄ± sil
            response = self.client.delete(delete_url)
            logger.info(f"Supabase silme yanÄ±t kodu: {response.status_code}")
            
            # YanÄ±tÄ± kontrol et
            response.raise_for_status()
            
            # YanÄ±tÄ± JSON'dan Python sÃ¶zlÃ¼ÄŸÃ¼ne Ã§evir
            return response.json()
        except httpx.HTTPStatusError as e:
            logger.error(f"Supabase silme hatasÄ± (HTTPStatusError): {e.response.status_code} - {e.response.text}")
            raise e
        except Exception as e:
            logger.error(f"Supabase silme sÄ±rasÄ±nda genel hata: {str(e)}")
            raise e

# Singleton instance
supabase = SupabaseClient() 
