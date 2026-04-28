import json
import os
from typing import List

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings

DEFAULT_BACKEND_URL = "http://localhost:8000"
DEFAULT_FRONTEND_URL = "http://localhost:3001"
DEFAULT_DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/venue_cms_db"


class Settings(BaseSettings):
    PROJECT_NAME: str = "Live Music Venue CMS API"
    API_V1_STR: str = "/api/v1"

    CONTACT_EMAIL: str = "contact@example.com"

    DATABASE_URL: str = Field(default=DEFAULT_DATABASE_URL)
    BACKEND_URL: str = Field(default=DEFAULT_BACKEND_URL)
    FRONTEND_URL: str = Field(default=DEFAULT_FRONTEND_URL)

    SUPABASE_URL: str = ""
    SUPABASE_KEY: str = ""
    SUPABASE_BUCKET: str = "uploads"

    CORS_ORIGINS: str | List[str] = Field(default=DEFAULT_FRONTEND_URL)

    STATIC_DIR: str = "app/static"
    UPLOADS_DIR: str = "app/static/uploads"

    DEBUG: bool = Field(default=False)
    USE_JWT: bool = True
    CSRF_PROTECTION: bool = False
    ENFORCE_HTTPS: bool = False

    @field_validator("CORS_ORIGINS", mode="before")
    def assemble_cors_origins(cls, value):
        if isinstance(value, str):
            if value.startswith("[") and value.endswith("]"):
                try:
                    return json.loads(value)
                except json.JSONDecodeError:
                    pass
            return [origin.strip() for origin in value.split(",") if origin.strip()]

        if isinstance(value, list):
            return value

        return [DEFAULT_FRONTEND_URL]

    model_config = {
        "env_file": ".env" if os.path.exists(".env") else None,
        "case_sensitive": True,
        "populate_by_name": True,
        "env_prefix": "",
        "extra": "ignore",
    }


settings = Settings()

os.makedirs(settings.STATIC_DIR, exist_ok=True)
os.makedirs(settings.UPLOADS_DIR, exist_ok=True)

