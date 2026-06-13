from fastapi.testclient import TestClient

from app.auth import current_user_id
from app.main import app
from app.repository import get_repository


class FakeRepository:
    def __init__(self):
        self.states = {}

    def load(self, user_id):
        return self.states.get(user_id)

    def save(self, user_id, state):
        self.states[user_id] = state


repository = FakeRepository()
app.dependency_overrides[current_user_id] = lambda: "test-user"
app.dependency_overrides[get_repository] = lambda: repository
client = TestClient(app)


def valid_state():
    return {
        "schemaVersion": 3,
        "athletes": [],
        "goals": [],
        "strengthGoals": [],
        "programTemplates": [],
        "programEnrollments": [],
        "workoutLogs": [],
        "conditioningLogs": [],
        "rehabLogs": [],
        "pullupLogs": [],
        "nutritionLogs": [],
        "weeklyCheckIns": [],
        "threeWeekReviews": [],
        "rabbitCoachRecommendations": [],
        "rabbitMeasurementLogs": [],
        "customExercises": [],
        "weeklyCoachReports": [],
    }


def test_health():
    assert client.get("/api/health").json() == {"status": "ok", "storage": "firestore", "auth": "firebase"}


def test_state_round_trip_is_scoped_to_authenticated_user():
    state = valid_state()
    assert client.put("/api/training-state", json=state).status_code == 204
    assert client.get("/api/training-state").json() == state
    assert list(repository.states) == ["test-user"]


def test_rejects_incomplete_state():
    state = valid_state()
    state.pop("workoutLogs")
    assert client.put("/api/training-state", json=state).status_code == 422
