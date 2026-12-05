
import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import Header from './components/Header'
import Dashboard from './components/Dashboard'
import Settings from './components/Settings'
import Auth from './components/Auth'
import { ThemeProvider } from './context/ThemeContext'
import { supabase } from './lib/supabase'

type Page = 'dashboard' | 'settings'

function AppContent() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState<Page>('dashboard')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setCurrentPage('dashboard')
    })

    return () => subscription.unsubscribe()
  }, [])

  async function handleSignOut() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Sign out error:', error.message)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <p className="text-olive font-medium">Loading ExamPilot...</p>
      </div>
    )
  }

  if (!session) {
    return <Auth />
  }

  return (
    <div className="min-h-screen w-full bg-cream">
      <Header
        onSettingsClick={() => setCurrentPage('settings')}
        onHomeClick={() => setCurrentPage('dashboard')}
        onSignOut={handleSignOut}
      />

      {currentPage === 'dashboard' ? (
        <Dashboard />
      ) : (
        <main className="max-w-7xl mx-auto px-6 py-8">
          <Settings />
        </main>
      )}
    </div>
  )
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  )
}

export default App
