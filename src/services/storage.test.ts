import { describe, expect, it } from 'vitest'

import { localStorageService } from './storage'

describe('localStorageService', () => {
  it('round-trips structured data', () => {
    localStorageService.set('test', { lift: 'bench', weight: 315 })

    expect(localStorageService.get('test', null)).toEqual({ lift: 'bench', weight: 315 })
  })

  it('returns the fallback for invalid stored data', () => {
    window.localStorage.setItem('test', '{invalid')

    expect(localStorageService.get('test', { ready: true })).toEqual({ ready: true })
  })

  it('removes stored data', () => {
    localStorageService.set('test', { ready: true })

    localStorageService.remove('test')

    expect(window.localStorage.getItem('test')).toBeNull()
  })
})
