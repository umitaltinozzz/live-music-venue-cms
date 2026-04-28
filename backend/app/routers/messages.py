from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.db.session import get_db
from app.crud import messages
from app.schemas.messages import MessageCreate, MessageInDB, MessageUpdateReadState
from app.routers.auth import verify_jwt

router = APIRouter()

@router.get("/", response_model=List[MessageInDB])
def get_messages(
    skip: int = 0, 
    limit: int = 100, 
    unread_only: bool = False,
    db: Session = Depends(get_db)
):
    """TÃ¼m mesajlarÄ± listele, unread_only=True ise sadece okunmamÄ±ÅŸ mesajlarÄ± listele"""
    if unread_only:
        return messages.get_unread(db)
    return messages.get_all(db, skip=skip, limit=limit)

@router.get("/{id}", response_model=MessageInDB)
def get_message(id: int, db: Session = Depends(get_db)):
    """Belirtilen mesajÄ± gÃ¶rÃ¼ntÃ¼le"""
    db_message = messages.get(db, id=id)
    if not db_message:
        raise HTTPException(
            status_code=404,
            detail="Mesaj bulunamadÄ±"
        )
    return db_message

@router.post("/", response_model=MessageInDB, status_code=status.HTTP_201_CREATED)
def create_message(message: MessageCreate, db: Session = Depends(get_db)):
    """Yeni bir iletiÅŸim mesajÄ± gÃ¶nder"""
    return messages.create(db, obj_in=message)

@router.patch("/{id}/read", response_model=MessageInDB)
def update_message_read_state(
    id: int, 
    read_state: MessageUpdateReadState, 
    db: Session = Depends(get_db)
):
    """Belirtilen mesajÄ±n okundu/okunmadÄ± durumunu gÃ¼ncelle"""
    db_message = messages.get(db, id=id)
    if not db_message:
        raise HTTPException(
            status_code=404,
            detail="Mesaj bulunamadÄ±"
        )
    
    return messages.update_read_state(db, id=id, obj_in=read_state)

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_message(id: int, db: Session = Depends(get_db)):
    """Belirtilen mesajÄ± sil"""
    db_message = messages.get(db, id=id)
    if not db_message:
        raise HTTPException(
            status_code=404,
            detail="Mesaj bulunamadÄ±"
        )
    
    messages.delete(db, id=id)
    return None 

# Mesaj silme (sadece admin)
@router.delete("/{message_id}", dependencies=[Depends(verify_jwt)])
def delete_message(id: int, db: Session = Depends(get_db)):
    """Belirtilen mesajÄ± sil"""
    db_message = messages.get(db, id=id)
    if not db_message:
        raise HTTPException(
            status_code=404,
            detail="Mesaj bulunamadÄ±"
        )
    
    messages.delete(db, id=id)
    return None 
