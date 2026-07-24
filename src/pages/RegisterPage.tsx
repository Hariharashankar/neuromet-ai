import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Brain, Mail, Lock, ArrowRight, UserPlus } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function RegisterPage() {
  const { signUp } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    setLoading(true)
    setError(null)
    const { error } = await signUp(email, password)
    if (error) setError(error)
    else setSuccess(true)
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-surface-950 via-surface-900 to-primary-950 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-600 mb-4 shadow-lg shadow-primary-600/30">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">NeuroMet AI</h1>
          <p className="text-surface-400 mt-2">Create your account</p>
        </div>

        <div className="bg-surface-800/50 backdrop-blur-xl rounded-2xl p-8 border border-surface-700/50 shadow-2xl">
          {success ? (
            <div className="text-center py-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent-500/20 mb-4">
                <UserPlus className="w-6 h-6 text-accent-400" />
              </div>
              <h2 className="text-xl font-semibold text-white mb-2">Account Created!</h2>
              <p className="text-surface-400 text-sm">You can now sign in with your credentials.</p>
              <Link to="/login" className="mt-4 inline-flex items-center gap-2 text-primary-400 hover:text-primary-300 font-medium">
                Go to Sign In <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <>
              <h2 className="text-xl font-semibold text-white mb-6">Sign Up</h2>
              {error && (
                <div className="bg-error-50/10 border border-error-500/30 text-error-500 rounded-xl p-3 mb-4 text-sm">
                  {error}
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="w-full pl-11 pr-4 py-3 bg-surface-700/50 border border-surface-600/50 rounded-xl text-white placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all" required />
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (6+ characters)" className="w-full pl-11 pr-4 py-3 bg-surface-700/50 border border-surface-600/50 rounded-xl text-white placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all" required />
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                  <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm password" className="w-full pl-11 pr-4 py-3 bg-surface-700/50 border border-surface-600/50 rounded-xl text-white placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all" required />
                </div>
                <button type="submit" disabled={loading} className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-lg shadow-primary-600/25 hover:shadow-primary-600/40">
                  {loading ? 'Creating account...' : 'Create Account'} <ArrowRight className="w-4 h-4" />
                </button>
              </form>
              <div className="mt-6 text-center">
                <p className="text-surface-400 text-sm">
                  Already have an account?{' '}
                  <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium">Sign in</Link>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
