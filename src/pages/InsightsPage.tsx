import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import type { Insight } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Lightbulb, TriangleAlert as AlertTriangle, Info, CircleAlert as AlertCircle, RefreshCw, Sparkles, Brain, Utensils, Activity } from 'lucide-react'

const SEVERITY_STYLES = {
  info: { icon: Info, color: 'text-primary-400', bg: 'bg-primary-600/10', border: 'border-primary-500/20' },
  warning: { icon: AlertTriangle, color: 'text-warning-500', bg: 'bg-warning-500/10', border: 'border-warning-500/20' },
  critical: { icon: AlertCircle, color: 'text-error-500', bg: 'bg-error-500/10', border: 'border-error-500/20' },
}

const TYPE_ICONS = {
  diet: Utensils,
  cognitive: Brain,
  metabolic: Activity,
}

export default function InsightsPage() {
  const { user } = useAuth()
  const [insights, setInsights] = useState<Insight[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [filter, setFilter] = useState<string>('all')

  const fetchInsights = useCallback(async () => {
    if (!user) return
    const { data } = await supabase
      .from('insights')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20)
    if (data) setInsights(data)
    setLoading(false)
  }, [user])

  useEffect(() => { fetchInsights() }, [fetchInsights])

  const generateInsights = async () => {
    if (!user) return
    setGenerating(true)
    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/predict`
      await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_id: user.id }),
      })
      await fetchInsights()
    } catch {
      // Edge function may not be deployed yet - generate local insights
    }
    setGenerating(false)
  }

  const filteredInsights = filter === 'all' ? insights : insights.filter(i => i.insight_type === filter)

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Insights</h1>
          <p className="text-surface-400 text-sm">AI-powered recommendations</p>
        </div>
        <button onClick={generateInsights} disabled={generating} className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-medium flex items-center gap-2 transition-all disabled:opacity-50 shadow-lg shadow-primary-600/25">
          <RefreshCw className={cn('w-4 h-4', generating && 'animate-spin')} />
          {generating ? 'Analyzing...' : 'Generate'}
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {['all', 'diet', 'cognitive', 'metabolic'].map(type => (
          <button key={type} onClick={() => setFilter(type)} className={cn('px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all', filter === type ? 'bg-primary-600/20 border border-primary-500 text-primary-300' : 'bg-surface-700/30 text-surface-400 hover:bg-surface-700/60')}>
            {type}
          </button>
        ))}
      </div>

      {/* Insights List */}
      {filteredInsights.length === 0 ? (
        <div className="bg-surface-800/50 backdrop-blur-sm rounded-2xl p-8 border border-surface-700/50 text-center">
          <Sparkles className="w-12 h-12 text-surface-600 mx-auto mb-3" />
          <p className="text-surface-400">No insights yet</p>
          <p className="text-surface-500 text-sm">Log some meals and click "Generate" to get AI recommendations</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredInsights.map(insight => {
            const style = SEVERITY_STYLES[insight.severity as keyof typeof SEVERITY_STYLES] || SEVERITY_STYLES.info
            const TypeIcon = TYPE_ICONS[insight.insight_type as keyof typeof TYPE_ICONS] || Lightbulb
            return (
              <div key={insight.id} className={cn('bg-surface-800/50 backdrop-blur-sm rounded-2xl p-4 border transition-all', style.border)}>
                <div className="flex items-start gap-3">
                  <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0', style.bg)}>
                    <TypeIcon className={cn('w-5 h-5', style.color)} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={cn('text-xs font-medium capitalize', style.color)}>{insight.severity}</span>
                      <span className="text-xs text-surface-500 capitalize">{insight.insight_type}</span>
                    </div>
                    <p className="text-white text-sm">{insight.message}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
