'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Lock, UserPlus, LogIn } from 'lucide-react'

export function LoginForm() {
  const router = useRouter()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register'
      const payload = mode === 'login' ? { email, password } : { name, email, password }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = (await res.json()) as { error?: string }
      if (!res.ok) {
        setError(data.error || 'Authentication failed.')
        setLoading(false)
        return
      }

      router.push('/community')
      router.refresh()
    } catch {
      setError('Could not reach the server. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="rounded-3xl border border-plum/15 bg-white p-8 shadow-sm">
      <div className="mb-6 flex rounded-full bg-lavender p-1">
        <button
          type="button"
          onClick={() => {
            setMode('login')
            setError(null)
          }}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full py-2.5 text-sm font-medium transition-colors ${
            mode === 'login' ? 'bg-plum text-ivory' : 'text-plum/75 hover:text-plum'
          }`}
        >
          <LogIn className="size-4" />
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register')
            setError(null)
          }}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full py-2.5 text-sm font-medium transition-colors ${
            mode === 'register' ? 'bg-plum text-ivory' : 'text-plum/75 hover:text-plum'
          }`}
        >
          <UserPlus className="size-4" />
          Create Account
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-rose bg-rose/20 px-4 py-3 text-sm text-plum"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'register' && (
          <div>
            <label htmlFor="auth-name" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-plum/70">
              Display Name
            </label>
            <input
              id="auth-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="How you'd like to appear"
              className="w-full rounded-xl border border-plum/20 bg-ivory/60 px-4 py-3 text-sm text-plum placeholder:text-plum/40 focus:border-plum focus:outline-none"
            />
          </div>
        )}

        <div>
          <label htmlFor="auth-email" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-plum/70">
            Email Address
          </label>
          <input
            id="auth-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-plum/20 bg-ivory/60 px-4 py-3 text-sm text-plum placeholder:text-plum/40 focus:border-plum focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="auth-password" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-plum/70">
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            className="w-full rounded-xl border border-plum/20 bg-ivory/60 px-4 py-3 text-sm text-plum placeholder:text-plum/40 focus:border-plum focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-plum px-6 py-3.5 text-sm font-medium text-ivory transition-colors hover:bg-plum-deep disabled:opacity-60"
        >
          <Lock className="size-4" />
          {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
        </button>
      </form>

      <div className="mt-6 rounded-2xl bg-lavender/70 p-4 text-xs leading-relaxed text-plum/80">
        <p className="font-semibold text-plum">Demo Accounts (Seeded in MongoDB)</p>
        <p className="mt-1">
          Member: <code>member@astrae.org</code> / <code>member123</code>
        </p>
        <p>
          Admin: <code>admin@astrae.org</code> / <code>admin123</code>
        </p>
      </div>
    </div>
  )
}
