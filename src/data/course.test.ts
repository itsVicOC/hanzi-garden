import { describe, expect, it } from 'vitest'
import { lessonId, safetySigns, weeks } from './course'
import { teacherAudioMap } from './teacher-audio'

describe('course data', () => {
  it('contains twelve weeks and sixty unique default lessons', () => {
    expect(weeks).toHaveLength(12)
    expect(weeks.every((week) => week.characters.length === 5)).toBe(true)
    expect(new Set(weeks.flatMap((week) => week.characters.map((item) => item.glyph))).size).toBe(60)
    expect(Array.from({ length: 12 }, (_, week) => Array.from({ length: 5 }, (_, day) => lessonId(week + 1, day + 1))).flat()).toHaveLength(60)
    expect(weeks.flatMap((week) => week.lessons)).toHaveLength(60)
    expect(weeks.every((week) => week.lessons.length === 5 && new Set(week.lessons.map((lesson) => lesson.characterId)).size === 5)).toBe(true)
  })

  it('has complete speech and scene data', () => {
    for (const week of weeks) {
      expect(week.scene).toMatch(/\.webp$/)
      for (const character of week.characters) {
        expect(character.word).toBeTruthy()
        expect(character.example).toContain('。')
        expect(character.speechText).toContain(character.glyph)
      }
    }
    expect(safetySigns).toContain('危险')
    expect(safetySigns).toContain('出口')
  })

  it('maps every fixed course phrase to teacher audio', () => {
    for (const week of weeks) {
      for (const character of week.characters) {
        expect(teacherAudioMap[character.glyph]).toMatch(/\.mp3$/)
        expect(teacherAudioMap[character.word]).toMatch(/\.mp3$/)
        expect(teacherAudioMap[character.example]).toMatch(/\.mp3$/)
        expect(teacherAudioMap[`请找到${character.glyph}`]).toMatch(/\.mp3$/)
      }
    }
    for (const sign of safetySigns) expect(teacherAudioMap[sign]).toMatch(/\.mp3$/)
  })
})
