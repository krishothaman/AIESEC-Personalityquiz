export const LIKERT_OPTIONS = [
  { value: 1, label: 'Very inaccurate' },
  { value: 2, label: 'Moderately inaccurate' },
  { value: 3, label: 'Neither accurate nor inaccurate' },
  { value: 4, label: 'Moderately accurate' },
  { value: 5, label: 'Very accurate' },
] as const

// 12 event statements in order, each about a different everyday situation. Trait labels are
// intentionally omitted during completion. Keep in step with MINI_IPIP_ITEMS (texts and
// scoring) in backend/app/services/personality.py.
export const MINI_IPIP_QUESTIONS = [
  { id: 'q1', text: 'I enjoy being the centre of attention.' },
  { id: 'q2', text: 'I notice when someone is left out and try to include them.' },
  { id: 'q3', text: 'I often go down rabbit holes reading about random topics.' },
  { id: 'q4', text: 'At parties, I mostly stick with people I already know.' },
  { id: 'q5', text: 'I tend to judge people quickly when I first meet them.' },
  { id: 'q6', text: 'Daydreaming feels like a waste of time to me.' },
  { id: 'q7', text: 'A busy social weekend leaves me energised, not drained.' },
  { id: 'q8', text: "I'm happy to change my plans to help a friend." },
  { id: 'q9', text: "I love trying food, music or places I've never tried before." },
  { id: 'q10', text: 'In group chats, I read more than I reply.' },
  { id: 'q11', text: "I'd rather win an argument than keep the peace." },
  { id: 'q12', text: 'I find art and poetry hard to get into.' },
] as const

export const LANGUAGE_OPTIONS = [
  'English',
  'Hindi',
  'Tamil',
  'Spanish',
  'French',
  'Mandarin',
  'Arabic',
  'German',
  'Portuguese',
  'Japanese',
] as const

export const ARCHETYPE_NAMES = [
  'The Social Butterfly',
  'The Deep Thinker',
  'The Explorer',
  'The Empath',
  'The Observer',
  'The Connector',
  'The Adventurer',
  'The Chameleon',
] as const

export const SOCIAL_PREF_QUESTIONS = {
  conversation_depth: {
    question: 'What kind of conversations do you enjoy?',
    options: [
      { value: 'lighthearted', label: 'Lighthearted and funny' },
      { value: 'deep', label: 'Deep and meaningful' },
      { value: 'mix', label: 'A mix of both' },
    ],
  },
  initiation_style: {
    question: 'When meeting someone new, what do you usually do?',
    options: [
      { value: 'initiate', label: 'Initiate the conversation' },
      { value: 'prefer_other', label: 'Prefer the other person to initiate' },
      { value: 'depends', label: 'Depends on the situation' },
    ],
  },
  conversation_pace: {
    question: 'What conversation pace do you prefer?',
    options: [
      { value: 'slow', label: 'Slow and relaxed' },
      { value: 'fast', label: 'Fast and energetic' },
      { value: 'either', label: 'Either' },
    ],
  },
  event_goal: {
    question: 'What are you hoping to gain from this event?',
    options: [
      { value: 'new_friendships', label: 'New friendships' },
      { value: 'professional_networking', label: 'Professional networking' },
      { value: 'new_perspectives', label: 'New perspectives' },
      { value: 'comfort_zone', label: 'Stepping outside my comfort zone' },
      { value: 'having_fun', label: 'Having fun' },
    ],
  },
  different_energy_openness: {
    question: 'Would you enjoy meeting someone with a different social energy from yours?',
    options: [
      { value: 'yes', label: 'Yes' },
      { value: 'no_preference', label: 'No preference' },
      { value: 'prefer_similar', label: 'Prefer similar social energy' },
    ],
  },
} as const

/** The dinner is cancelled: guests see a notice, organisers keep the site for refunds. See EventGate. */
export const EVENT_CANCELLED = true
