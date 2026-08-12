/* oxlint-disable react/only-export-components */
import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import { createCustomCharacter, lessonId, weeks, type CharacterItem } from '../data/course'
import { teacherAudioMap } from '../data/teacher-audio'
import { isSingleHan, uniqueHanCharacters } from '../lib/utils'

export interface Profile {
  nickname: string
  nameCharacters: string[]
}

export interface SpeechSettings {
  enabled: boolean
  rate: number
  voiceName: string
  source: 'teacher' | 'device'
}

export interface AppState {
  version: 1
  profile: Profile | null
  completedLessonIds: string[]
  unlockedStickerIds: string[]
  customWeekCharacters: Record<number, string[]>
  lastRoute: string
  speechSettings: SpeechSettings
}

const STORAGE_KEY = 'hanzi-garden:v1'

export const initialState: AppState = {
  version: 1,
  profile: null,
  completedLessonIds: [],
  unlockedStickerIds: [],
  customWeekCharacters: {},
  lastRoute: '#/',
  speechSettings: { enabled: true, rate: 0.82, voiceName: '', source: 'teacher' },
}

type Action =
  | { type: 'set-profile'; profile: Profile }
  | { type: 'complete-lesson'; weekId: number; day: number }
  | { type: 'set-week-characters'; weekId: number; characters: string[] }
  | { type: 'set-route'; route: string }
  | { type: 'set-speech'; settings: Partial<SpeechSettings> }
  | { type: 'reset' }

export function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'set-profile':
      return { ...state, profile: action.profile }
    case 'complete-lesson': {
      const id = lessonId(action.weekId, action.day)
      const completedLessonIds = [...new Set([...state.completedLessonIds, id])]
      const weekComplete = Array.from({ length: 5 }, (_, index) => lessonId(action.weekId, index + 1))
        .every((lesson) => completedLessonIds.includes(lesson))
      const stickerId = `week-${action.weekId}`
      const unlockedStickerIds = weekComplete
        ? [...new Set([...state.unlockedStickerIds, stickerId])]
        : state.unlockedStickerIds
      return { ...state, completedLessonIds, unlockedStickerIds }
    }
    case 'set-week-characters':
      return {
        ...state,
        customWeekCharacters: { ...state.customWeekCharacters, [action.weekId]: action.characters },
      }
    case 'set-route':
      return { ...state, lastRoute: action.route }
    case 'set-speech':
      return { ...state, speechSettings: { ...state.speechSettings, ...action.settings } }
    case 'reset':
      return initialState
  }
}

export function loadState(): AppState {
  try {
    if (typeof localStorage === 'undefined') return initialState
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState
    const parsed = JSON.parse(raw) as Partial<AppState>
    if (parsed.version !== 1) return initialState
    const completedLessonIds = Array.isArray(parsed.completedLessonIds)
      ? [...new Set(parsed.completedLessonIds.filter((id): id is string => typeof id === 'string' && /^w(?:[1-9]|1[0-2])-d[1-5]$/.test(id)))]
      : []
    const unlockedStickerIds = Array.isArray(parsed.unlockedStickerIds)
      ? [...new Set(parsed.unlockedStickerIds.filter((id): id is string => typeof id === 'string' && /^week-(?:[1-9]|1[0-2])$/.test(id)))]
      : []
    const customWeekCharacters: Record<number, string[]> = {}
    if (parsed.customWeekCharacters && typeof parsed.customWeekCharacters === 'object') {
      for (const [key, value] of Object.entries(parsed.customWeekCharacters)) {
        const weekId = Number(key)
        if (weekId < 1 || weekId > 12 || !Array.isArray(value)) continue
        const glyphs = value.filter((glyph): glyph is string => typeof glyph === 'string' && isSingleHan(glyph))
        if (glyphs.length === 5 && new Set(glyphs).size === 5) customWeekCharacters[weekId] = glyphs
      }
    }
    const profile = parsed.profile && typeof parsed.profile === 'object'
      ? {
        nickname: typeof parsed.profile.nickname === 'string' && parsed.profile.nickname.trim() ? parsed.profile.nickname.trim().slice(0, 8) : '小朋友',
        nameCharacters: uniqueHanCharacters(Array.isArray(parsed.profile.nameCharacters) ? parsed.profile.nameCharacters.join('') : '').slice(0, 6),
      }
      : null
    const rate = typeof parsed.speechSettings?.rate === 'number' && Number.isFinite(parsed.speechSettings.rate)
      ? Math.min(1, Math.max(0.65, parsed.speechSettings.rate))
      : initialState.speechSettings.rate
    return {
      ...initialState,
      profile,
      completedLessonIds,
      unlockedStickerIds,
      customWeekCharacters,
      lastRoute: typeof parsed.lastRoute === 'string' && parsed.lastRoute.startsWith('#') ? parsed.lastRoute : initialState.lastRoute,
      speechSettings: {
        enabled: typeof parsed.speechSettings?.enabled === 'boolean' ? parsed.speechSettings.enabled : initialState.speechSettings.enabled,
        rate,
        voiceName: typeof parsed.speechSettings?.voiceName === 'string' ? parsed.speechSettings.voiceName : initialState.speechSettings.voiceName,
        source: parsed.speechSettings?.source === 'device' ? 'device' : initialState.speechSettings.source,
      },
    }
  } catch {
    return initialState
  }
}

