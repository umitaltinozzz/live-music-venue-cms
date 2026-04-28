from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from fastapi.encoders import jsonable_encoder

from app.models.messages import Message
from app.schemas.messages import MessageCreate, MessageUpdateReadState

class MessageCRUD:
    def get(self, db: Session, id: int) -> Optional[Message]:
        return db.query(Message).filter(Message.id == id).first()
        
    def get_all(self, db: Session, skip: int = 0, limit: int = 100) -> List[Message]:
        return db.query(Message).order_by(Message.received_at.desc()).offset(skip).limit(limit).all()
        
    def get_unread(self, db: Session) -> List[Message]:
        """Sadece okunmamÄ±ÅŸ mesajlarÄ± dÃ¶ndÃ¼rÃ¼r."""
        return db.query(Message).filter(Message.is_read == False).order_by(Message.received_at.desc()).all()
        
    def create(self, db: Session, obj_in: MessageCreate) -> Message:
        obj_in_data = jsonable_encoder(obj_in)
        db_obj = Message(**obj_in_data)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj
        
    def update_read_state(self, db: Session, id: int, obj_in: MessageUpdateReadState) -> Optional[Message]:
        db_obj = self.get(db, id)
        if not db_obj:
            return None
            
        db_obj.is_read = obj_in.is_read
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
messages = MessageCRUD() 
