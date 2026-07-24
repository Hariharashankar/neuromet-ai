import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/hooks/useTheme'
import { supabase } from '@/lib/supabase'
import type { Profile } from '@/lib/types'
import { User, Ruler, Activity, Target, Moon, Sun, Save, LogOut } from 'lucide-react'

const ACTIVITY_LEVELS = ['Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active', 'Extremely Active']
const HEALTH_GOALS = ['Weight Loss', 'Muscle Gain', 'Cognitive Performance', 'Energy Stability', 'Heart Health', 'Better Sleep']

export default function ProfilePage() {
  const { user, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState({
    age: '',
    gender: 'male',
    weight: '',
    height: '',
    activity_level: 'Moderately Active',
    health_goals: [] as string[],
  })

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
      if (data) {
        setProfile(data)
        setForm({
          age: data.age?.toString() ?? '',
          gender: data.gender ?? 'male',
          weight: data.weight?.toString() ?? '',
          height: data.height?.toString() ?? '',
          activity_level: data.activity_level ?? 'Moderately Active',
          health_goals: data.health_goals ?? [],
        })
      }
      setLoading(false)
    }
    fetchProfile()
  }, [user])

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
    setSaving(true)
    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      age: form.age ? parseInt(form.age) : null,
      gender: form.gender,
      weight: form.weight ? parseFloat(form.weight) : null,
      height: form.height ? parseFloat(form.height) : null,
      activity_level: form.activity_level,
      health_goals: form.health_goals,
    })
    if (!error) {
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }
    setSaving(false)
  }

  if (loading) return <div className="p-6 text-surface-400">Loading profile...</div>

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Profile</h1>
        <button onClick={signOut} className="px-4 py-2 bg-surface-700/50 text-surface-300 rounded-xl font-medium flex items-center gap-2 hover:bg-surface-700 transition-all text-sm">
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>

      {/* User Info */}
      <div className="bg-surface-800/50 backdrop-blur-xl rounded-2xl p-6 border border-surface-700/50">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-primary-600/10 flex items-center justify-center">
            <User className="w-7 h-7 text-primary-400" />
          </div>
          <div>
            <p className="text-white font-semibold">{user?.email}</p>
            <p className="text-surface-400 text-sm">Member since {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : 'Today'}</p>
          </div>
        </div>

        {/* Theme Toggle */}
        <div className="flex items-center justify-between py-3 border-t border-surface-700/50">
          <span className="text-surface-300 text-sm">Appearance</span>
          <button onClick={toggleTheme} className="px-4 py-2 bg-surface-700/50 rounded-xl text-surface-300 flex items-center gap-2 hover:bg-surface-700 transition-all text-sm">
            {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
          </button>
        </div>
      </div>

      {/* Editable Profile */}
      <div className="bg-surface-800/50 backdrop-blur-xl rounded-2xl p-6 border border-surface-700/50 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <Ruler className="w-6 h-6 text-primary-400" />
          <h2 className="text-lg font-semibold text-white">Personal Details</h2>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-surface-400 mb-1 block">Age</label>
            <input type="number" value={form.age} onChange={e => setForm(p => ({ ...p, age: e.target.value }))} className="w-full px-4 py-3 bg-surface-700/50 border border-surface-600/50 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all" />
          </div>
          <div>
            <label className="text-sm text-surface-400 mb-1 block">Gender</label>
            <select value={form.gender} onChange={e => setForm(p => ({ ...p, gender: e.target.value }))} className="w-full px-4 py-3 bg-surface-700/50 border border-surface-600/50 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all">
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-surface-400 mb-1 block">Weight (kg)</label>
            <input type="number" value={form.weight} onChange={e => setForm(p => ({ ...p, weight: e.target.value }))} className="w-full px-4 py-3 bg-surface-700/50 border border-surface-600/50 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all" />
          </div>
          <div>
            <label className="text-sm text-surface-400 mb-1 block">Height (cm)</label>
            <input type="number" value={form.height} onChange={e => setForm(p => ({ ...p, height: e.target.value }))} className="w-full px-4 py-3 bg-surface-700/50 border border-surface-600/50 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all" />
          </div>
        </div>

        <div className="pt-2">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="w-5 h-5 text-primary-400" />
            <label className="text-sm text-surface-300 font-medium">Activity Level</label>
          </div>
          <div className="space-y-2">
            {ACTIVITY_LEVELS.map(level => (
              <button key={level} onClick={() => setForm(p => ({ ...p, activity_level: level }))} className={`w-full px-4 py-2.5 rounded-xl text-left text-sm transition-all ${form.activity_level === level ? 'bg-primary-600/20 border-primary-500 text-white border' : 'bg-surface-700/30 border border-transparent text-surface-400 hover:border-surface-600'}`}>
                {level}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2">
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-5 h-5 text-primary-400" />
            <label className="text-sm text-surface-300 font-medium">Health Goals</label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {HEALTH_GOALS.map(goal => (
              <button key={goal} onClick={() => toggleGoal(goal)} className={`px-3 py-2.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 ${form.health_goals.includes(goal) ? 'bg-primary-600/20 border-primary-500 text-white border' : 'bg-surface-700/30 border border-transparent text-surface-400 hover:border-surface-600'}`}>
                {goal}
              </button>
            ))}
          </div>
        </div>

        <button onClick={saveProfile} disabled={saving} className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-lg shadow-primary-600/25 mt-4">
          <Save className="w-4 h-4" /> {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>
    </div>
  )
}
