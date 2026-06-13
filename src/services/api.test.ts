import { afterEach, describe, expect, it, vi } from 'vitest'

import { createSeedTrainingState } from '@/data/seed'
import { FastApiTrainingClient } from '@/services/api'

afterEach(() => vi.unstubAllGlobals())

describe('FastApiTrainingClient', () => {
  it('loads a valid multi-athlete state', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(createSeedTrainingState()), { status: 200 })))
    const state = await new FastApiTrainingClient('/api').loadTrainingState()
    expect(state.athletes.map((athlete) => athlete.id)).toEqual(['oscar', 'rabbit'])
  })

  it('rejects invalid state responses and failed requests', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ schemaVersion: 3 }), { status: 200 }))
      .mockResolvedValueOnce(new Response('', { status: 500 }))
    vi.stubGlobal('fetch', fetchMock)
    const client = new FastApiTrainingClient('/api')
    await expect(client.loadTrainingState()).rejects.toThrow('invalid multi-athlete')
    await expect(client.saveTrainingState(createSeedTrainingState())).rejects.toThrow('status 500')
  })

  it('rejects incomplete schema-three state responses', async () => {
    const incomplete = createSeedTrainingState()
    delete (incomplete as Partial<typeof incomplete>).weeklyCoachReports
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(incomplete), { status: 200 })))

    await expect(new FastApiTrainingClient('/api').loadTrainingState()).rejects.toThrow('invalid multi-athlete')
  })

  it('adds a Firebase bearer token to protected requests', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)

    await new FastApiTrainingClient('/api', async () => 'firebase-id-token').saveTrainingState(createSeedTrainingState())

    expect(fetchMock.mock.calls[0]?.[1]?.headers).toMatchObject({ Authorization: 'Bearer firebase-id-token' })
  })
})
