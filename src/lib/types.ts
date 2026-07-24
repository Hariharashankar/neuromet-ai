export interface Profile {
  id: string
  age: number | null
  gender: string
  weight: number | null
  height: number | null
  activity_level: string
  health_goals: string[]
  created_at: string
}

export interface FoodLog {
  id: string
  user_id: string
  food_name: string
  calories: number
  protein: number
  carbs: number
  fats: number
  micronutrients: Record<string, number> | null
  image_url: string | null
  logged_at: string
  meal_type: string
}

export interface Prediction {
  id: string
  user_id: string
  glucose_trend: number
  energy_level: number
  cognitive_score: number
  fatigue_probability: number
  confidence_score: number
  predicted_at: string
}

export interface Insight {
  id: string
  user_id: string
  insight_type: string
  message: string
  severity: string
  created_at: string
}

export interface AppNotification {
  id: string
  user_id: string
  title: string
  message: string
  type: string
  read: boolean
  created_at: string
}
