import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import type { FoodLog, Prediction } from '@/lib/types'
import { Calendar, Download, TrendingUp, ChartBar as BarChart3 } from 'lucide-react'
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subWeeks, subMonths } from 'date-fns'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

type ViewMode = 'weekly' | 'monthly'

export default function AnalyticsPage() {
  const { user } = useAuth()
  const [mode, setMode] = useState<ViewMode>('weekly')
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>([])
  const [predictions, setPredictions] = useState<Prediction[]>([])
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    if (!user) return
    const start = mode === 'weekly' ? format(startOfWeek(new Date()), 'yyyy-MM-dd') : format(startOfMonth(new Date()), 'yyyy-MM-dd')
    const end = mode === 'weekly' ? format(endOfWeek(new Date()), 'yyyy-MM-dd') : format(endOfMonth(new Date()), 'yyyy-MM-dd')
    const [logsRes, predRes] = await Promise.all([
      supabase.from('food_logs').select('*').eq('user_id', user.id).gte('logged_at', `${start}T00:00:00`).lte('logged_at', `${end}T23:59:59`).order('logged_at'),
      supabase.from('predictions').select('*').eq('user_id', user.id).gte('predicted_at', `${start}T00:00:00`).lte('predicted_at', `${end}T23:59:59`).order('predicted_at'),
    ])
    if (logsRes.data) setFoodLogs(logsRes.data)
    if (predRes.data) setPredictions(predRes.data)
    setLoading(false)
  }, [user, mode])

  useEffect(() => { fetchData() }, [fetchData])

  const dailyData = foodLogs.reduce((acc, log) => {
    const day = format(new Date(log.logged_at), 'MMM dd')
    if (!acc[day]) acc[day] = { day, calories: 0, protein: 0, carbs: 0, fats: 0 }
    acc[day].calories += log.calories
    acc[day].protein += log.protein
    acc[day].carbs += log.carbs
    acc[day].fats += log.fats
    return acc
  }, {} as Record<string, { day: string; calories: number; protein: number; carbs: number; fats: number }>)

  const chartData = Object.values(dailyData)

  const predictionTrend = predictions.map(p => ({
    time: format(new Date(p.predicted_at), 'MMM dd HH:mm'),
    glucose: p.glucose_trend,
    energy: p.energy_level,
    cognition: p.cognitive_score,
    fatigue: p.fatigue_probability * 100,
  }))

  const avgNutrients = chartData.length > 0
    ? { calories: Math.round(chartData.reduce((s, d) => s + d.calories, 0) / chartData.length), protein: Math.round(chartData.reduce((s, d) => s + d.protein, 0) / chartData.length), carbs: Math.round(chartData.reduce((s, d) => s + d.carbs, 0) / chartData.length), fats: Math.round(chartData.reduce((s, d) => s + d.fats, 0) / chartData.length) }
    : { calories: 0, protein: 0, carbs: 0, fats: 0 }

  const exportPDF = () => {
    const doc = new jsPDF()
    doc.setFontSize(18)
    doc.text('NeuroMet AI - Analytics Report', 14, 22)
    doc.setFontSize(10)
    doc.text(`Period: ${mode === 'weekly' ? 'Weekly' : 'Monthly'} Report | Generated: ${format(new Date(), 'PPP')}`, 14, 30)

    autoTable(doc, {
      startY: 38,
      head: [['Day', 'Calories', 'Protein (g)', 'Carbs (g)', 'Fats (g)']],
      body: chartData.map(d => [d.day, Math.round(d.calories), Math.round(d.protein), Math.round(d.carbs), Math.round(d.fats)]),
      theme: 'grid',
      styles: { fontSize: 9 },
      headStyles: { fillColor: [59, 130, 246] },
    })

    const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable?.finalY ?? 120
    doc.setFontSize(12)
    doc.text('Averages', 14, finalY + 12)
    autoTable(doc, {
      startY: finalY + 16,
      head: [['Metric', 'Average']],
      body: [
        ['Calories', `${avgNutrients.calories} kcal`],
        ['Protein', `${avgNutrients.protein} g`],
        ['Carbs', `${avgNutrients.carbs} g`],
        ['Fats', `${avgNutrients.fats} g`],
      ],
      theme: 'grid',
      styles: { fontSize: 9 },
      headStyles: { fillColor: [59, 130, 246] },
    })

    doc.save(`neuromet-report-${mode}-${format(new Date(), 'yyyy-MM-dd')}.pdf`)
  }

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Analytics</h1>
          <p className="text-surface-400 text-sm">Historical trends and reports</p>
        </div>
        <button onClick={exportPDF} className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg shadow-primary-600/25">
          <Download className="w-4 h-4" /> Export PDF
        </button>
      </div>

      {/* Mode Toggle */}
      <div className="flex gap-2">
        {(['weekly', 'monthly'] as ViewMode[]).map(m => (
          <button key={m} onClick={() => setMode(m)} className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all ${mode === m ? 'bg-primary-600/20 border border-primary-500 text-primary-300' : 'bg-surface-700/30 text-surface-400 hover:bg-surface-700/60'}`}>
            {m}
          </button>
        ))}
      </div>

      {/* Averages */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Avg Calories', value: avgNutrients.calories, unit: 'kcal', icon: BarChart3, color: 'text-primary-400' },
          { label: 'Avg Protein', value: avgNutrients.protein, unit: 'g', icon: TrendingUp, color: 'text-red-400' },
          { label: 'Avg Carbs', value: avgNutrients.carbs, unit: 'g', icon: TrendingUp, color: 'text-amber-400' },
          { label: 'Avg Fats', value: avgNutrients.fats, unit: 'g', icon: TrendingUp, color: 'text-yellow-400' },
        ].map(item => (
          <div key={item.label} className="bg-surface-800/50 backdrop-blur-sm rounded-2xl p-4 border border-surface-700/50">
            <item.icon className={`w-5 h-5 ${item.color} mb-2`} />
            <p className="text-xl font-bold text-white">{item.value}<span className="text-sm text-surface-400 font-normal ml-1">{item.unit}</span></p>
            <p className="text-surface-400 text-xs mt-1">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Daily Nutrient Trends */}
      <div className="bg-surface-800/50 backdrop-blur-sm rounded-2xl p-5 border border-surface-700/50">
        <h3 className="text-sm font-semibold text-white mb-4">Daily Nutrient Intake</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
            <YAxis stroke="#64748b" fontSize={11} />
            <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', fontSize: '12px' }} />
            <Legend fontSize={11} />
            <Bar dataKey="calories" fill="#3b82f6" name="Calories" radius={[4, 4, 0, 0]} />
            <Bar dataKey="protein" fill="#ef4444" name="Protein (g)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Prediction Trends */}
      {predictionTrend.length > 0 && (
        <div className="bg-surface-800/50 backdrop-blur-sm rounded-2xl p-5 border border-surface-700/50">
          <h3 className="text-sm font-semibold text-white mb-4">Prediction Trends</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={predictionTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={10} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', fontSize: '12px' }} />
              <Legend fontSize={11} />
              <Line type="monotone" dataKey="glucose" stroke="#f59e0b" strokeWidth={2} dot={false} name="Glucose" />
              <Line type="monotone" dataKey="energy" stroke="#22c55e" strokeWidth={2} dot={false} name="Energy" />
              <Line type="monotone" dataKey="cognition" stroke="#3b82f6" strokeWidth={2} dot={false} name="Cognition" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
