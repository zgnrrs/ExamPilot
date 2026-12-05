
import { useEffect, useState } from 'react'
import { Plus, Trash2, ClipboardList, Target } from 'lucide-react'
import { supabase } from '../lib/supabase'

interface MockExam {
  id: string
  examType: 'YDS' | 'YÖKDİL'
  date: string
  correct: number
  wrong: number
  empty: number
  score: number
}

interface DatabaseExam {
  id: string
  exam_type: 'YDS' | 'YÖKDİL'
  exam_date: string
  correct: number
  wrong: number
  empty: number
  score: number
}

const STORAGE_KEY = 'exampilot-mock-exams'

function mapExam(exam: DatabaseExam): MockExam {
  return {
    id: exam.id,
    examType: exam.exam_type,
    date: exam.exam_date,
    correct: exam.correct,
    wrong: exam.wrong,
    empty: exam.empty,
    score: Number(exam.score),
  }
}

function ExamTracker() {
  const [exams, setExams] = useState<MockExam[]>([])
  const [loaded, setLoaded] = useState(false)

  const [examType, setExamType] = useState<'YDS' | 'YÖKDİL'>('YÖKDİL')
  const [date, setDate] = useState(
    new Date().toISOString().split('T')[0]
  )
  const [correct, setCorrect] = useState('0')
  const [wrong, setWrong] = useState('0')
  const [empty, setEmpty] = useState('0')
  const [error, setError] = useState('')

  // Load exams from Supabase
  useEffect(() => {
    async function loadExams() {
      try {
        const { data: userData, error: userError } =
          await supabase.auth.getUser()

        if (userError) throw userError
        if (!userData.user) throw new Error('User not found.')

        const userId = userData.user.id

        const { data, error: fetchError } = await supabase
          .from('mock_exams')
          .select('*')
          .order('exam_date', { ascending: false })

        if (fetchError) throw fetchError

        let records = data as DatabaseExam[]

        // Transfer old local records if the database is empty
        if (records.length === 0) {
          const saved = localStorage.getItem(STORAGE_KEY)

          if (saved) {
            const oldExams: MockExam[] = JSON.parse(saved)

            if (oldExams.length > 0) {
              const { data: migrated, error: migrationError } =
                await supabase
                  .from('mock_exams')
                  .insert(
                    oldExams.map((exam) => ({
                      user_id: userId,
                      exam_type: exam.examType,
                      exam_date: exam.date,
                      correct: exam.correct,
                      wrong: exam.wrong,
                      empty: exam.empty,
                      score: exam.score,
                    }))
                  )
                  .select()

              if (migrationError) throw migrationError

              records = migrated as DatabaseExam[]
            }
          }
        }

        setExams(records.map(mapExam))
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Could not load exams.'
        )
      } finally {
        setLoaded(true)
      }
    }

    loadExams()
  }, [])

  // Keep a local copy for the existing Statistics component
  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(exams))
      window.dispatchEvent(new Event('exampilot-exams-updated'))
    }
  }, [exams, loaded])

  const correctNumber = Number(correct)
  const wrongNumber = Number(wrong)
  const emptyNumber = Number(empty)
  const total = correctNumber + wrongNumber + emptyNumber

  const calculatedScore = correctNumber * 1.25

  async function addExam() {
    if (
      !date ||
      !Number.isInteger(correctNumber) ||
      !Number.isInteger(wrongNumber) ||
      !Number.isInteger(emptyNumber) ||
      correctNumber < 0 ||
      wrongNumber < 0 ||
      emptyNumber < 0
    ) {
      setError('Please enter valid question counts.')
      return
    }

    if (total !== 80) {
      setError(`Question counts must add up to 80. Current total: ${total}`)
      return
    }

    try {
      setError('')

      const { data: userData, error: userError } =
        await supabase.auth.getUser()

      if (userError) throw userError
      if (!userData.user) throw new Error('Please sign in first.')

      const { data, error: insertError } = await supabase
        .from('mock_exams')
        .insert({
          user_id: userData.user.id,
          exam_type: examType,
          exam_date: date,
          correct: correctNumber,
          wrong: wrongNumber,
          empty: emptyNumber,
          score: calculatedScore,
        })
        .select()
        .single()

      if (insertError) throw insertError

      setExams((current) =>
        [...current, mapExam(data as DatabaseExam)].sort(
          (a, b) => b.date.localeCompare(a.date)
        )
      )

      setCorrect('0')
      setWrong('0')
      setEmpty('0')
    } catch (err) {
      console.error('Supabase insert error:', err)

      setError(
       err instanceof Error
        ? err.message
        : JSON.stringify(err)
  )
}
  }

  async function deleteExam(id: string) {
    try {
      setError('')

      const { error: deleteError } = await supabase
        .from('mock_exams')
        .delete()
        .eq('id', id)

      if (deleteError) throw deleteError

      setExams((current) =>
        current.filter((exam) => exam.id !== id)
      )
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not delete exam.'
      )
    }
  }

  return (
    <section className="bg-white rounded-2xl p-6 shadow-sm mb-8">
      <div className="flex items-center gap-2 mb-2">
        <ClipboardList className="text-sage" size={22} />
        <h3 className="text-lg font-bold text-olive">
          Mock Exam Tracker
        </h3>
      </div>

      <p className="text-sm text-olive/60 mb-6">
        Record your practice exams and track your scores.
      </p>

      <div className="bg-cream rounded-2xl p-5 mb-6">
        <h4 className="font-bold text-olive mb-4">
          Add a New Exam
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm text-olive mb-2">
              Exam Type
            </label>
            <select
              value={examType}
              onChange={(e) =>
                setExamType(e.target.value as 'YDS' | 'YÖKDİL')
              }
              className="w-full p-3 rounded-xl border border-sage-light bg-white text-olive outline-none"
            >
              <option value="YÖKDİL">YÖKDİL</option>
              <option value="YDS">YDS</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-olive mb-2">
              Exam Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full p-3 rounded-xl border border-sage-light bg-white text-olive outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <div>
            <label className="block text-xs sm:text-sm text-olive mb-2">
              Correct
            </label>
            <input
              type="number"
              min="0"
              max="80"
              value={correct}
              onChange={(e) => setCorrect(e.target.value)}
              className="w-full min-w-0 p-3 rounded-xl border border-sage-light bg-white text-olive outline-none"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm text-olive mb-2">
              Wrong
            </label>
            <input
              type="number"
              min="0"
              max="80"
              value={wrong}
              onChange={(e) => setWrong(e.target.value)}
              className="w-full min-w-0 p-3 rounded-xl border border-sage-light bg-white text-olive outline-none"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm text-olive mb-2">
              Empty
            </label>
            <input
              type="number"
              min="0"
              max="80"
              value={empty}
              onChange={(e) => setEmpty(e.target.value)}
              className="w-full min-w-0 p-3 rounded-xl border border-sage-light bg-white text-olive outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 mb-4">
          <span className="text-sm text-olive/60">
            Total questions: {total}/80
          </span>
          <span className="font-bold text-olive">
            Estimated score: {calculatedScore.toFixed(2)}
          </span>
        </div>

        {error && (
          <p className="text-sm text-red-500 mb-3 break-words">
            {error}
          </p>
        )}

        <button
          onClick={addExam}
          disabled={!loaded}
          className="w-full flex items-center justify-center gap-2 bg-sage text-white p-3 rounded-xl hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          <Plus size={19} />
          Save Exam
        </button>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h4 className="font-bold text-olive">Exam History</h4>
        <span className="text-sm text-sage">
          {exams.length} exams
        </span>
      </div>

      {!loaded ? (
        <p className="text-sm text-olive/60 text-center py-6">
          Loading exams...
        </p>
      ) : exams.length === 0 ? (
        <div className="text-center py-8 bg-cream rounded-2xl">
          <Target className="mx-auto text-sage mb-3" size={30} />
          <p className="text-sm font-medium text-olive">
            No exams recorded yet.
          </p>
          <p className="text-xs text-olive/60 mt-1">
            Add your first practice exam above!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {exams.map((exam) => (
            <div
              key={exam.id}
              className="flex items-center justify-between gap-3 p-4 rounded-xl bg-cream"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-olive">
                    {exam.examType}
                  </span>
                  <span className="text-xs text-olive/50">
                    {new Date(`${exam.date}T00:00:00`).toLocaleDateString('en-GB')}
                  </span>
                </div>

                <p className="text-xs text-olive/60">
                  {exam.correct} correct · {exam.wrong} wrong · {exam.empty} empty
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <p className="text-xl font-bold text-sage">
                    {exam.score.toFixed(2)}
                  </p>
                  <p className="text-xs text-olive/50">Score</p>
                </div>

                <button
                  onClick={() => deleteExam(exam.id)}
                  aria-label="Delete exam"
                  className="p-2 rounded-lg text-rose hover:bg-rose-light"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default ExamTracker
