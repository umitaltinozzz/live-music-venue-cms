import os
import boto3
import uuid
import mimetypes
from botocore.exceptions import ClientError
from fastapi import HTTPException
import logging

# Loglama yapÄ±landÄ±rmasÄ±
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Ortam deÄŸiÅŸkenlerinden R2 bilgilerini al
R2_ACCOUNT_ID = os.getenv('R2_ACCOUNT_ID')
R2_ACCESS_KEY_ID = os.getenv('R2_ACCESS_KEY_ID')
R2_SECRET_ACCESS_KEY = os.getenv('R2_SECRET_ACCESS_KEY')
R2_BUCKET_NAME = os.getenv('R2_BUCKET_NAME')
R2_PUBLIC_URL = os.getenv('R2_PUBLIC_URL')

# Endpoint URL'i oluÅŸtur
R2_ENDPOINT_URL = f"https://{R2_ACCOUNT_ID}.r2.cloudflarestorage.com" if R2_ACCOUNT_ID else os.getenv('R2_ENDPOINT_URL')

# Gerekli bilgilerin var olup olmadÄ±ÄŸÄ±nÄ± kontrol et
if not all([R2_ENDPOINT_URL, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME]):
    logger.error("R2 yapÄ±landÄ±rma deÄŸiÅŸkenleri eksik! LÃ¼tfen ortam deÄŸiÅŸkenlerini kontrol edin.")
    logger.error(f"R2_ENDPOINT_URL: {'Var' if R2_ENDPOINT_URL else 'Yok'}")
    logger.error(f"R2_ACCESS_KEY_ID: {'Var' if R2_ACCESS_KEY_ID else 'Yok'}")
    logger.error(f"R2_SECRET_ACCESS_KEY: {'Var' if R2_SECRET_ACCESS_KEY else 'Yok'}")
    logger.error(f"R2_BUCKET_NAME: {'Var' if R2_BUCKET_NAME else 'Yok'}")
    # raise ValueError("R2 yapÄ±landÄ±rma deÄŸiÅŸkenleri eksik!")


class R2Client:
    def __init__(self):
        try:
            self.client = boto3.client(
                's3',  # R2, S3 API uyumlu
                endpoint_url=R2_ENDPOINT_URL,
                aws_access_key_id=R2_ACCESS_KEY_ID,
                aws_secret_access_key=R2_SECRET_ACCESS_KEY,
                region_name='auto',  # R2 iÃ§in genellikle 'auto' kullanÄ±lÄ±r
            )
            self.bucket_name = R2_BUCKET_NAME
            self.public_url_base = R2_PUBLIC_URL
            logger.info(f"R2 Client baÅŸlatÄ±ldÄ±. Bucket: {self.bucket_name}")
            logger.info(f"Public URL Base: {self.public_url_base or 'TanÄ±mlanmamÄ±ÅŸ'}")
        except Exception as e:
            logger.error(f"R2 Client baÅŸlatÄ±lÄ±rken hata: {str(e)}")
            raise HTTPException(status_code=500, detail="Depolama servisi baÅŸlatÄ±lamadÄ±.")

    def upload_file(self, file_data: bytes, original_filename: str, folder: str = "uploads") -> dict:
        """DosyayÄ± R2'ye yÃ¼kler ve public URL ile dosya yolunu dÃ¶ndÃ¼rÃ¼r."""
        try:
            file_ext = os.path.splitext(original_filename)[1].lower()
            unique_filename = f"{folder}/{uuid.uuid4()}{file_ext}"
            content_type = mimetypes.guess_type(original_filename)[0] or "application/octet-stream"

            logger.info(f"R2'ye dosya yÃ¼kleniyor:")
            logger.info(f"  Bucket: {self.bucket_name}")
            logger.info(f"  Dosya Yolu (Key): {unique_filename}")
            logger.info(f"  Content-Type: {content_type}")
            logger.info(f"  Dosya Boyutu: {len(file_data)} bytes")

            # DosyayÄ± R2'ye yÃ¼kle
            self.client.put_object(
                Bucket=self.bucket_name,
                Key=unique_filename,
                Body=file_data,
                ContentType=content_type,
            )

            # Public URL'i oluÅŸtur (varsa)
            if self.public_url_base:
                # URL base sonunda / varsa kaldÄ±r, dosya yolu baÅŸÄ±nda / varsa kaldÄ±r
                file_url = f"{self.public_url_base.rstrip('/')}/{unique_filename.lstrip('/')}"
            else:
                # Public URL base tanÄ±mlÄ± deÄŸilse, sadece dosya yolunu dÃ¶ndÃ¼r
                logger.warning("R2_PUBLIC_URL ortam deÄŸiÅŸkeni tanÄ±mlÄ± deÄŸil. Tam dosya URL'i oluÅŸturulamadÄ±.")
                file_url = None

            logger.info(f"R2 yÃ¼kleme baÅŸarÄ±lÄ±. Dosya Yolu: {unique_filename}, URL: {file_url}")

            return {
                "success": True,
                "file_path": unique_filename,  # Sadece R2 iÃ§indeki yol (key)
                "file_url": file_url  # Tam public URL (varsa)
            }

        except ClientError as e:
            error_code = e.response['Error']['Code']
            error_message = e.response['Error']['Message']
            logger.error(f"R2 yÃ¼kleme hatasÄ± (ClientError): {error_code} - {error_message}")
            raise HTTPException(status_code=500, detail=f"Dosya yÃ¼klenirken hata oluÅŸtu: {error_code}")
        except Exception as e:
            logger.error(f"R2 yÃ¼kleme sÄ±rasÄ±nda genel hata: {str(e)}")
            raise HTTPException(status_code=500, detail=f"Dosya yÃ¼klenirken beklenmedik bir hata oluÅŸtu.")

    def delete_file(self, file_path: str) -> dict:
        """DosyayÄ± R2'den siler."""
        try:
            logger.info(f"R2'den dosya siliniyor: Bucket={self.bucket_name}, Key={file_path}")
            response = self.client.delete_object(
                Bucket=self.bucket_name,
                Key=file_path
            )
            logger.info(f"R2 silme iÅŸlemi baÅŸarÄ±lÄ±. YanÄ±t Kodu: {response.get('ResponseMetadata', {}).get('HTTPStatusCode')}")
            return {"success": True, "detail": "Dosya baÅŸarÄ±yla silindi."}
        except ClientError as e:
            error_code = e.response['Error']['Code']
            error_message = e.response['Error']['Message']
            logger.error(f"R2 silme hatasÄ± (ClientError): {error_code} - {error_message}")
            # Dosya bulunamazsa (NoSuchKey) hata vermek yerine baÅŸarÄ±lÄ± kabul edilebilir
            if error_code == 'NoSuchKey':
                logger.warning(f"Silinmek istenen dosya R2'de bulunamadÄ±: {file_path}")
                return {"success": True, "detail": "Dosya zaten mevcut deÄŸil."}
            raise HTTPException(status_code=500, detail=f"Dosya silinirken hata oluÅŸtu: {error_code}")
        except Exception as e:
            logger.error(f"R2 silme sÄ±rasÄ±nda genel hata: {str(e)}")
            raise HTTPException(status_code=500, detail=f"Dosya silinirken beklenmedik bir hata oluÅŸtu.")


# Singleton instance
r2_client = R2Client() 
