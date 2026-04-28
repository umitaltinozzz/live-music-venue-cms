from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from fastapi.encoders import jsonable_encoder

from app.models.site_content import SiteContent
from app.schemas.site_content import SiteContentBase, SiteContentUpdate

class SiteContentCRUD:
    def get(self, db: Session, section_key: str) -> Optional[SiteContent]:
        return db.query(SiteContent).filter(SiteContent.section_key == section_key).first()
        
    def get_all(self, db: Session) -> List[SiteContent]:
        return db.query(SiteContent).all()
        
    def create_or_update(self, db: Session, section_key: str, obj_in: SiteContentUpdate) -> SiteContent:
        """
        Belirtilen section_key iÃ§in iÃ§eriÄŸi gÃ¼nceller veya yoksa oluÅŸturur
        """
        db_obj = self.get(db, section_key)
        
        if db_obj:
            # Var olan iÃ§erik, gÃ¼ncelle
            update_data = obj_in.dict(exclude_unset=True)
            
            for field, value in update_data.items():
                setattr(db_obj, field, value)
        else:
            # Yeni iÃ§erik oluÅŸtur
            content_data = obj_in.dict()
            db_obj = SiteContent(section_key=section_key, **content_data)
            
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj
        
    def delete(self, db: Session, section_key: str) -> bool:
        db_obj = self.get(db, section_key)
        if not db_obj:
            return False
            
        db.delete(db_obj)
        db.commit()
        return True

# CRUD nesnesi oluÅŸtur
site_content = SiteContentCRUD() 
