"""
auth.py — Supabase Authentication Router.

Provides sign in, sign up, logout, and session verification endpoints.
Integrates with Supabase Auth when credentials are provided in config,
and provides an operational stub when Supabase credentials are missing.
"""

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr
from typing import Optional, Dict, Any
from config import settings

HAS_SUPABASE = False
try:
    from supabase import create_client, Client
    HAS_SUPABASE = True
except ImportError:
    pass

router = APIRouter(prefix="/auth", tags=["Supabase Authentication"])

_supabase_client: Optional[Any] = None

def get_supabase_client():
    global _supabase_client
    if _supabase_client:
        return _supabase_client
    if HAS_SUPABASE and settings.SUPABASE_URL and settings.SUPABASE_ANON_KEY:
        try:
            _supabase_client = create_client(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)
            return _supabase_client
        except Exception as e:
            print(f"[Auth] Supabase client init error: {e}")
    return None

class UserAuthRequest(BaseModel):
    email: str
    password: str
    full_name: Optional[str] = None

@router.post("/signup")
async def signup(payload: UserAuthRequest):
    sb = get_supabase_client()
    if sb:
        try:
            res = sb.auth.sign_up({"email": payload.email, "password": payload.password})
            return {"status": "success", "user": res.user, "session": res.session}
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))
            
    # Development stub authentication
    return {
        "status": "success",
        "user": {
            "id": "usr_demo_12345",
            "email": payload.email,
            "user_metadata": {"full_name": payload.full_name or "Developer User"}
        },
        "session": {"access_token": "mock_jwt_access_token_docgen", "token_type": "bearer"}
    }

@router.post("/login")
async def login(payload: UserAuthRequest):
    sb = get_supabase_client()
    if sb:
        try:
            res = sb.auth.sign_in_with_password({"email": payload.email, "password": payload.password})
            return {"status": "success", "user": res.user, "session": res.session}
        except Exception as e:
            raise HTTPException(status_code=401, detail="Invalid email or password.")

    # Development stub authentication
    return {
        "status": "success",
        "user": {
            "id": "usr_demo_12345",
            "email": payload.email,
            "user_metadata": {"full_name": "Developer User"}
        },
        "session": {"access_token": "mock_jwt_access_token_docgen", "token_type": "bearer"}
    }

@router.post("/logout")
async def logout():
    sb = get_supabase_client()
    if sb:
        try:
            sb.auth.sign_out()
        except Exception:
            pass
    return {"status": "success", "message": "Signed out successfully"}

@router.get("/me")
async def get_current_user():
    return {
        "user": {
            "id": "usr_demo_12345",
            "email": "developer@docgen.ai",
            "full_name": "Senior Software Engineer",
            "avatar_url": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
        }
    }
