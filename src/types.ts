
export interface StudyTask {
  id: string
  title: string
  subject: string
  completed: boolean
  date: string
}

export interface VocabularyWord {
  id: string
  word: string
  meaning: string
  example: string
  learned: boolean
}

export interface MockExam {
  id: string
  examType: 'YDS' | 'YÖKDİL'
  date: string
  correct: number
  wrong: number
  empty: number
  score: number
}
