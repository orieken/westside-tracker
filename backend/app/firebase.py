from __future__ import annotations

from functools import lru_cache

import firebase_admin
from firebase_admin import firestore

from app.config import settings


@lru_cache
def get_firebase_app() -> firebase_admin.App:
    try:
        return firebase_admin.get_app()
    except ValueError:
        options = {"projectId": settings.firebase_project_id} if settings.firebase_project_id else None
        return firebase_admin.initialize_app(options=options)


@lru_cache
def get_firestore_client():
    return firestore.client(app=get_firebase_app())
