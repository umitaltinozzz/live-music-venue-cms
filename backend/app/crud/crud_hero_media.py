from sqlalchemy.orm import Session
from typing import List, Optional
from fastapi.encoders import jsonable_encoder

from app.models.hero_media import HeroMedia
from app.schemas.hero_media import HeroMediaCreate, HeroMediaUpdate

class HeroMediaCRUD:
    def get(self, db: Session, id: int) -> Optional[HeroMedia]:
        return db.query(HeroMedia).filter(HeroMedia.id == id).first()
        
    def get_all(self, db: Session, skip: int = 0, limit: int = 100) -> List[HeroMedia]:
        return db.query(HeroMedia).order_by(HeroMedia.display_order.asc()).offset(skip).limit(limit).all()
        
    def create(self, db: Session, obj_in: HeroMediaCreate) -> HeroMedia:
        obj_in_data = jsonable_encoder(obj_in)
        db_obj = HeroMedia(**obj_in_data)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj
        
    def update(self, db: Session, id: int, obj_in: HeroMediaUpdate) -> Optional[HeroMedia]:
        db_obj = self.get(db, id)
        if not db_obj:
            return None
            
        obj_data = jsonable_encoder(db_obj)
        update_data = obj_in.dict(exclude_unset=True)
        
        for field in obj_data:
            if field in update_data:
                setattr(db_obj, field, update_data[field])
                
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj
        
    def delete(self, db: Session, id: int) -> bool:
        db_obj = self.get(db, id)
        if not db_obj:
            return False
            
        db.delete(db_obj)
        db.commit()
        return True
        
    def update_order(self, db: Session, id_list: List[int]) -> List[HeroMedia]:
        """
        Medya listesinin gÃ¶sterim sÄ±rasÄ±nÄ± gÃ¼nceller.
        id_list: SÄ±ralÄ± olarak medya ID'lerini iÃ§eren liste
        """
        results = []
        for idx, id in enumerate(id_list):
            db_obj = self.get(db, id)
            if db_obj:
                db_obj.display_order = idx
                db.add(db_obj)
                results.append(db_obj)
                
        db.commit()
        return results

# CRUD nesnesi oluÅŸtur
hero_media = HeroMediaCRUD() 
