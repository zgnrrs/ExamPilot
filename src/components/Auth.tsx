
import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { BookOpen, Mail, Lock } from 'lucide-react'

function Auth() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function handleAuth(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) throw error
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        })

        if (error) throw error

        setMessage('Registration successful! Check your email to confirm your account.')
      }
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Something went wrong.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-cream flex items-center justify-center p-4">
      <section className="w-full max-w-md bg-white rounded-3xl p-7 sm:p-9 shadow-sm">
        <div className="flex justify-center mb-5">
          <div className="bg-sage-light p-4 rounded-2xl">
            <BookOpen size={32} className="text-sage" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-olive text-center">
          Welcome to ExamPilot
        </h1>

        <p className="text-sm text-olive/60 text-center mt-2 mb-7">
          Your personal learning companion.
        </p>

        <div className="grid grid-cols-2 bg-cream rounded-xl p-1 mb-6">
          <button
            type="button"
            onClick={() => {
              setIsLogin(true)
              setMessage('')
            }}
            className={`p-3 rounded-lg text-sm font-semibold ${
              isLogin ? 'bg-white text-olive shadow-sm' : 'text-olive/60'
            }`}
          >
            Sign In
          </button>

          <button
            type="button"
            onClick={() => {
              setIsLogin(false)
              setMessage('')
            }}
            className={`p-3 rounded-lg text-sm font-semibold ${
              !isLogin ? 'bg-white text-olive shadow-sm' : 'text-olive/60'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-olive mb-2">
              Email
            </label>
            <div className="flex items-center gap-3 border border-sage-light rounded-xl px-3">
              <Mail size={18} className="text-sage" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full min-w-0 py-3 bg-transparent outline-none text-olive"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-olive mb-2">
              Password
            </label>
            <div className="flex items-center gap-3 border border-sage-light rounded-xl px-3">
              <Lock size={18} className="text-sage" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full min-w-0 py-3 bg-transparent outline-none text-olive"
              />
            </div>
          </div>

          {message && (
            <p className="text-sm text-rose break-words">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-sage text-white font-semibold rounded-xl p-3 hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {loading
              ? 'Please wait...'
              : isLogin
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </form>
      </section>
    </main>
  )
}

export default Auth
