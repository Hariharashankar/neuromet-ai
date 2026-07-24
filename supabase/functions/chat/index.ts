import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const RESPONSES: Array<{ keywords: string[]; response: string }> = [
  {
    keywords: ["focus", "concentrat", "attention", "alert"],
    response: "For better focus, prioritize protein-rich foods and complex carbohydrates. Consider eggs, salmon, nuts, and leafy greens. Omega-3 fatty acids from fish are particularly beneficial. Avoid simple sugars that cause energy spikes and crashes. Try eating smaller, more frequent meals to maintain stable blood sugar.",
  },
  {
    keywords: ["fatigue", "tired", "energy crash", "sluggish", "afternoon"],
    response: "To reduce fatigue: 1) Eat balanced meals with protein and complex carbs, 2) Avoid heavy carbohydrate-only meals, 3) Stay hydrated (dehydration causes fatigue), 4) Try small protein-rich snacks like almonds or Greek yogurt between meals. B-vitamins from whole grains also help maintain energy levels.",
  },
  {
    keywords: ["energy", "stamina", "endurance", "sustained"],
    response: "For stable energy: Eat regular meals combining protein, healthy fats, and complex carbohydrates. Avoid sugary snacks. Try oatmeal with nuts for breakfast, grilled chicken with brown rice for lunch, and salmon with vegetables for dinner. Green tea provides gentle caffeine without the crash.",
  },
  {
    keywords: ["breakfast", "morning", "start day"],
    response: "A brain-boosting breakfast: Oatmeal topped with walnuts and blueberries, or eggs with avocado on whole grain toast. Both provide sustained energy and essential nutrients like choline and omega-3s. Add a handful of spinach for extra iron and vitamins.",
  },
  {
    keywords: ["sugar", "craving", "sweet", "dessert"],
    response: "To manage sugar cravings: Replace refined sugars with fruits (berries are best). Choose dark chocolate (70%+) over milk chocolate. Ensure you're eating enough protein and healthy fats, as sugar cravings often signal blood sugar instability. Try cinnamon in your coffee or oatmeal - it helps regulate blood sugar.",
  },
  {
    keywords: ["protein", "muscle", "recovery"],
    response: "For protein intake: Aim for 1.2-2.0g per kg body weight depending on activity level. Best sources include eggs, chicken breast, salmon, Greek yogurt, and legumes. Spread protein across all meals (30-40g per meal) for optimal absorption. Plant-based? Combine rice and beans for complete amino acids.",
  },
  {
    keywords: ["sleep", "insomnia", "rest", "night"],
    response: "For better sleep through nutrition: Avoid caffeine after 2pm. Eat tryptophan-rich foods (turkey, eggs, cheese) at dinner. Tart cherry juice contains natural melatonin. Magnesium-rich foods like almonds and spinach promote relaxation. Avoid large meals 2-3 hours before bedtime.",
  },
  {
    keywords: ["weight", "lose", "diet", "calorie"],
    response: "For healthy weight management: Focus on nutrient density over calorie restriction. Prioritize protein (it's most satiating), eat plenty of vegetables, and choose complex carbs. A moderate deficit of 300-500 calories works best long-term. Avoid extreme diets - they slow metabolism and impair cognitive function.",
  },
  {
    keywords: ["brain", "memory", "cognitive", "think"],
    response: "Top brain foods: Fatty fish (omega-3 DHA), blueberries (antioxidants), walnuts (vitamin E), broccoli (vitamin K), dark chocolate (flavonoids), and eggs (choline). These nutrients support neuroplasticity, memory formation, and cognitive processing speed.",
  },
  {
    keywords: ["glucose", "blood sugar", "diabetes", "insulin"],
    response: "To maintain stable blood glucose: Pair carbs with protein or fat (e.g., apple with almond butter). Choose low glycemic index foods. Eat fiber-rich meals (25-35g daily). Cinnamon and apple cider vinegar may help glucose regulation. Monitor how different foods affect YOUR glucose - individual responses vary significantly.",
  },
];

function getResponse(message: string): string {
  const lower = message.toLowerCase();
  for (const item of RESPONSES) {
    if (item.keywords.some(k => lower.includes(k))) {
      return item.response;
    }
  }
  return "I can help with diet and nutrition advice for better cognitive and metabolic health. Try asking about: foods for focus, managing fatigue, stable energy, brain-boosting meals, blood sugar control, or protein recommendations. I'll provide evidence-based suggestions tailored to your goals.";
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { message, user_id } = await req.json();
    if (!message) {
      return new Response(JSON.stringify({ error: "message required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const response = getResponse(message);

    // Optionally enhance with user profile data
    if (user_id) {
      try {
        const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
        const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
        const profileRes = await fetch(
          `${supabaseUrl}/rest/v1/profiles?id=eq.${user_id}`,
          { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
        );
        const profiles = await profileRes.json();
        if (profiles?.[0]?.health_goals?.length > 0) {
          const goals = profiles[0].health_goals.join(", ");
          return new Response(
            JSON.stringify({ response: `${response}\n\nBased on your goals (${goals}), this recommendation is especially relevant for your health journey.` }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      } catch {
        // Profile lookup failed, return base response
      }
    }

    return new Response(
      JSON.stringify({ response }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
