from __future__ import annotations

from typing import Annotated, Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from firebase_admin import auth

from app.config import settings
from app.firebase import get_firebase_app

bearer = HTTPBearer(auto_error=False)


def current_user_id(
    credentials: Annotated[Optional[HTTPAuthorizationCredentials], Depends(bearer)],
) -> str:
    if settings.allow_insecure_dev_auth:
        return credentials.credentials if credentials else "local-development-user"
    if not credentials or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="A Firebase ID token is required.",
        )
    try:
        decoded = auth.verify_id_token(credentials.credentials, app=get_firebase_app())
    except Exception as error:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="The Firebase ID token is invalid or expired.",
        ) from error
    user_id = decoded.get("uid")
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="The Firebase token has no uid.")
    return str(user_id)