interface AppContextValue {
  state: AppState
  dispatch: React.Dispatch<Action>
  getWeekCharacters: (weekId: number) => CharacterItem[]
  getWeekProgress: (weekId: number) => number
  isWeekUnlocked: (weekId: number) => boolean
  nextLesson: { weekId: number; day: number } | null
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState, loadState)

  useEffect(() => {
    if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const value = useMemo<AppContextValue>(() => {
    const getWeekCharacters = (weekId: number) => {
      const week = weeks[weekId - 1]
      const glyphs = state.customWeekCharacters[weekId] ?? week.characters.map((item) => item.glyph)
      return glyphs.map((glyph) => createCustomCharacter(glyph, weekId))
    }

    const getWeekProgress = (weekId: number) => Array.from({ length: 5 }, (_, index) => lessonId(weekId, index + 1))
      .filter((id) => state.completedLessonIds.includes(id)).length

    const isWeekUnlocked = (weekId: number) => weekId === 1 || getWeekProgress(weekId - 1) === 5

    let nextLesson: { weekId: number; day: number } | null = null
    for (const week of weeks) {
      for (let day = 1; day <= 5; day += 1) {
        if (!state.completedLessonIds.includes(lessonId(week.id, day))) {
          nextLesson = { weekId: week.id, day }
          break
        }
      }
      if (nextLesson) break
    }

    return { state, dispatch, getWeekCharacters, getWeekProgress, isWeekUnlocked, nextLesson }
  }, [state])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useAppState() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useAppState must be used within AppStateProvider')
  return context
}

let teacherAudio: HTMLAudioElement | null = null
let speechRequestId = 0

function stopCurrentSpeech() {
  teacherAudio?.pause()
  if (teacherAudio) teacherAudio.currentTime = 0
  teacherAudio = null
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
}

function speakWithDevice(text: string, settings: SpeechSettings) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return false
  const utterance = new SpeechSynthesisUtterance(text)
  const voices = window.speechSynthesis.getVoices()
  const selected = voices.find((voice) => voice.name === settings.voiceName)
    ?? voices.find((voice) => voice.lang.toLowerCase().startsWith('zh'))
  if (selected) utterance.voice = selected
  utterance.lang = selected?.lang ?? 'zh-CN'
  utterance.rate = settings.rate
  window.speechSynthesis.speak(utterance)
  return true
}

export function speak(text: string, settings: SpeechSettings) {
  const requestId = ++speechRequestId
  stopCurrentSpeech()
  if (!settings.enabled || typeof window === 'undefined') return false
  if (settings.source === 'teacher' && typeof Audio !== 'undefined') {
    const audioPath = teacherAudioMap[text]
    if (audioPath) {
      try {
        const audio = new Audio(audioPath)
        teacherAudio = audio
        audio.playbackRate = settings.rate
        const fallback = () => {
          if (requestId !== speechRequestId || teacherAudio !== audio) return
          teacherAudio = null
          speakWithDevice(text, settings)
        }
        audio.addEventListener('error', fallback, { once: true })
        void audio.play().catch(fallback)
        return true
      } catch {
        return speakWithDevice(text, settings)
      }
    }
  }
  return speakWithDevice(text, settings)
}

export { STORAGE_KEY }
