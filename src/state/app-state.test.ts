import { describe, expect, it } from 'vitest'
import { appReducer, initialState, loadState, STORAGE_KEY } from './app-state'

describe('app state', () => {
  it('unlocks a sticker only after all five lessons', () => {
    let state = initialState
    for (let day = 1; day <= 4; day += 1) state = appReducer(state, { type: 'complete-lesson', weekId: 1, day })
    expect(state.unlockedStickerIds).toEqual([])
    state = appReducer(state, { type: 'complete-lesson', weekId: 1, day: 5 })
    expect(state.unlockedStickerIds).toEqual(['week-1'])
  })

  it('keeps lesson completion idempotent', () => {
    const once = appReducer(initialState, { type: 'complete-lesson', weekId: 2, day: 3 })
    const twice = appReducer(once, { type: 'complete-lesson', weekId: 2, day: 3 })
    expect(twice.completedLessonIds).toEqual(['w2-d3'])
  })

  it('stores custom characters and speech settings', () => {
    const custom = appReducer(initialState, { type: 'set-week-characters', weekId: 1, characters: ['春', '夏', '秋', '冬', '年'] })
    const speech = appReducer(custom, { type: 'set-speech', settings: { rate: 0.7, enabled: false, source: 'device' } })
    expect(speech.customWeekCharacters[1]).toEqual(['春', '夏', '秋', '冬', '年'])
    expect(speech.speechSettings).toMatchObject({ rate: 0.7, enabled: false, source: 'device' })
  })

  it('recovers from malformed persisted values', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      version: 1,
      completedLessonIds: ['w1-d1', 'w99-d1', 4],
      customWeekCharacters: { 1: ['春', '夏', '秋', '冬', '年'], 2: ['同', '同', '错'] },
      speechSettings: { rate: 4, enabled: 'yes' },
    }))
    const loaded = loadState()
    expect(loaded.completedLessonIds).toEqual(['w1-d1'])
    expect(loaded.customWeekCharacters).toEqual({ 1: ['春', '夏', '秋', '冬', '年'] })
    expect(loaded.speechSettings).toMatchObject({ rate: 1, enabled: true })
    localStorage.removeItem(STORAGE_KEY)
  })
})
