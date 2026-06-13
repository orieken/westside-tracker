from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict


class TrainingState(BaseModel):
    model_config = ConfigDict(extra="allow")

    schemaVersion: Literal[3]
    athletes: list[Any]
    goals: list[Any]
    strengthGoals: list[Any]
    programTemplates: list[Any]
    programEnrollments: list[Any]
    workoutLogs: list[Any]
    conditioningLogs: list[Any]
    rehabLogs: list[Any]
    pullupLogs: list[Any]
    nutritionLogs: list[Any]
    weeklyCheckIns: list[Any]
    threeWeekReviews: list[Any]
    rabbitCoachRecommendations: list[Any]
    rabbitMeasurementLogs: list[Any]
    customExercises: list[Any]
    weeklyCoachReports: list[Any]
