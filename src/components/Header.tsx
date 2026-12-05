
import { useEffect, useState } from 'react'
import {
  Bell,
  BookOpen,
  Settings,
  House,
  Clock3,
  LogOut,
} from 'lucide-react'

interface HeaderProps {
  onSettingsClick: () => void
  onHomeClick: () => void
  onSignOut: () => void
}

function Header({
  onSettingsClick,
  onHomeClick,
  onSignOut,
}: HeaderProps) {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date())
    }, 1000)

    return () => window.clearInterval(interval)
  }, [])

  return (
    <header className="flex items-center justify-between gap-2 px-3 sm:px-6 py-3 sm:py-4 bg-white border-b border-sage-light">
      <button
        onClick={onHomeClick}
        className="flex items-center gap-2 sm:gap-3 text-left shrink-0"
      >
        <div className="bg-sage-light p-2 rounded-xl">
          <BookOpen className="text-sage" size={24} />
        </div>

        <div>
          <h1 className="text-xl font-bold text-olive">ExamPilot</h1>
          <p className="text-xs text-olive opacity-60">
            Your learning companion
          </p>
        </div>
      </button>

      <div className="flex items-center gap-1 sm:gap-4 shrink-0 mr-2 sm:mr-0">
        <div className="flex items-center gap-1 sm:gap-2 bg-cream rounded-xl px-2 sm:px-3 py-2">
          <Clock3 size={18} className="text-sage" />
          <div className="text-right">
            <p className="text-sm font-bold text-olive tabular-nums">
              {now.toLocaleTimeString('tr-TR', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </p>
            <p className="hidden sm:block text-[10px] text-olive/60">
              {now.toLocaleDateString('tr-TR', {
                day: 'numeric',
                month: 'short',
                weekday: 'short',
              })}
            </p>
          </div>
        </div>

        <button
          onClick={onHomeClick}
          className="p-2 rounded-full hover:bg-sage-light transition-colors"
          aria-label="Home"
          title="Home"
        >
          <House size={21} className="text-sage" />
        </button>

        <button
          onClick={onSettingsClick}
          className="p-2 rounded-full hover:bg-rose-light transition-colors"
          aria-label="Settings"
          title="Settings"
        >
          <Settings size={21} className="text-rose" />
        </button>

        <button
          className="p-2 rounded-full hover:bg-rose-light transition-colors"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={21} className="text-rose" />
        </button>

        <button
          onClick={onSignOut}
          className="p-2 rounded-full hover:bg-rose-light transition-colors"
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut size={21} className="text-rose" />
        </button>
      </div>
    </header>
  )
}

export default Header
