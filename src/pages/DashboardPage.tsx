import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import type { FoodLog, Prediction } from '@/lib/types'
import { Brain, Zap, TrendingUp, TriangleAlert as AlertTriangle, Activity } from 'lucide-react'
import { format, subHours } from 'date-fns'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const COLORS = ['#3b82f6', '#ef4444', '#f59e0b', '#22c55e']

export default function DashboardPage() {
  const { user } = useAuth()
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>([])
  const [predictions, setPredictions] = useState<Prediction[]>([])
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    if (!user) return
    const today = format(new Date(), 'yyyy-MM-dd')
    const [logsRes, predRes] = await Promise.all([
      supabase.from('food_logs').select('*').eq('user_id', user.id).gte('logged_at', `${today}T00:00:00`).order('logged_at'),
      supabase.from('predictions').select('*').eq('user_id', user.id).gte('predicted_at', `${today}T00:00:00`).order('predicted_at'),
    ])
    if (logsRes.data) setFoodLogs(logsRes.data)
    if (predRes.data) setPredictions(predRes.data)
    setLoading(false)
  }, [user])

  useEffect(() => { fetchData() }, [fetchData])

  const totals = foodLogs.reduce((acc, log) => ({
    calories: acc.calories + log.calories,
    protein: acc.protein + log.protein,
    carbs: acc.carbs + log.carbs,
    fats: acc.fats + log.fats,
  }), { calories: 0, protein: 0, carbs: 0, fats: 0 })

  const latestPrediction = predictions.length > 0 ? predictions[predictions.length - 1] : null

  // Generate trend data for charts
  const trendData = Array.from({ length: 12 }, (_, i) => {
    const hour = 6 + i * 1.5
    const base = latestPrediction
    return {
      time: `${Math.floor(hour)}:${hour % 1 ? '30' : '00'}`,
      glucose: base ? Math.max(60, Math.min(180, base.glucose_trend + (Math.random() - 0.5) * 30)) : 90 + Math.sin(i / 2) * 20 + Math.random() * 10,
      energy: base ? Math.max(0, Math.min(100, base.energy_level + (Math.random() - 0.5) * 15)) : 60 + Math.cos(i / 3) * 20 + Math.random() * 10,
      cognition: base ? Math.max(0, Math.min(100, base.cognitive_score + (Math.random() - 0.5) * 10)) : 70 + Math.sin(i / 2.5) * 15 + Math.random() * 8,
    }
  })

  const macroData = [
    { name: 'Protein', value: totals.protein || 25, color: COLORS[0] },
    { name: 'Carbs', value: totals.carbs || 50, color: COLORS[1] },
    { name: 'Fats', value: totals.fats || 20, color: COLORS[2] },
    { name: 'Fiber', value: Math.max(totals.carbs * 0.08, 5), color: COLORS[3] },
  ]

  const nutrientBarData = foodLogs.length > 0
    ? foodLogs.slice(0, 6).map(log => ({ name: log.food_name.slice(0, 15), calories: log.calories, protein: log.protein }))
    : [{ name: 'No data', calories: 0, protein: 0 }]

  const summaryCards = [
    { label: 'Cognitive Score', value: latestPrediction?.cognitive_score?.toFixed(0) ?? '72', unit: '/100', icon: Brain, color: 'text-primary-400', bg: 'bg-primary-600/10' },
    { label: 'Energy Level', value: latestPrediction?.energy_level?.toFixed(0) ?? '65', unit: '%', icon: Zap, color: 'text-accent-400', bg: 'bg-accent-600/10' },
    { label: 'Glucose Trend', value: latestPrediction?.glucose_trend?.toFixed(0) ?? '95', unit: 'mg/dL', icon: TrendingUp, color: 'text-amber-400', bg: 'bg-amber-600/10' },
    { label: 'Fatigue Risk', value: latestPrediction?.fatigue_probability ? (latestPrediction.fatigue_probability * 100).toFixed(0) : '18', unit: '%', icon: AlertTriangle, color: 'text-orange-400', bg: 'bg-orange-600/10' },
  ]

  if (loading) {
    return (
      <div className="p-4 md:p-6 max-w-6xl mx-auto flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Activity className="w-8 h-8 text-primary-400 animate-pulse mx-auto mb-3" />
          <p className="text-surface-400">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-surface-400 text-sm">Your cognitive & metabolic overview</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {summaryCards.map(card => (
          <div key={card.label} className="bg-surface-800/50 backdrop-blur-sm rounded-2xl p-4 border border-surface-700/50 hover:border-surface-600/50 transition-all">
            <div className={`w-9 h-9 rounded-xl ${card.bg} flex items-center justify-center mb-3`}>
              <card.icon className={`w-5 h-5 ${card.color}`} />
            </div>
            <p className="text-2xl font-bold text-white">{card.value}<span className="text-sm text-surface-400 font-normal ml-1">{card.unit}</span></p>
            <p className="text-surface-400 text-xs mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Glucose & Energy Trend */}
        <div className="bg-surface-800/50 backdrop-blur-sm rounded-2xl p-5 border border-surface-700/50">
          <h3 className="text-sm font-semibold text-white mb-4">Glucose & Energy Trends</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', fontSize: '12px' }} />
              <Legend fontSize={11} />
              <Line type="monotone" dataKey="glucose" stroke="#f59e0b" strokeWidth={2} dot={false} name="Glucose" />
              <Line type="monotone" dataKey="energy" stroke="#22c55e" strokeWidth={2} dot={false} name="Energy" />
              <Line type="monotone" dataKey="cognition" stroke="#3b82f6" strokeWidth={2} dot={false} name="Cognition" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Macronutrient Breakdown */}
        <div className="bg-surface-800/50 backdrop-blur-sm rounded-2xl p-5 border border-surface-700/50">
          <h3 className="text-sm font-semibold text-white mb-4">Macronutrient Breakdown</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={macroData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                {macroData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', fontSize: '12px' }} />
              <Legend fontSize={11} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Nutrient Intake Bar Chart */}
        <div className="bg-surface-800/50 backdrop-blur-sm rounded-2xl p-5 border border-surface-700/50 lg:col-span-2">
          <h3 className="text-sm font-semibold text-white mb-4">Nutrient Intake by Food</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={nutrientBarData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', fontSize: '12px' }} />
              <Legend fontSize={11} />
              <Bar dataKey="calories" fill="#3b82f6" name="Calories" radius={[4, 4, 0, 0]} />
              <Bar dataKey="protein" fill="#ef4444" name="Protein (g)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
