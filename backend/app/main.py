from __future__ import annotations

from typing import Annotated

from fastapi import Body, Depends, FastAPI, HTTPException, Response, status
from fastapi.middleware.cors import CORSMiddleware

from app.auth import current_user_id
from app.config import settings
from app.models import TrainingState
from app.repository import TrainingStateRepository, get_repository

app = FastAPI(
    title="Westside Tracker Sync API",
    version="0.1.0",
    description="Private Firebase-authenticated cloud persistence for the training tracker.",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_credentials=True,
    allow_methods=["GET", "PUT", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.get("/health")
@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "storage": "firestore", "auth": "firebase"}


@app.get("/api/training-state")
def load_training_state(
    user_id: Annotated[str, Depends(current_user_id)],
    repository: Annotated[TrainingStateRepository, Depends(get_repository)],
) -> dict:
    state = repository.load(user_id)
    if state is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No cloud training state exists yet.")
    return TrainingState.model_validate(state).model_dump(mode="json")


@app.put("/api/training-state", status_code=status.HTTP_204_NO_CONTENT)
def save_training_state(
    user_id: Annotated[str, Depends(current_user_id)],
    repository: Annotated[TrainingStateRepository, Depends(get_repository)],
    state: Annotated[TrainingState, Body()],
) -> Response:
    repository.save(user_id, state.model_dump(mode="json"))
    return Response(status_code=status.HTTP_204_NO_CONTENT)
