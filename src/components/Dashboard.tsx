
import { BookOpen, Sparkles } from 'lucide-react'
import TaskList from './TaskList'
import ExamCountdown from './ExamCountdown'
import Journey from './Journey'
import ExamTracker from './ExamTracker'
import Statistics from './Statistics'

function Dashboard() {
  const hour = new Date().getHours()

  const greeting =
    hour < 12
      ? 'Good morning'
      : hour < 18
        ? 'Good afternoon'
        : 'Good evening'

  return (
    <main className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8">
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="text-rose" size={22} />
          <p className="text-sm font-medium text-sage">
            {greeting}
          </p>
        </div>

        <h2 className="text-3xl font-bold text-olive mb-2">
          Ready to reach your goals?
        </h2>

        <p className="text-sm text-olive/60">
          Every practice session takes you one step closer to 70+.
        </p>
      </section>

      <ExamCountdown />

      <Journey />

      <ExamTracker />

      <Statistics />

      <TaskList />

      <footer className="text-center py-6">
        <div className="flex items-center justify-center gap-2 text-sage">
          <BookOpen size={17} />
          <span className="text-sm font-semibold">ExamPilot</span>
        </div>
        <p className="text-xs text-olive/50 mt-2">
          Small steps. Big achievements.
        </p>
      </footer>
    </main>
  )
}

export default Dashboard
