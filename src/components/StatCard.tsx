
import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string
  description: string
  icon: LucideIcon
  color: 'sage' | 'rose'
}

function StatCard({ title, value, description, icon: Icon, color }: StatCardProps) {
  const colors = {
    sage: 'bg-sage-light text-olive',
    rose: 'bg-rose-light text-olive',
  }

  return (
    <div className={`${colors[color]} rounded-2xl p-5`}>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium opacity-70">{title}</p>
        <Icon size={22} />
      </div>

      <p className="text-3xl font-bold mb-1">{value}</p>
      <p className="text-xs opacity-70">{description}</p>
    </div>
  )
}

export default StatCard
