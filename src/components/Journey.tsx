
import { useEffect, useState } from 'react'
import {
  Trophy,
  Star,
  Flag,
  GraduationCap,
  BookOpen,
  CheckCircle2,
  Circle,
  Sparkles,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

const STORAGE_KEY = 'exampilot-completed-milestones'

const journeys = [
  {
    id: 'yokdil',
    name: 'YÖKDİL',
    date: '28 Şubat 2027',
    color: 'sage',
    icon: GraduationCap,
    milestones: [
      { id: 1, title: 'İlk deneme sınavını çöz', description: 'Başlangıç seviyeni keşfet.', xp: 10 },
      { id: 2, title: '100 kelime öğren', description: 'Kelime hazineni genişlet.', xp: 20 },
      { id: 3, title: 'Grammar konularını bitir', description: 'Dil bilgisi konularını tamamla.', xp: 30 },
      { id: 4, title: '5 deneme sınavı çöz', description: 'Sınav pratiğini güçlendir.', xp: 50 },
      { id: 5, title: '70+ puana ulaş', description: 'Hedefine ulaş ve başarını kutla!', xp: 200 },
    ],
  },
  {
    id: 'yds',
    name: 'YDS',
    date: '28 Mart 2027',
    color: 'rose',
    icon: BookOpen,
    milestones: [
      { id: 1, title: 'İlk deneme sınavını çöz', description: 'Başlangıç seviyeni keşfet.', xp: 10 },
      { id: 2, title: '100 kelime öğren', description: 'Kelime hazineni genişlet.', xp: 20 },
      { id: 3, title: 'Grammar konularını bitir', description: 'Dil bilgisi konularını tamamla.', xp: 30 },
      { id: 4, title: '5 deneme sınavı çöz', description: 'Sınav pratiğini güçlendir.', xp: 50 },
      { id: 5, title: '70+ puana ulaş', description: 'Hedefine ulaş ve başarını kutla!', xp: 200 },
    ],
  },
]

function Journey() {
  const [activeJourney, setActiveJourney] = useState('yokdil')
  const [completedMilestones, setCompletedMilestones] = useState<string[]>([])
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')

  // Load milestones from Supabase
  useEffect(() => {
    async function loadMilestones() {
      try {
        const { data: userData, error: userError } =
          await supabase.auth.getUser()

        if (userError) throw userError
        if (!userData.user) throw new Error('User not found.')

        const userId = userData.user.id

        const { data, error: fetchError } = await supabase
          .from('completed_milestones')
          .select('journey_id, milestone_id')

        if (fetchError) throw fetchError

        const remoteKeys = (data ?? []).map(
          (item) => `${item.journey_id}-${item.milestone_id}`
        )

        // Transfer old local progress once per user
        const migrationKey = `exampilot-milestones-migrated-${userId}`
        const alreadyMigrated = localStorage.getItem(migrationKey)

        if (!alreadyMigrated) {
          const saved = localStorage.getItem(STORAGE_KEY)
          const oldKeys: string[] = saved ? JSON.parse(saved) : []

          const missingKeys = oldKeys.filter(
            (key) => !remoteKeys.includes(key)
          )

          if (missingKeys.length > 0) {
            const rows = missingKeys.map((key) => {
              const [journeyId, milestoneId] = key.split('-')

              return {
                user_id: userId,
                journey_id: journeyId,
                milestone_id: Number(milestoneId),
              }
            })

            const { error: migrationError } = await supabase
              .from('completed_milestones')
              .insert(rows)

            if (migrationError) throw migrationError
          }

          localStorage.setItem(migrationKey, 'true')
        }

        const { data: updatedData, error: updatedError } = await supabase
          .from('completed_milestones')
          .select('journey_id, milestone_id')

        if (updatedError) throw updatedError

        setCompletedMilestones(
          (updatedData ?? []).map(
            (item) => `${item.journey_id}-${item.milestone_id}`
          )
        )
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Could not load progress.'
        )
      } finally {
        setLoaded(true)
      }
    }

    loadMilestones()
  }, [])

  // Keep local copy for compatibility with the existing app
  useEffect(() => {
    if (loaded) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(completedMilestones)
      )
    }
  }, [completedMilestones, loaded])

  const currentJourney = journeys.find(
    (journey) => journey.id === activeJourney
  )!

  const completedCount = currentJourney.milestones.filter(
    (milestone) =>
      completedMilestones.includes(`${activeJourney}-${milestone.id}`)
  ).length

  const totalXp = journeys.reduce(
    (total, journey) =>
      total +
      journey.milestones
        .filter((milestone) =>
          completedMilestones.includes(`${journey.id}-${milestone.id}`)
        )
        .reduce((sum, milestone) => sum + milestone.xp, 0),
    0
  )

  const journeyXp = currentJourney.milestones
    .filter((milestone) =>
      completedMilestones.includes(`${activeJourney}-${milestone.id}`)
    )
    .reduce((sum, milestone) => sum + milestone.xp, 0)

  const progress = (completedCount / currentJourney.milestones.length) * 100
  const level = Math.floor(totalXp / 100) + 1

  async function toggleMilestone(id: number) {
    try {
      setError('')

      const { data: userData, error: userError } =
        await supabase.auth.getUser()

      if (userError) throw userError
      if (!userData.user) throw new Error('Please sign in first.')

      const key = `${activeJourney}-${id}`
      const alreadyCompleted = completedMilestones.includes(key)

      if (alreadyCompleted) {
        const { error: deleteError } = await supabase
          .from('completed_milestones')
          .delete()
          .eq('user_id', userData.user.id)
          .eq('journey_id', activeJourney)
          .eq('milestone_id', id)

        if (deleteError) throw deleteError

        setCompletedMilestones((current) =>
          current.filter((item) => item !== key)
        )
      } else {
        const { error: insertError } = await supabase
          .from('completed_milestones')
          .insert({
            user_id: userData.user.id,
            journey_id: activeJourney,
            milestone_id: id,
          })

        if (insertError) throw insertError

        setCompletedMilestones((current) => [...current, key])
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not update progress.'
      )
    }
  }

  return (
    <section className="bg-white rounded-2xl p-6 shadow-sm mb-8">
      <div className="flex items-center gap-2 mb-2">
        <Trophy className="text-sage" size={22} />
        <h3 className="text-lg font-bold text-olive">My Journey</h3>
      </div>

      <p className="text-sm text-olive/60 mb-6">
        Every small step brings you closer to your goal.
      </p>

      {error && (
        <p className="text-sm text-red-500 mb-4 break-words">{error}</p>
      )}

      {!loaded ? (
        <p className="text-sm text-olive/60 text-center py-6">
          Loading your journey...
        </p>
      ) : (
        <>
          {/* XP and Level */}
          <div className="bg-cream rounded-2xl p-5 mb-6">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs text-olive/60">YOUR EXPERIENCE</p>
                <p className="text-2xl font-bold text-olive">
                  Level {level}
                </p>
              </div>

              <div className="bg-rose-light p-3 rounded-xl">
                <Star className="text-rose" size={24} />
              </div>
            </div>

            <div className="flex justify-between text-xs text-olive/60 mb-2">
              <span>{totalXp} XP earned</span>
              <span>{level * 100} XP</span>
            </div>

            <div className="w-full bg-white rounded-full h-3 overflow-hidden">
              <div
                className="bg-sage h-3 rounded-full transition-all duration-500"
                style={{ width: `${totalXp % 100}%` }}
              />
            </div>
          </div>

          {/* Journey selection */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {journeys.map((journey) => {
              const Icon = journey.icon
              const selected = activeJourney === journey.id

              return (
                <button
                  key={journey.id}
                  onClick={() => setActiveJourney(journey.id)}
                  className={`p-4 rounded-xl text-left border-2 transition-all ${
                    selected
                      ? journey.color === 'sage'
                        ? 'border-sage bg-sage-light'
                        : 'border-rose bg-rose-light'
                      : 'border-transparent bg-cream'
                  }`}
                >
                  <Icon size={24} className="text-olive mb-2" />
                  <p className="font-bold text-olive">{journey.name}</p>
                  <p className="text-xs text-olive/60 mt-1">{journey.date}</p>
                </button>
              )
            })}
          </div>

          {/* Progress */}
          <div className="mb-7">
            <div className="flex justify-between items-center mb-2">
              <div>
                <h4 className="font-bold text-olive">
                  {currentJourney.name} Journey
                </h4>
                <p className="text-xs text-olive/60 mt-1">
                  {completedCount} of {currentJourney.milestones.length} milestones completed
                </p>
              </div>

              <span className="text-sm font-bold text-sage">
                {Math.round(progress)}%
              </span>
            </div>

            <div className="w-full h-3 rounded-full bg-cream overflow-hidden">
              <div
                className="h-full bg-sage rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Visual roadmap */}
          <div className="relative">
            <div className="absolute left-5 top-6 bottom-8 border-l-2 border-dashed border-sage-light" />

            <div className="space-y-5">
              {currentJourney.milestones.map((milestone, index) => {
                const completed = completedMilestones.includes(
                  `${activeJourney}-${milestone.id}`
                )
                const finalMilestone = index === currentJourney.milestones.length - 1

                return (
                  <div key={milestone.id} className="relative flex items-start gap-4">
                    <button
                      onClick={() => toggleMilestone(milestone.id)}
                      disabled={!loaded}
                      aria-label={completed ? 'Undo milestone' : 'Complete milestone'}
                      className={`relative z-10 w-11 h-11 shrink-0 rounded-full flex items-center justify-center border-4 border-white shadow-sm transition-all ${
                        completed
                          ? 'bg-sage text-white'
                          : finalMilestone
                            ? 'bg-rose-light text-rose'
                            : 'bg-cream text-olive/40 hover:bg-sage-light'
                      }`}
                    >
                      {completed ? (
                        <CheckCircle2 size={21} />
                      ) : finalMilestone ? (
                        <Trophy size={19} />
                      ) : (
                        <Circle size={19} />
                      )}
                    </button>

                    <div
                      className={`flex-1 rounded-2xl p-4 border transition-all ${
                        completed
                          ? 'bg-sage-light/40 border-sage-light'
                          : finalMilestone
                            ? 'bg-rose-light/40 border-rose-light'
                            : 'bg-cream border-transparent'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className={`text-sm font-bold ${
                            completed ? 'text-olive line-through opacity-60' : 'text-olive'
                          }`}>
                            {milestone.title}
                          </p>

                          <p className="text-xs text-olive/60 mt-1">
                            {milestone.description}
                          </p>
                        </div>

                        {completed && (
                          <CheckCircle2 className="text-sage shrink-0" size={18} />
                        )}
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <span className="text-xs font-semibold text-sage">
                          +{milestone.xp} XP
                        </span>

                        <span className="text-xs text-olive/50">
                          {completed ? 'Completed' : 'Tap to complete'}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Journey footer */}
          <div className="mt-6 pt-4 border-t border-sage-light flex items-center justify-between">
            <div className="flex items-center gap-2">
              {completedCount === currentJourney.milestones.length ? (
                <Sparkles className="text-rose" size={19} />
              ) : (
                <Flag className="text-sage" size={19} />
              )}
              <span className="text-sm text-olive/60">
                {completedCount === currentJourney.milestones.length
                  ? 'Journey completed!'
                  : 'Journey XP'}
              </span>
            </div>

            <span className="font-bold text-olive">{journeyXp} XP</span>
          </div>
        </>
      )}
    </section>
  )
}

export default Journey
