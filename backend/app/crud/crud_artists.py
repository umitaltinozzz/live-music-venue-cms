from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from fastapi.encoders import jsonable_encoder

from app.models.artists import Artist
from app.schemas.artists import ArtistCreate, ArtistUpdate

class ArtistCRUD:
    def get(self, db: Session, id: int) -> Optional[Artist]:
        return db.query(Artist).filter(Artist.id == id).first()
        
    def get_all(self, db: Session, skip: int = 0, limit: int = 100) -> List[Artist]:
        return db.query(Artist).order_by(Artist.name.asc()).offset(skip).limit(limit).all()
        
    def create(self, db: Session, obj_in: ArtistCreate) -> Artist:
        obj_in_data = jsonable_encoder(obj_in)
        db_obj = Artist(**obj_in_data)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj
        
    def update(self, db: Session, id: int, obj_in: ArtistUpdate) -> Optional[Artist]:
        db_obj = self.get(db, id)
        if not db_obj:
            return None
            
        update_data = obj_in.dict(exclude_unset=True)
        
        for field, value in update_data.items():
            setattr(db_obj, field, value)
                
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

# CRUD nesnesi oluÅŸtur
artists = ArtistCRUD() 
