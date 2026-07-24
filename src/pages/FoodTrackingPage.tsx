import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { cn, COMMON_FOODS, getMealType } from '@/lib/utils'
import type { FoodLog } from '@/lib/types'
import { Search, Plus, Trash2, Utensils, Flame, Beef, Wheat, Droplets, Clock, X } from 'lucide-react'
import { format } from 'date-fns'

const MEAL_TYPES = ['breakfast', 'lunch', 'snack', 'dinner']

export default function FoodTrackingPage() {
  const { user } = useAuth()
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>([])
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    food_name: '',
    calories: '',
    protein: '',
    carbs: '',
    fats: '',
    meal_type: getMealType(),
  })

  const fetchFoodLogs = useCallback(async () => {
    if (!user) return
    const today = format(new Date(), 'yyyy-MM-dd')
    const { data } = await supabase
      .from('food_logs')
      .select('*')
      .eq('user_id', user.id)
      .gte('logged_at', `${today}T00:00:00`)
      .order('logged_at', { ascending: false })
    if (data) setFoodLogs(data)
  }, [user])

  useEffect(() => { fetchFoodLogs() }, [fetchFoodLogs])

  const totals = foodLogs.reduce(
    (acc, log) => ({
      calories: acc.calories + log.calories,
      protein: acc.protein + log.protein,
      carbs: acc.carbs + log.carbs,
      fats: acc.fats + log.fats,
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 }
  )

  const filteredFoods = COMMON_FOODS.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase())
  )

  const addFood = async (food: { name: string; nutrients: { calories: number; protein: number; carbs: number; fats: number } }) => {
    if (!user) return
    setLoading(true)
    await supabase.from('food_logs').insert({
      user_id: user.id,
      food_name: food.name,
      calories: food.nutrients.calories,
      protein: food.nutrients.protein,
      carbs: food.nutrients.carbs,
      fats: food.nutrients.fats,
      meal_type: form.meal_type,
    })
    await fetchFoodLogs()
    setShowAdd(false)
    setLoading(false)
  }

  const addCustomFood = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !form.food_name) return
    setLoading(true)
    await supabase.from('food_logs').insert({
      user_id: user.id,
      food_name: form.food_name,
      calories: parseFloat(form.calories) || 0,
      protein: parseFloat(form.protein) || 0,
      carbs: parseFloat(form.carbs) || 0,
      fats: parseFloat(form.fats) || 0,
      meal_type: form.meal_type,
    })
    setForm({ food_name: '', calories: '', protein: '', carbs: '', fats: '', meal_type: getMealType() })
    await fetchFoodLogs()
    setShowAdd(false)
    setLoading(false)
  }

  const deleteFood = async (id: string) => {
    await supabase.from('food_logs').delete().eq('id', id)
    setFoodLogs(prev => prev.filter(f => f.id !== id))
  }

  const macroItems = [
    { label: 'Calories', value: totals.calories, unit: 'kcal', icon: Flame, color: 'text-orange-400' },
    { label: 'Protein', value: totals.protein, unit: 'g', icon: Beef, color: 'text-red-400' },
    { label: 'Carbs', value: totals.carbs, unit: 'g', icon: Wheat, color: 'text-amber-400' },
    { label: 'Fats', value: totals.fats, unit: 'g', icon: Droplets, color: 'text-yellow-400' },
  ]

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Food Tracking</h1>
          <p className="text-surface-400 text-sm">Log your meals and track nutrients</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className={cn('px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg', showAdd ? 'bg-surface-700 text-surface-300' : 'bg-primary-600 text-white shadow-primary-600/25 hover:bg-primary-700')}>
          {showAdd ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showAdd ? 'Cancel' : 'Add Food'}
        </button>
      </div>

      {/* Daily Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {macroItems.map(item => (
          <div key={item.label} className="bg-surface-800/50 backdrop-blur-sm rounded-2xl p-4 border border-surface-700/50">
            <div className="flex items-center gap-2 mb-2">
              <item.icon className={cn('w-4 h-4', item.color)} />
              <span className="text-surface-400 text-xs font-medium">{item.label}</span>
            </div>
            <p className="text-2xl font-bold text-white">{Math.round(item.value)}<span className="text-sm text-surface-400 font-normal ml-1">{item.unit}</span></p>
          </div>
        ))}
      </div>

      {/* Add Food Panel */}
      {showAdd && (
        <div className="bg-surface-800/50 backdrop-blur-xl rounded-2xl p-6 border border-surface-700/50 space-y-4 animate-in">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search foods..." className="w-full pl-11 pr-4 py-3 bg-surface-700/50 border border-surface-600/50 rounded-xl text-white placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all" />
          </div>

          {search && (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {filteredFoods.map(food => (
                <button key={food.name} onClick={() => addFood(food)} disabled={loading} className="w-full px-4 py-3 bg-surface-700/30 hover:bg-surface-700/60 rounded-xl text-left transition-all flex items-center justify-between group">
                  <div>
                    <p className="text-white font-medium text-sm">{food.name}</p>
                    <p className="text-surface-400 text-xs">{food.nutrients.calories} kcal | P: {food.nutrients.protein}g | C: {food.nutrients.carbs}g | F: {food.nutrients.fats}g</p>
                  </div>
                  <Plus className="w-4 h-4 text-surface-500 group-hover:text-primary-400 transition-colors" />
                </button>
              ))}
              {filteredFoods.length === 0 && <p className="text-surface-500 text-sm text-center py-4">No foods found. Add manually below.</p>}
            </div>
          )}

          <div className="border-t border-surface-700/50 pt-4">
            <h3 className="text-sm font-medium text-surface-300 mb-3">Manual Entry</h3>
            <form onSubmit={addCustomFood} className="space-y-3">
              <input type="text" value={form.food_name} onChange={e => setForm(p => ({ ...p, food_name: e.target.value }))} placeholder="Food name" className="w-full px-4 py-3 bg-surface-700/50 border border-surface-600/50 rounded-xl text-white placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all" required />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <input type="number" value={form.calories} onChange={e => setForm(p => ({ ...p, calories: e.target.value }))} placeholder="Calories" className="w-full px-3 py-3 bg-surface-700/50 border border-surface-600/50 rounded-xl text-white placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all text-sm" />
                <input type="number" value={form.protein} onChange={e => setForm(p => ({ ...p, protein: e.target.value }))} placeholder="Protein (g)" className="w-full px-3 py-3 bg-surface-700/50 border border-surface-600/50 rounded-xl text-white placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all text-sm" />
                <input type="number" value={form.carbs} onChange={e => setForm(p => ({ ...p, carbs: e.target.value }))} placeholder="Carbs (g)" className="w-full px-3 py-3 bg-surface-700/50 border border-surface-600/50 rounded-xl text-white placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all text-sm" />
                <input type="number" value={form.fats} onChange={e => setForm(p => ({ ...p, fats: e.target.value }))} placeholder="Fats (g)" className="w-full px-3 py-3 bg-surface-700/50 border border-surface-600/50 rounded-xl text-white placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all text-sm" />
              </div>
              <div className="flex gap-2">
                {MEAL_TYPES.map(type => (
                  <button key={type} type="button" onClick={() => setForm(p => ({ ...p, meal_type: type }))} className={cn('px-3 py-2 rounded-lg text-xs font-medium capitalize transition-all flex-1', form.meal_type === type ? 'bg-primary-600/20 border border-primary-500 text-primary-300' : 'bg-surface-700/30 border border-transparent text-surface-400 hover:border-surface-600')}>
                    {type}
                  </button>
                ))}
              </div>
              <button type="submit" disabled={loading} className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-medium transition-all disabled:opacity-50 shadow-lg shadow-primary-600/25">
                {loading ? 'Adding...' : 'Add Entry'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Food Log */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-white">Today's Log</h2>
        {foodLogs.length === 0 ? (
          <div className="bg-surface-800/50 backdrop-blur-sm rounded-2xl p-8 border border-surface-700/50 text-center">
            <Utensils className="w-12 h-12 text-surface-600 mx-auto mb-3" />
            <p className="text-surface-400">No food logged today</p>
            <p className="text-surface-500 text-sm">Tap "Add Food" to start tracking</p>
          </div>
        ) : (
          foodLogs.map(log => (
            <div key={log.id} className="bg-surface-800/50 backdrop-blur-sm rounded-2xl p-4 border border-surface-700/50 flex items-center gap-4 group hover:border-surface-600/50 transition-all">
              <div className="w-10 h-10 rounded-xl bg-primary-600/10 flex items-center justify-center flex-shrink-0">
                <Utensils className="w-5 h-5 text-primary-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium truncate">{log.food_name}</p>
                <div className="flex items-center gap-3 text-xs text-surface-400 mt-1">
                  <span className="flex items-center gap-1"><Flame className="w-3 h-3 text-orange-400" />{Math.round(log.calories)} kcal</span>
                  <span>P: {Math.round(log.protein)}g</span>
                  <span>C: {Math.round(log.carbs)}g</span>
                  <span>F: {Math.round(log.fats)}g</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{log.meal_type}</span>
                </div>
              </div>
              <button onClick={() => deleteFood(log.id)} className="opacity-0 group-hover:opacity-100 p-2 hover:bg-error-500/10 rounded-lg transition-all">
                <Trash2 className="w-4 h-4 text-error-500" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
