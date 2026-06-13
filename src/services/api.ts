import type { AthletePackage, TrainingState, WeeklyCoachReport } from '@/types/training'

export interface TrainingApi {
  healthCheck(): Promise<void>
  loadTrainingState(): Promise<TrainingState>
  saveTrainingState(state: TrainingState): Promise<void>
  loadAthletePackage(athleteId: string): Promise<AthletePackage>
  saveAthletePackage(payload: AthletePackage): Promise<void>
  generateWeeklyCoachReport(state: TrainingState): Promise<WeeklyCoachReport>
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (!response.ok) throw new Error(`FastAPI request failed with status ${response.status}.`)
  return response.json() as Promise<T>
}

function isTrainingState(value: unknown): value is TrainingState {
  const state = value as TrainingState
  return state?.schemaVersion === 3 && [
    state.athletes,
    state.goals,
    state.strengthGoals,
    state.programTemplates,
    state.programEnrollments,
    state.workoutLogs,
    state.conditioningLogs,
    state.rehabLogs,
    state.pullupLogs,
    state.nutritionLogs,
    state.weeklyCheckIns,
    state.threeWeekReviews,
    state.rabbitCoachRecommendations,
    state.rabbitMeasurementLogs,
    state.customExercises,
    state.weeklyCoachReports,
  ].every(Array.isArray)
}

export class FastApiTrainingClient implements TrainingApi {
  constructor(
    private readonly baseUrl: string,
    private readonly tokenProvider?: () => Promise<string>,
  ) {}

  private async authorizedHeaders(contentType = false): Promise<HeadersInit> {
    const headers: Record<string, string> = {}
    if (contentType) headers['Content-Type'] = 'application/json'
    if (this.tokenProvider) headers.Authorization = `Bearer ${await this.tokenProvider()}`
    return headers
  }

  async healthCheck(): Promise<void> {
    const response = await fetch(`${this.baseUrl}/health`)
    if (!response.ok) throw new Error(`FastAPI request failed with status ${response.status}.`)
  }

  async loadTrainingState(): Promise<TrainingState> {
    const response = await fetch(`${this.baseUrl}/training-state`, { headers: await this.authorizedHeaders() })
    const state = await parseResponse<unknown>(response)
    if (!isTrainingState(state)) throw new Error('FastAPI returned an invalid multi-athlete training state.')
    return state
  }

  async saveTrainingState(state: TrainingState): Promise<void> {
    const response = await fetch(`${this.baseUrl}/training-state`, {
      method: 'PUT',
      headers: await this.authorizedHeaders(true),
      body: JSON.stringify(state),
    })
    if (!response.ok) throw new Error(`FastAPI request failed with status ${response.status}.`)
  }

  async loadAthletePackage(athleteId: string): Promise<AthletePackage> {
    const response = await fetch(`${this.baseUrl}/athletes/${encodeURIComponent(athleteId)}/package`, { headers: await this.authorizedHeaders() })
    return parseResponse<AthletePackage>(response)
  }

  async saveAthletePackage(payload: AthletePackage): Promise<void> {
    const response = await fetch(`${this.baseUrl}/athletes/${encodeURIComponent(payload.athlete.id)}/package`, {
      method: 'PUT',
      headers: await this.authorizedHeaders(true),
      body: JSON.stringify(payload),
    })
    if (!response.ok) throw new Error(`FastAPI request failed with status ${response.status}.`)
  }

  async generateWeeklyCoachReport(state: TrainingState): Promise<WeeklyCoachReport> {
    const response = await fetch(`${this.baseUrl}/coach/weekly`, {
      method: 'POST',
      headers: await this.authorizedHeaders(true),
      body: JSON.stringify(state),
    })
    return parseResponse<WeeklyCoachReport>(response)
  }
}
