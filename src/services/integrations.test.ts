import { afterEach, describe, expect, it, vi } from 'vitest'

import { createSeedTrainingState } from '@/data/seed'
import { FastApiTrainingClient } from '@/services/api'
import { INTEGRATION_SETTINGS_KEY, loadIntegrationSettings, saveIntegrationSettings, TrainingSyncService } from '@/services/integrations'

afterEach(() => vi.unstubAllGlobals())

describe('FastAPI integration service', () => {
  it('persists a normalized configurable API base URL', () => {
    saveIntegrationSettings({ apiBaseUrl: 'http://localhost:8000/api///' })
    expect(loadIntegrationSettings().apiBaseUrl).toBe('http://localhost:8000/api')
    expect(window.localStorage.getItem(INTEGRATION_SETTINGS_KEY)).toContain('localhost')
  })

  it('checks health and safely pushes local state', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response('', { status: 200 }))
      .mockResolvedValueOnce(new Response('', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    const service = new TrainingSyncService(new FastApiTrainingClient('/api'))

    expect((await service.checkConnection()).success).toBe(true)
    expect((await service.push(createSeedTrainingState())).success).toBe(true)
  })

  it('keeps local data untouched when pull fails validation', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ schemaVersion: 3 }), { status: 200 })))
    const service = new TrainingSyncService(new FastApiTrainingClient('/api'))
    const pulled = await service.pull()

    expect(pulled.result.success).toBe(false)
    expect(pulled.state).toBeUndefined()
    expect(pulled.result.message).toContain('Local data remains unchanged')
  })
})
