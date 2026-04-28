"""
Supabase entegrasyonu iÃ§in yardÄ±mcÄ± fonksiyonlar.
YapÄ±landÄ±rmayÄ± `app.core.config.settings` Ã¼zerinden alÄ±r.
"""
import os
import httpx
import mimetypes
from typing import Optional, Dict, Any
from app.core.config import settings # Settings objesini import et

class SupabaseStorage:
    """Supabase Storage iÅŸlemleri iÃ§in yardÄ±mcÄ± sÄ±nÄ±f"""
    
    def __init__(self):
        # YapÄ±landÄ±rmayÄ± settings nesnesinden al
        self.enabled = settings.SUPABASE_URL and settings.SUPABASE_KEY and settings.SUPABASE_BUCKET
        self.project_url = settings.SUPABASE_URL
        self.anon_key = settings.SUPABASE_KEY
        self.bucket = settings.SUPABASE_BUCKET
        
        if self.enabled:
            self.storage_url = f"{self.project_url}/storage/v1"
            self.headers = {
                "apikey": self.anon_key,
                "Authorization": f"Bearer {self.anon_key}"
            }
        else:
            self.storage_url = ""
            self.headers = {}
            print("âš ï¸ Supabase yapÄ±landÄ±rmasÄ± eksik, SupabaseStorage devre dÄ±ÅŸÄ±.")
    
    async def upload_file(self, file_content: bytes, file_name: str, folder: str) -> Optional[str]:
        """
        DosyayÄ± Supabase Storage'a yÃ¼kler ve public URL dÃ¶ndÃ¼rÃ¼r
        
        Args:
            file_content: YÃ¼klenecek dosya iÃ§eriÄŸi
            file_name: YÃ¼klenecek dosya adÄ±
            folder: DosyanÄ±n yÃ¼kleneceÄŸi klasÃ¶r
            
        Returns:
            Supabase public URL veya None (hata durumunda)
        """
        if not self.enabled:
            print("Supabase devre dÄ±ÅŸÄ±, yÃ¼kleme yapÄ±lamadÄ±.")
            return None
        
        # Mime type belirleme
        content_type, _ = mimetypes.guess_type(file_name)
        if not content_type:
            content_type = "application/octet-stream"
        
        # YÃ¼kleme yolu
        # GÃ¼venlik iÃ§in dosya adÄ±nÄ± sanitize etme veya UUID kullanma dÃ¼ÅŸÃ¼nÃ¼lebilir
        path = f"{folder}/{file_name}"
        upload_url = f"{self.storage_url}/object/{self.bucket}/{path}"
        
        # YÃ¼kleme iÅŸlemi
        upload_headers = {
            **self.headers,
            "Content-Type": content_type
        }
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    upload_url,
                    headers=upload_headers,
                    content=file_content
                )
                
                if response.status_code in (200, 201):
                    # Public URL dÃ¶ndÃ¼r
                    public_url = f"{self.project_url}/storage/v1/object/public/{self.bucket}/{path}"
                    return public_url
                else:
                    print(f"Supabase yÃ¼kleme hatasÄ±: {response.status_code} - {response.text}")
                    return None
                    
        except httpx.RequestError as e:
            print(f"Supabase yÃ¼kleme isteÄŸi hatasÄ±: {str(e)}")
            return None
        except Exception as e:
            print(f"Supabase yÃ¼kleme sÄ±rasÄ±nda beklenmedik hata: {str(e)}")
            return None
    
    async def delete_file(self, path: str) -> bool:
        """
        Supabase Storage'dan dosya siler
        
        Args:
            path: Silinecek dosya yolu (folder/filename ÅŸeklinde)
            
        Returns:
            Ä°ÅŸlem baÅŸarÄ±lÄ± ise True, deÄŸilse False
        """
        if not self.enabled:
            print("Supabase devre dÄ±ÅŸÄ±, silme yapÄ±lamadÄ±.")
            return False
        
        delete_url = f"{self.storage_url}/object/{self.bucket}/{path}"
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.delete(
                    delete_url,
                    headers=self.headers
                )
                
                return response.status_code in (200, 204)
                
        except httpx.RequestError as e:
            print(f"Supabase silme isteÄŸi hatasÄ±: {str(e)}")
            return False
        except Exception as e:
            print(f"Supabase silme sÄ±rasÄ±nda beklenmedik hata: {str(e)}")
            return False

# Tek bir instance oluÅŸtur
supabase_storage = SupabaseStorage() 
