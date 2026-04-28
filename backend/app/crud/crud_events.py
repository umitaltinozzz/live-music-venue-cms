from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from fastapi.encoders import jsonable_encoder
from datetime import datetime

from app.models.events import Event
from app.schemas.events import EventCreate, EventUpdate

class EventCRUD:
    def get(self, db: Session, id: int) -> Optional[Event]:
        return db.query(Event).filter(Event.id == id).first()
        
    def get_all(self, db: Session, skip: int = 0, limit: int = 100) -> List[Event]:
        return db.query(Event).order_by(Event.event_datetime.asc()).offset(skip).limit(limit).all()
        
    def get_upcoming(self, db: Session, limit: int = 10) -> List[Event]:
        """Sadece gelecekteki etkinlikleri dÃ¶ndÃ¼rÃ¼r."""
        now = datetime.now()
        return db.query(Event).filter(Event.event_datetime >= now).order_by(Event.event_datetime.asc()).limit(limit).all()
        
    def create(self, db: Session, obj_in: EventCreate) -> Event:
        obj_in_data = jsonable_encoder(obj_in)
        db_obj = Event(**obj_in_data)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj
        
    def update(self, db: Session, id: int, obj_in: EventUpdate) -> Optional[Event]:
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
events = EventCRUD() 
