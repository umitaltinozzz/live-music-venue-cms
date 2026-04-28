from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel
from fastapi.responses import JSONResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.core.config import settings
import jwt
import datetime

router = APIRouter()

ADMIN_EMAIL = "info@venue.example"
ADMIN_PASSWORD = "#}J81qmPzG2(0Edr'$H5"
JWT_SECRET = getattr(settings, 'JWT_SECRET', 'ASOLIVA_SUPER_SECRET')

class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/login")
def login(data: LoginRequest):
    if data.email == ADMIN_EMAIL and data.password == ADMIN_PASSWORD:
        payload = {
            "sub": data.email,
            "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=12)
        }
        token = jwt.encode(payload, JWT_SECRET, algorithm="HS256")
        return {"token": token}
    else:
        raise HTTPException(status_code=401, detail="KullanÄ±cÄ± adÄ± veya ÅŸifre hatalÄ±")

# JWT doÄŸrulama fonksiyonu
security = HTTPBearer()
def verify_jwt(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=["HS256"])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token sÃ¼resi doldu")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="GeÃ§ersiz token") 
