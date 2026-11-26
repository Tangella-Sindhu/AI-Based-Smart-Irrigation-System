from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.auth import REVOKED_TOKENS, get_current_user, hash_password, security, verify_password, create_access_token
from app.database import get_db
from app.models import User
from app.schemas import UserCreate, UserLogin, UserUpdate, ChangePassword

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register")
def register_user(user: UserCreate, db: Session = Depends(get_db)):
    normalized_email = user.email.strip().lower()
    normalized_phone = user.phone_number.strip()

    try:
        existing_user = db.query(User).filter(User.email == normalized_email).first()
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")

        existing_phone = db.query(User).filter(User.phone_number == normalized_phone).first()
        if existing_phone:
            raise HTTPException(status_code=400, detail="Phone number already registered")

        new_user = User(
            name=user.name.strip(),
            phone_number=normalized_phone,
            email=normalized_email,
            password=hash_password(user.password),
            preferred_language=user.preferred_language.strip() or "English"
        )

        db.add(new_user)
        db.commit()
        return {"message": "SUCCESS"}

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/login")
def login(user: UserLogin, db: Session = Depends(get_db)):
    normalized_email = user.email.strip().lower()

    try:
        existing_user = db.query(User).filter(User.email == normalized_email).first()
        if not existing_user:
            raise HTTPException(status_code=404, detail="User not found")

        if not verify_password(user.password, existing_user.password):
            raise HTTPException(status_code=401, detail="Invalid password")

        access_token = create_access_token({
            "sub": str(existing_user.user_id),
            "email": existing_user.email
        })

        return {
            "message": "Login Successful",
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "user_id": existing_user.user_id,
                "name": existing_user.name,
                "email": existing_user.email,
                "phone_number": existing_user.phone_number,
                "preferred_language": existing_user.preferred_language
            }
        }

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/me")
def get_me(current_user: dict = Depends(get_current_user)):
    return {"user": current_user}


@router.put("/me")
def update_me(updated: UserUpdate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    try:
        user = db.query(User).filter(User.user_id == int(current_user["user_id"]) ).first()
        if user is None:
            raise HTTPException(status_code=404, detail="User not found")

        # Check uniqueness for email and phone if provided
        if updated.email and updated.email.strip().lower() != user.email:
            existing = db.query(User).filter(User.email == updated.email.strip().lower()).first()
            if existing and existing.user_id != user.user_id:
                raise HTTPException(status_code=400, detail="Email already registered")
            user.email = updated.email.strip().lower()

        if updated.phone_number and updated.phone_number.strip() != user.phone_number:
            existing = db.query(User).filter(User.phone_number == updated.phone_number.strip()).first()
            if existing and existing.user_id != user.user_id:
                raise HTTPException(status_code=400, detail="Phone number already registered")
            user.phone_number = updated.phone_number.strip()

        if updated.name:
            user.name = updated.name.strip()

        if updated.preferred_language:
            user.preferred_language = updated.preferred_language.strip()

        db.add(user)
        db.commit()

        return {"message": "SUCCESS", "user": {
            "user_id": user.user_id,
            "name": user.name,
            "email": user.email,
            "phone_number": user.phone_number,
            "preferred_language": user.preferred_language
        }}

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/change-password")
def change_password(payload: ChangePassword, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    try:
        user = db.query(User).filter(User.user_id == int(current_user["user_id"]) ).first()
        if user is None:
            raise HTTPException(status_code=404, detail="User not found")

        # Verify current password
        if not verify_password(payload.current_password, user.password):
            raise HTTPException(status_code=401, detail="Invalid current password")

        # Hash and set new password
        user.password = hash_password(payload.new_password)
        db.add(user)
        db.commit()

        return {"message": "Password changed"}

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/logout")
def logout(credentials: HTTPAuthorizationCredentials = Depends(security)):
    REVOKED_TOKENS.add(credentials.credentials)
    return {"message": "Logout Successful"}

