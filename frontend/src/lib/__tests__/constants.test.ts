import { describe, expect, it } from 'vitest'
import { ARCHETYPE_NAMES, LIKERT_OPTIONS, MINI_IPIP_QUESTIONS } from '../constants'

describe('Four of a Kind frontend constants', () => {
  it('contains all 12 Mini-IPIP items in order, as full "I ..." sentences, without trait labels', () => {
    expect(MINI_IPIP_QUESTIONS).toHaveLength(12)
    expect(MINI_IPIP_QUESTIONS[0]).toEqual({ id: 'q1', text: 'I am the life of the party.' })
    expect(MINI_IPIP_QUESTIONS[1]).toEqual({ id: 'q2', text: 'I make people feel at ease.' })
    expect(MINI_IPIP_QUESTIONS[11]).toEqual({ id: 'q12', text: 'I do not have a good imagination.' })
    for (const q of MINI_IPIP_QUESTIONS) expect(q.text.startsWith('I ')).toBe(true)
  })

  it('has 5 Likert options and 8 archetypes', () => {
    expect(LIKERT_OPTIONS).toHaveLength(5)
    expect(ARCHETYPE_NAMES).toHaveLength(8)
  })
})
