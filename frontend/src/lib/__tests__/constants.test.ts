import { describe, expect, it } from 'vitest'
import { ARCHETYPE_NAMES, LIKERT_OPTIONS, MINI_IPIP_QUESTIONS } from '../constants'

describe('Four of a Kind frontend constants', () => {
  it('contains 12 distinct personality statements in order, without trait labels', () => {
    expect(MINI_IPIP_QUESTIONS).toHaveLength(12)
    expect(MINI_IPIP_QUESTIONS[0]).toEqual({ id: 'q1', text: 'I enjoy being the centre of attention.' })
    expect(MINI_IPIP_QUESTIONS[11]).toEqual({ id: 'q12', text: 'I find art and poetry hard to get into.' })
    expect(new Set(MINI_IPIP_QUESTIONS.map((q) => q.text)).size).toBe(12)
  })

  it('has 5 Likert options and 8 archetypes', () => {
    expect(LIKERT_OPTIONS).toHaveLength(5)
    expect(ARCHETYPE_NAMES).toHaveLength(8)
  })
})
