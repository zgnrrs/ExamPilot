
import { CalendarDays, Target } from 'lucide-react'

const exams = [
  {
    name: 'YÖKDİL',
    date: new Date('2027-02-28T00:00:00'),
    target: 70,
    color: 'sage',
  },
  {
    name: 'YDS',
    date: new Date('2027-03-28T00:00:00'),
    target: 70,
    color: 'rose',
  },
]

function ExamCountdown() {
  const today = new Date()

  function getDaysLeft(date: Date) {
    const todayDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    )

    const examDate = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    )

    const difference = examDate.getTime() - todayDate.getTime()

    return Math.ceil(difference / (1000 * 60 * 60 * 24))
  }

  return (
    <section className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <CalendarDays className="text-sage" size={22} />
        <h3 className="text-lg font-bold text-olive">
          Exam Countdown
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {exams.map((exam) => {
          const daysLeft = getDaysLeft(exam.date)

          return (
            <div
              key={exam.name}
              className={`rounded-2xl p-5 ${
                exam.color === 'sage'
                  ? 'bg-sage-light'
                  : 'bg-rose-light'
              }`}
            >
              <div className="flex justify-between items-center mb-4">
                <h4 className="text-lg font-bold text-olive">
                  {exam.name}
                </h4>

                <Target className="text-olive" size={22} />
              </div>

              <p className="text-4xl font-bold text-olive mb-2">
                {daysLeft >= 0 ? daysLeft : 0}
                <span className="text-sm font-medium ml-2">
                  days left
                </span>
              </p>

              <p className="text-sm text-olive/70">
                {exam.date.toLocaleDateString('en-GB')}
              </p>

              <div className="mt-4 pt-3 border-t border-white/50">
                <p className="text-sm text-olive font-medium">
                  Target Score: {exam.target}+
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default ExamCountdown
