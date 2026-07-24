import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

function predictGlucose(carbs: number, sugar: number, protein: number, prevGlucose: number): number {
  const carbImpact = carbs * 1.8;
  const sugarImpact = sugar * 2.2;
  const proteinStabilize = protein * 0.3;
  return Math.max(70, Math.min(180, prevGlucose + carbImpact + sugarImpact - proteinStabilize - 5));
}

function predictEnergy(calories: number, carbs: number, protein: number, fats: number): number {
  const calBaseline = Math.min(calories / 20, 40);
  const carbEnergy = Math.min(carbs / 3, 25);
  const proteinSustain = Math.min(protein / 2, 20);
  const fatSustain = Math.min(fats / 2, 15);
  return Math.max(10, Math.min(100, calBaseline + carbEnergy + proteinSustain + fatSustain));
}

function predictCognition(protein: number, fats: number, sugar: number, energy: number): number {
  const proteinBoost = protein * 0.8;
  const fatBoost = fats * 0.5;
  const sugarCrash = sugar * 0.6;
  const energyFactor = energy * 0.3;
  return Math.max(20, Math.min(100, 40 + proteinBoost + fatBoost + energyFactor - sugarCrash));
}

function predictFatigue(energy: number, cognition: number, carbs: number, sugar: number): number {
  const lowEnergy = (100 - energy) / 100;
  const lowCognition = (100 - cognition) / 100;
  const carbCrash = Math.min(carbs / 100, 0.3);
  const sugarCrash = Math.min(sugar / 50, 0.25);
  return Math.max(0, Math.min(1, lowEnergy * 0.4 + lowCognition * 0.2 + carbCrash + sugarCrash));
}

function generateInsights(glucose: number, energy: number, cognition: number, fatigue: number, totals: { calories: number; protein: number; carbs: number; fats: number; sugar: number }): Array<{ type: string; message: string; severity: string }> {
  const insights: Array<{ type: string; message: string; severity: string }> = [];

  if (glucose > 140) {
    insights.push({ type: "metabolic", message: "High blood glucose predicted. Consider reducing refined carbohydrates and sugar intake to avoid a glucose spike.", severity: "warning" });
  }
  if (glucose < 80) {
    insights.push({ type: "metabolic", message: "Low blood glucose predicted. Consider adding complex carbohydrates for stable energy.", severity: "critical" });
  }
  if (energy < 40) {
    insights.push({ type: "cognitive", message: "Low energy predicted. Increase protein and healthy fats for sustained energy throughout the day.", severity: "warning" });
  }
  if (cognition < 50) {
    insights.push({ type: "cognitive", message: "Cognitive performance may decline. Increase omega-3 rich foods (salmon, walnuts) and reduce sugar intake.", severity: "warning" });
  }
  if (fatigue > 0.5) {
    insights.push({ type: "diet", message: "High fatigue probability. Avoid heavy carbohydrate meals and opt for smaller, protein-rich meals.", severity: "critical" });
  }
  if (totals.sugar > 30) {
    insights.push({ type: "diet", message: `Sugar intake is high (${totals.sugar.toFixed(0)}g). Reducing sugar will improve focus stability and prevent energy crashes.`, severity: "warning" });
  }
  if (totals.protein < 30) {
    insights.push({ type: "diet", message: "Protein intake is low. Increasing protein helps maintain focus, energy, and metabolic stability.", severity: "info" });
  }
  if (cognition > 75 && energy > 70) {
    insights.push({ type: "cognitive", message: "Great cognitive and energy balance! Maintain your current nutrient intake for optimal performance.", severity: "info" });
  }
  if (insights.length === 0) {
    insights.push({ type: "diet", message: "Your nutrient balance looks reasonable. Continue logging meals for more personalized insights.", severity: "info" });
  }

  return insights;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { user_id } = await req.json();
    if (!user_id) {
      return new Response(JSON.stringify({ error: "user_id required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Fetch today's food logs
    const today = new Date().toISOString().split("T")[0];
    const logsRes = await fetch(
      `${supabaseUrl}/rest/v1/food_logs?user_id=eq.${user_id}&logged_at=gte.${today}T00:00:00&order=logged_at.asc`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
    );
    const logs = await logsRes.json();

    // Fetch profile
    const profileRes = await fetch(
      `${supabaseUrl}/rest/v1/profiles?id=eq.${user_id}`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
    );
    const profiles = await profileRes.json();
    const profile = profiles?.[0];

    const activityMultiplier = profile
      ? { "Sedentary": 0.8, "Lightly Active": 0.9, "Moderately Active": 1.0, "Very Active": 1.15, "Extremely Active": 1.3 }[profile.activity_level] ?? 1.0
      : 1.0;

    const totals = (logs || []).reduce(
      (acc: { calories: number; protein: number; carbs: number; fats: number; sugar: number }, log: { calories: number; protein: number; carbs: number; fats: number }) => ({
        calories: acc.calories + (log.calories || 0),
        protein: acc.protein + (log.protein || 0),
        carbs: acc.carbs + (log.carbs || 0),
        fats: acc.fats + (log.fats || 0),
        sugar: acc.sugar + (log.carbs || 0) * 0.25,
      }),
      { calories: 0, protein: 0, carbs: 0, fats: 0, sugar: 0 }
    );

    const glucose = predictGlucose(totals.carbs, totals.sugar, totals.protein, 90) * activityMultiplier;
    const energy = predictEnergy(totals.calories, totals.carbs, totals.protein, totals.fats) * activityMultiplier;
    const cognition = predictCognition(totals.protein, totals.fats, totals.sugar, energy);
    const fatigue = predictFatigue(energy, cognition, totals.carbs, totals.sugar);
    const confidence = Math.min(0.95, 0.6 + (logs?.length || 0) * 0.05 + (profile ? 0.1 : 0));

    // Store prediction
    await fetch(`${supabaseUrl}/rest/v1/predictions`, {
      method: "POST",
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({
        user_id,
        glucose_trend: Math.round(glucose * 10) / 10,
        energy_level: Math.round(energy * 10) / 10,
        cognitive_score: Math.round(cognition * 10) / 10,
        fatigue_probability: Math.round(fatigue * 100) / 100,
        confidence_score: Math.round(confidence * 100) / 100,
      }),
    });

    // Generate and store insights
    const insights = generateInsights(glucose, energy, cognition, fatigue, totals);
    for (const insight of insights) {
      await fetch(`${supabaseUrl}/rest/v1/insights`, {
        method: "POST",
        headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ user_id, insight_type: insight.type, message: insight.message, severity: insight.severity }),
      });
    }

    // Create notifications for critical alerts
    if (fatigue > 0.5) {
      await fetch(`${supabaseUrl}/rest/v1/notifications`, {
        method: "POST",
        headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ user_id, title: "Fatigue Alert", message: "High fatigue probability detected. Consider a protein-rich snack.", type: "alert" }),
      });
    }
    if (glucose > 140) {
      await fetch(`${supabaseUrl}/rest/v1/notifications`, {
        method: "POST",
        headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ user_id, title: "Glucose Spike Warning", message: "Predicted glucose spike. Reduce sugar and refined carbs.", type: "alert" }),
      });
    }

    return new Response(
      JSON.stringify({
        prediction: { glucose_trend: glucose, energy_level: energy, cognitive_score: cognition, fatigue_probability: fatigue, confidence_score: confidence },
        insights,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
