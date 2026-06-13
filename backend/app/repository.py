from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from google.cloud import firestore

from app.firebase import get_firestore_client


class TrainingStateRepository:
    def __init__(self, client=None):
        self.client = client or get_firestore_client()

    def _document(self, user_id: str):
        return (
            self.client.collection("users")
            .document(user_id)
            .collection("training_state")
            .document("current")
        )

    def load(self, user_id: str) -> dict[str, Any] | None:
        snapshot = self._document(user_id).get()
        if not snapshot.exists:
            return None
        document = snapshot.to_dict() or {}
        return document.get("state")

    def save(self, user_id: str, state: dict[str, Any]) -> None:
        self._document(user_id).set(
            {
                "schemaVersion": state["schemaVersion"],
                "state": state,
                "updatedAt": firestore.SERVER_TIMESTAMP,
                "updatedAtClientFallback": datetime.now(timezone.utc).isoformat(),
            }
        )


def get_repository() -> TrainingStateRepository:
    return TrainingStateRepository()
