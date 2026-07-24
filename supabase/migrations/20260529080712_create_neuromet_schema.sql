-- Create profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  age INT,
  gender TEXT,
  weight NUMERIC,
  height NUMERIC,
  activity_level TEXT,
  health_goals TEXT[],
  created_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT fk_profiles_auth FOREIGN KEY (id) REFERENCES auth.users (id) ON DELETE CASCADE
);

-- Create food_logs table
CREATE TABLE food_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  food_name TEXT,
  calories NUMERIC,
  protein NUMERIC,
  carbs NUMERIC,
  fats NUMERIC,
  micronutrients JSONB,
  image_url TEXT,
  logged_at TIMESTAMPTZ DEFAULT now(),
  meal_type TEXT,
  CONSTRAINT fk_food_logs_users FOREIGN KEY (user_id) REFERENCES auth.users (id) ON DELETE CASCADE
);

-- Create predictions table
CREATE TABLE predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  glucose_trend NUMERIC,
  energy_level NUMERIC,
  cognitive_score NUMERIC,
  fatigue_probability NUMERIC,
  confidence_score NUMERIC,
  predicted_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT fk_predictions_users FOREIGN KEY (user_id) REFERENCES auth.users (id) ON DELETE CASCADE
);

-- Create insights table
CREATE TABLE insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  insight_type TEXT,
  message TEXT,
  severity TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT fk_insights_users FOREIGN KEY (user_id) REFERENCES auth.users (id) ON DELETE CASCADE
);

-- Create notifications table
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  title TEXT,
  message TEXT,
  type TEXT,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT fk_notifications_users FOREIGN KEY (user_id) REFERENCES auth.users (id) ON DELETE CASCADE
);

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Profiles RLS Policies
CREATE POLICY profiles_select ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY profiles_insert ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY profiles_update ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY profiles_delete ON profiles FOR DELETE
  USING (auth.uid() = id);

-- Food Logs RLS Policies
CREATE POLICY food_logs_select ON food_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY food_logs_insert ON food_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY food_logs_update ON food_logs FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY food_logs_delete ON food_logs FOR DELETE
  USING (auth.uid() = user_id);

-- Predictions RLS Policies
CREATE POLICY predictions_select ON predictions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY predictions_insert ON predictions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY predictions_update ON predictions FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY predictions_delete ON predictions FOR DELETE
  USING (auth.uid() = user_id);

-- Insights RLS Policies
CREATE POLICY insights_select ON insights FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY insights_insert ON insights FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY insights_update ON insights FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY insights_delete ON insights FOR DELETE
  USING (auth.uid() = user_id);

-- Notifications RLS Policies
CREATE POLICY notifications_select ON notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY notifications_insert ON notifications FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY notifications_update ON notifications FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY notifications_delete ON notifications FOR DELETE
  USING (auth.uid() = user_id);