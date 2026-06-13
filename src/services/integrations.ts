import { FastApiTrainingClient } from '@/services/api'
import { localStorageService } from '@/services/storage'
import type { TrainingState } from '@/types/training'

export const INTEGRATION_SETTINGS_KEY = 'westside-integration-settings'

export interface IntegrationSettings {
  apiBaseUrl: string
}

export interface SyncResult {
  success: boolean
  message: string
  syncedAt?: string
}

const defaults: IntegrationSettings = { apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api' }

export function loadIntegrationSettings(): IntegrationSettings {
  return localStorageService.get(INTEGRATION_SETTINGS_KEY, defaults)
}

export function saveIntegrationSettings(settings: IntegrationSettings) {
  const apiBaseUrl = settings.apiBaseUrl.trim().replace(/\/+$/, '')
  localStorageService.set(INTEGRATION_SETTINGS_KEY, { apiBaseUrl })
}

export class TrainingSyncService {
  constructor(private readonly client: FastApiTrainingClient) {}

  async checkConnection(): Promise<SyncResult> {
    try {
      await this.client.healthCheck()
      return { success: true, message: 'FastAPI connection is healthy.', syncedAt: new Date().toISOString() }
    } catch (error) {
      return { success: false, message: error instanceof Error ? error.message : 'FastAPI connection failed.' }
    }
  }

  async push(state: TrainingState): Promise<SyncResult> {
    try {
      await this.client.saveTrainingState(state)
      return { success: true, message: 'Local data pushed to FastAPI.', syncedAt: new Date().toISOString() }
    } catch (error) {
      return { success: false, message: `${error instanceof Error ? error.message : 'FastAPI push failed.'} Local data remains unchanged.` }
    }
  }

  async pull(): Promise<{ result: SyncResult; state?: TrainingState }> {
    try {
      const state = await this.client.loadTrainingState()
      return { result: { success: true, message: 'Validated FastAPI state downloaded.', syncedAt: new Date().toISOString() }, state }
    } catch (error) {
      return { result: { success: false, message: `${error instanceof Error ? error.message : 'FastAPI pull failed.'} Local data remains unchanged.` } }
    }
  }
}
