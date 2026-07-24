import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { User, Ruler, Activity, Target, ArrowRight, Check } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const ACTIVITY_LEVELS = ['Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active', 'Extremely Active']
const HEALTH_GOALS = ['Weight Loss', 'Muscle Gain', 'Cognitive Performance', 'Energy Stability', 'Heart Health', 'Better Sleep']

export default function OnboardingPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    age: '',
    gender: 'male',
    weight: '',
    height: '',
    activity_level: 'Moderately Active',
    health_goals: [] as string[],
  })

  const updateForm = (key: string, value: string | string[]) => {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  const toggleGoal = (goal: string) => {
    setForm(prev => ({
      ...prev,
      health_goals: prev.health_goals.includes(goal)
        ? prev.health_goals.filter(g => g !== goal)
        : [...prev.health_goals, goal],
    }))
  }

  const saveProfile = async () => {
    if (!user) return
    setLoading(true)
    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      age: form.age ? parseInt(form.age) : null,
      gender: form.gender,
      weight: form.weight ? parseFloat(form.weight) : null,
      height: form.height ? parseFloat(form.height) : null,
      activity_level: form.activity_level,
      health_goals: form.health_goals,
    })
    if (!error) navigate('/dashboard')
    setLoading(false)
  }

  const steps = [
    // Step 0: Basic info
    <div key="basic" className="space-y-4">
      <div className="flex items-center gap-3 mb-6">
        <User className="w-8 h-8 text-primary-400" />
        <div>
          <h2 className="text-xl font-semibold text-white">Basic Information</h2>
          <p className="text-surface-400 text-sm">Tell us about yourself</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm text-surface-400 mb-1 block">Age</label>
          <input type="number" value={form.age} onChange={e => updateForm('age', e.target.value)} placeholder="25" className="w-full px-4 py-3 bg-surface-700/50 border border-surface-600/50 rounded-xl text-white placeholder-surface-500 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all" />
        </div>
        <div>
          <label className="text-sm text-surface-400 mb-1 block">Gender</label>
          <select value={form.gender} onChange={e => updateForm('gender', e.target.value)} className="w-full px-4 py-3 bg-surface-700/50 border border-surface-600/50 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all">
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>
    </div>,

    // Step 1: Body metrics
    <div key="metrics" className="space-y-4">
      <div className="flex items-center gap-3 mb-6">
        <Ruler className="w-8 h-8 text-primary-400" />
        <div>
          <h2 className="text-xl font-semibold text-white">Body Metrics</h2>
          <p className="text-surface-400 text-sm">Help us personalize predictions</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm text-surface-400 mb-1 block">Weight (kg)</label>
          <input type="number" value={form.weight} onChange={e => updateForm('weight', e.target.value)} placeholder="70" className="w-full px-4 py-3 bg-surface-700/50 border border-surface-600/50 rounded-xl text-white placeholder-surface-500 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all" />
        </div>
        <div>
          <label className="text-sm text-surface-400 mb-1 block">Height (cm)</label>
          <input type="number" value={form.height} onChange={e => updateForm('height', e.target.value)} placeholder="175" className="w-full px-4 py-3 bg-surface-700/50 border border-surface-600/50 rounded-xl text-white placeholder-surface-500 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all" />
        </div>
      </div>
    </div>,

    // Step 2: Activity level
    <div key="activity" className="space-y-4">
      <div className="flex items-center gap-3 mb-6">
        <Activity className="w-8 h-8 text-primary-400" />
        <div>
          <h2 className="text-xl font-semibold text-white">Activity Level</h2>
          <p className="text-surface-400 text-sm">How active are you?</p>
        </div>
      </div>
      <div className="space-y-2">
        {ACTIVITY_LEVELS.map(level => (
          <button key={level} onClick={() => updateForm('activity_level', level)} className={`w-full px-4 py-3 rounded-xl text-left transition-all ${form.activity_level === level ? 'bg-primary-600/20 border-primary-500 text-white border' : 'bg-surface-700/50 border-surface-600/50 text-surface-300 border border-transparent hover:border-surface-500'}`}>
            {level}
          </button>
        ))}
      </div>
    </div>,

    // Step 3: Health goals
    <div key="goals" className="space-y-4">
      <div className="flex items-center gap-3 mb-6">
        <Target className="w-8 h-8 text-primary-400" />
        <div>
          <h2 className="text-xl font-semibold text-white">Health Goals</h2>
          <p className="text-surface-400 text-sm">Select all that apply</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {HEALTH_GOALS.map(goal => (
          <button key={goal} onClick={() => toggleGoal(goal)} className={`px-4 py-3 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${form.health_goals.includes(goal) ? 'bg-primary-600/20 border-primary-500 text-white border' : 'bg-surface-700/50 border-surface-600/50 text-surface-300 border border-transparent hover:border-surface-500'}`}>
            {form.health_goals.includes(goal) && <Check className="w-4 h-4 text-primary-400" />}
            {goal}
          </button>
        ))}
      </div>
    </div>,
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-surface-950 via-surface-900 to-primary-950 p-4 flex items-center justify-center">
      <div className="w-full max-w-lg">
        <div className="flex items-center justify-between mb-8">
          {steps.map((_, i) => (
            <div key={i} className={`h-1 flex-1 mx-1 rounded-full transition-all ${i <= step ? 'bg-primary-500' : 'bg-surface-700'}`} />
          ))}
        </div>

        <div className="bg-surface-800/50 backdrop-blur-xl rounded-2xl p-8 border border-surface-700/50 shadow-2xl">
          {steps[step]}

          <div className="flex justify-between mt-8">
            {step > 0 && (
              <button onClick={() => setStep(s => s - 1)} className="px-6 py-3 bg-surface-700/50 text-surface-300 rounded-xl font-medium hover:bg-surface-700 transition-all">
                Back
              </button>
            )}
            <div className="flex-1" />
            {step < steps.length - 1 ? (
              <button onClick={() => setStep(s => s + 1)} className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg shadow-primary-600/25">
                Next <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={saveProfile} disabled={loading} className="px-6 py-3 bg-accent-600 hover:bg-accent-700 text-white rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg shadow-accent-600/25 disabled:opacity-50">
                {loading ? 'Saving...' : 'Get Started'} <Check className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
