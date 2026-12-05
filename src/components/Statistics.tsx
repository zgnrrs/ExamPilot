
import { useEffect, useState } from 'react'
import { BarChart3, Target, Trophy, ClipboardList } from 'lucide-react'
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

function Statistics() {
  const [exams, setExams] = useState<MockExam[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadExams() {
      const { data, error } = await supabase
        .from('mock_exams')
        .select('*')
        .order('exam_date', { ascending: true })

      if (error) {
        console.error('Statistics loading error:', error.message)
        setLoading(false)
        return
      }

      const formattedExams: MockExam[] = (data ?? []).map((exam) => ({
        id: exam.id,
        examType: exam.exam_type,
        date: exam.exam_date,
        correct: exam.correct,
        wrong: exam.wrong,
        empty: exam.empty,
        score: Number(exam.score),
      }))

      setExams(formattedExams)
      setLoading(false)
    }

    loadExams()

    window.addEventListener('exampilot-exams-updated', loadExams)

    return () => {
      window.removeEventListener('exampilot-exams-updated', loadExams)
    }
  }, [])

  const totalExams = exams.length

  const averageScore = totalExams
    ? exams.reduce((sum, exam) => sum + exam.score, 0) / totalExams
    : 0

  const highestScore = totalExams
    ? Math.max(...exams.map((exam) => exam.score))
    : 0

  const targetReached = exams.filter((exam) => exam.score >= 70).length

  const yokdilExams = exams.filter((exam) => exam.examType === 'YÖKDİL')
  const ydsExams = exams.filter((exam) => exam.examType === 'YDS')

  const chartExams = [...exams]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-8)

  const statCards = [
    {
      title: 'Total Exams',
      value: totalExams.toString(),
      description: 'Practice exams recorded',
      icon: ClipboardList,
    },
    {
      title: 'Average Score',
      value: averageScore.toFixed(2),
      description: 'Across all exams',
      icon: BarChart3,
    },
    {
      title: 'Highest Score',
      value: highestScore.toFixed(2),
      description: 'Your personal best',
      icon: Trophy,
    },
    {
      title: '70+ Scores',
      value: targetReached.toString(),
      description: 'Exams reaching your target',
      icon: Target,
    },
  ]

  return (
    <section className="bg-white rounded-2xl p-6 shadow-sm mb-8">
      <div className="flex items-center gap-2 mb-2">
        <BarChart3 className="text-sage" size={22} />
        <h3 className="text-lg font-bold text-olive">
          Performance Statistics
        </h3>
      </div>

      <p className="text-sm text-olive/60 mb-6">
        Follow your progress and see how your scores improve.
      </p>

      {loading ? (
        <p className="text-sm text-olive/60 py-8 text-center">
          Loading statistics...
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
            {statCards.map((stat, index) => {
              const Icon = stat.icon

              return (
                <div
                  key={stat.title}
                  className={`rounded-2xl p-4 ${
                    index % 2 === 0 ? 'bg-sage-light' : 'bg-rose-light'
                  }`}
                >
                  <Icon size={21} className="text-olive mb-3" />
                  <p className="text-2xl font-bold text-olive">
                    {stat.value}
                  </p>
                  <p className="text-sm font-medium text-olive mt-1">
                    {stat.title}
                  </p>
                  <p className="text-xs text-olive/60 mt-1">
                    {stat.description}
                  </p>
                </div>
              )
            })}
          </div>

          <div className="mb-8">
            <h4 className="font-bold text-olive mb-4">
              Score Progress
            </h4>

            {chartExams.length === 0 ? (
              <div className="bg-cream rounded-2xl p-8 text-center">
                <BarChart3 className="mx-auto text-sage mb-3" size={30} />
                <p className="text-sm font-medium text-olive">
                  Your chart is waiting for your first exam.
                </p>
                <p className="text-xs text-olive/60 mt-1">
                  Add practice exams to see your progress here.
                </p>
              </div>
            ) : (
              <div className="bg-cream rounded-2xl p-5">
                <div className="flex items-center gap-4 mb-5 text-xs text-olive/70">
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-sage" />
                    YÖKDİL
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose" />
                    YDS
                  </span>
                </div>

                <div className="flex items-end gap-2 h-48">
                  {chartExams.map((exam) => (
                    <div
                      key={exam.id}
                      className="flex-1 min-w-0 h-full flex flex-col justify-end items-center gap-2"
                    >
                      <span className="text-xs font-bold text-olive">
                        {exam.score.toFixed(0)}
                      </span>

                      <div
                        className={`w-full max-w-12 rounded-t-lg transition-all ${
                          exam.examType === 'YDS' ? 'bg-rose' : 'bg-sage'
                        }`}
                        style={{
                          height: `${Math.max(exam.score, 2)}%`,
                        }}
                        title={`${exam.examType}: ${exam.score.toFixed(2)}`}
                      />

                      <span className="text-[10px] text-olive/60 truncate w-full text-center">
                        {new Date(`${exam.date}T00:00:00`).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: '2-digit',
                        })}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-sage-light mt-3 pt-3 flex justify-between text-xs text-olive/50">
                  <span>Last {chartExams.length} exams</span>
                  <span>Maximum score: 100</span>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-sage-light/50 rounded-2xl p-4">
              <p className="text-sm text-olive/60">YÖKDİL Practice Exams</p>
              <p className="text-2xl font-bold text-olive mt-1">
                {yokdilExams.length}
              </p>
              <p className="text-xs text-olive/60 mt-1">
                {yokdilExams.length
                  ? `Average: ${(yokdilExams.reduce((sum, exam) => sum + exam.score, 0) / yokdilExams.length).toFixed(2)}`
                  : 'No exams yet'}
              </p>
            </div>

            <div className="bg-rose-light/50 rounded-2xl p-4">
              <p className="text-sm text-olive/60">YDS Practice Exams</p>
              <p className="text-2xl font-bold text-olive mt-1">
                {ydsExams.length}
              </p>
              <p className="text-xs text-olive/60 mt-1">
                {ydsExams.length
                  ? `Average: ${(ydsExams.reduce((sum, exam) => sum + exam.score, 0) / ydsExams.length).toFixed(2)}`
                  : 'No exams yet'}
              </p>
            </div>
          </div>
        </>
      )}
    </section>
  )
}

export default Statistics
