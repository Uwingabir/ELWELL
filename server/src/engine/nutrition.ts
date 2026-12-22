import type {
  CustomPlanOptions,
  DayPlan,
  FoodItem,
  MealEntry,
  MealFoodPortion,
  MealPlan,
  NutrientTotals,
  SafetyFlag,
  UserProfile
} from '../types.js';
import { FOOD_DB_VERSION } from '../data/foods.js';

export const ENGINE_VERSION = 'Elwell-Calc-v2.4';
export const PROTOCOL_VERSION = 'Elwell-Clinical-v1.9';

const ACTIVITY_FACTORS: Record<string, number> = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
  extremely_active: 1.9
};

const COST_RANK: Record<string, number> = {
  very_limited: 1,
  low: 2,
  moderate: 3,
  flexible: 4
};

export function calcAge(dobStr?: string): number {
  if (!dobStr) return 30;
  const dob = new Date(dobStr);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return Math.max(18, Math.min(100, age || 30));
}

export function calcBMI(weightKg: number, heightCm: number) {
  if (!weightKg || !heightCm) return { value: 0, categoryKey: 'bmiNormal', badge: 'emerald' };
  const h = heightCm / 100;
  const value = +(weightKg / (h * h)).toFixed(1);
  let categoryKey = 'bmiNormal';
  let badge = 'emerald';
  if (value < 18.5) { categoryKey = 'bmiUnderweight'; badge = 'gold'; }
  else if (value >= 25 && value < 30) { categoryKey = 'bmiOverweight'; badge = 'gold'; }
  else if (value >= 30) { categoryKey = 'bmiObese'; badge = 'coral'; }
  return { value, categoryKey, badge };
}

export function calcWHtR(waistCm?: number | null, heightCm?: number) {
  if (!waistCm || !heightCm) return null;
  const ratio = +(waistCm / heightCm).toFixed(2);
  let noteEn = 'Healthy waist-to-height ratio (< 0.50)';
  let noteRw = "Igipimo cyiza cy'umubyibuho wo mu nda (< 0.50)";
  if (ratio >= 0.6) {
    noteEn = 'Elevated central adiposity risk (>= 0.60) — discuss with clinician';
    noteRw = "Ibyago biri hejuru by'ibinure byo mu nda (>= 0.60) — ganira na muganga";
  } else if (ratio >= 0.5) {
    noteEn = 'Moderate central adiposity screening (0.50–0.59)';
    noteRw = "Ibinure byo mu nda biri mu rugero rw'ubwitonde (0.50–0.59)";
  }
  return { ratio, noteEn, noteRw };
}

export function evaluateClinicalSafety(profile: UserProfile) {
  const flags: SafetyFlag[] = [];
  const conditions = profile.conditions || [];
  const meds = profile.medications || [];
  const bmi = calcBMI(profile.weightKg, profile.heightCm).value;
  const maternal = profile.maternal || { status: 'not_pregnant' };
  const goals = profile.goals || { primary: 'maintain_weight' };
  let blockAutomatedPlan = false;

  if (conditions.includes('ckd') && (!profile.ckdStage || !profile.egfr)) {
    blockAutomatedPlan = true;
    flags.push({
      severity: 'high',
      code: 'CKD_MISSING_CLINICAL_DATA',
      titleEn: 'Kidney Disease Clinical Oversight Required',
      titleRw: "Harasabwa Isuzuma ry'Inzobere kubera Indwara y'Impyiko",
      msgEn: 'Chronic kidney disease requires confirmed CKD stage, eGFR, potassium/phosphorus labs, and dietitian approval before automated meal planning.',
      msgRw: "Indwara y'impyiko isaba ibipimo bya muganga (eGFR, potasiyumu, fosifore) n'uburenganzira bw'inzobere mbere yo gukora gahunda y'imirire."
    });
  }

  if (maternal.status === 'pregnant') {
    if (maternal.gdm || maternal.preeclampsia || maternal.multiplePregnancy) {
      flags.push({
        severity: 'high',
        code: 'HIGH_RISK_PREGNANCY',
        titleEn: 'High-Risk Pregnancy Referral',
        titleRw: 'Umubyeyi Utwite ukeneye Gukurikiranwa byihariye',
        msgEn: 'Gestational diabetes, pre-eclampsia history, or multiple pregnancy requires direct obstetrician and registered dietitian supervision.',
        msgRw: "Diyabete yo mu gihe cyo gutwita, umuvuduko w'amaraso cyangwa impanga bisaba gukurikiranwa na muganga n'inzobere mu mirire."
      });
    }
    if (goals.primary === 'lose_weight' || goals.primary === 'reduce_abdominal_fat') {
      flags.push({
        severity: 'warning',
        code: 'PREGNANCY_GOAL_OVERRIDE',
        titleEn: 'Weight-Loss Goal Overridden for Pregnancy Safety',
        titleRw: "Intego yo Kugabanya Ibiro Yahagaritswe ku Mutekano w'Umubyeyi Utwite",
        msgEn: 'Ordinary weight-loss targets are never applied during pregnancy. Elwell switched automatically to the Maternal Nutrition Pathway.',
        msgRw: "Gahunda yo kugabanya ibiro ntikoreshwa ku mugore utwite. Urubuga rwahise rukoresha gahunda y'imirire y'ababyeyi batwite."
      });
    }
  }

  if (bmi > 0 && bmi < 16.5) {
    blockAutomatedPlan = true;
    flags.push({
      severity: 'high',
      code: 'SEVERE_UNDERWEIGHT',
      titleEn: 'Suspected Severe Malnutrition (BMI < 16.5)',
      titleRw: 'Ibiro Bike Bikabije (BMI < 16.5)',
      msgEn: 'Please seek prompt clinical evaluation from a healthcare professional before starting automated meal planning.',
      msgRw: 'Turagusaba kwisuzumisha kwa muganga mbere yo gukurikiza gahunda ya AI.'
    });
  }

  const latestFU = profile.followUps?.[profile.followUps.length - 1];
  if (latestFU) {
    if ((latestFU.bpSys ?? 0) >= 180 || (latestFU.bpDia ?? 0) >= 120) {
      blockAutomatedPlan = true;
      flags.push({
        severity: 'high',
        code: 'HYPERTENSIVE_CRISIS',
        titleEn: 'Severe Blood Pressure Reading Detected',
        titleRw: "Umuvuduko w'Amaraso uri Hejuru Cyane",
        msgEn: 'A blood pressure reading >= 180/120 mmHg requires urgent medical attention. Contact a clinic or hospital immediately.',
        msgRw: "Umuvuduko w'amaraso >= 180/120 usaba ubutabazi bwihuse kwa muganga."
      });
    }
    if (latestFU.glucose && (latestFU.glucose < 70 || latestFU.glucose > 250)) {
      flags.push({
        severity: 'high',
        code: 'ABNORMAL_BLOOD_GLUCOSE',
        titleEn: 'Out-of-Range Blood Glucose Logged',
        titleRw: 'Isukari mu Maraso Itari mu Rugero',
        msgEn: 'Blood glucose below 70 mg/dL or above 250 mg/dL requires prompt clinical review.',
        msgRw: 'Isukari iri munsi ya 70 mg/dL cyangwa hejuru ya 250 mg/dL isaba kugisha inama muganga vuba.'
      });
    }
  }

  if (conditions.includes('heart_failure') || conditions.includes('ckd')) {
    flags.push({
      severity: 'warning',
      code: 'FLUID_RESTRICTION_CAUTION',
      titleEn: 'Medical Hydration Supervision',
      titleRw: "Ubwitonde ku Ngano y'Amazi Unywa",
      msgEn: 'Always follow your doctor\'s prescribed daily fluid limit rather than generic hydration targets.',
      msgRw: "Kurikiza gusa ingano y'amazi muganga yakwandikiye."
    });
  }

  const medNotes: { en: string; rw: string }[] = [];
  for (const m of meds) {
    const name = (m.name || '').toLowerCase();
    if (name.includes('insulin')) {
      medNotes.push({
        en: 'Insulin detected: Maintain consistent carbohydrate timing across meals to help reduce hypoglycaemia risk. Never adjust insulin without your doctor.',
        rw: 'Insuline yagaragaye: Rya ku masaha adahinduka. Ntuzigere uhindura ingano ya insuline utabwiwe na muganga.'
      });
    } else if (name.includes('metformin')) {
      medNotes.push({
        en: 'Metformin detected: Taking metformin with meals may ease stomach discomfort; monitor Vitamin B12 periodically with your clinician.',
        rw: "Metformin yagaragaye: Kuyifata hamwe n'ibiryo bifasha kugabanya ububabare mu gifu; suzumisha Vitamini B12 igihe muganga abitegetse."
      });
    } else if (name.includes('warfarin') || name.includes('anticoagulant')) {
      medNotes.push({
        en: 'Anticoagulant detected: Keep daily leafy greens (Dodo, Spinach — Vitamin K) consistent. Never stop prescribed medication.',
        rw: "Imiti ivura amaraso avura: Gira ingano idahindagurika y'imboga rwatsi buri munsi. Ntuhagarike imiti."
      });
    } else if (/(amlodipine|lisinopril|losartan|antihypertensive)/.test(name)) {
      medNotes.push({
        en: 'Blood pressure medication detected: Limit excess sodium (<2000 mg/day). Discuss high-potassium foods with your doctor if on ACEi/ARB.',
        rw: "Imiti y'umuvuduko w'amaraso: Gabanya umunyu (<2000 mg/munsi) kandi ugishe inama muganga ku biribwa bifite potasiyumu nyinshi."
      });
    }
  }

  if (goals.primary === 'lose_weight' && goals.targetWeightKg && profile.weightKg) {
    const weeks = Math.max(1, Number(goals.timeframeWeeks || 12));
    const weeklyRate = (profile.weightKg - goals.targetWeightKg) / weeks;
    if (weeklyRate > 1.0) {
      flags.push({
        severity: 'warning',
        code: 'UNSAFE_WEIGHT_LOSS_RATE',
        titleEn: 'Requested Weight-Loss Pace Adjusted for Safety',
        titleRw: 'Umuvuduko wo Kugabanya Ibiro Wahinduwe ku Mutekano',
        msgEn: `Losing ${weeklyRate.toFixed(1)} kg/week exceeds safe bounds (0.5–0.8 kg/week). Deficit was safely capped.`,
        msgRw: `Kugabanya ${weeklyRate.toFixed(1)} kg/cyumweru birenze urugero rwizewe (0.5–0.8 kg/cyumweru).`
      });
    }
  }

  return {
    flags,
    medNotes,
    blockAutomatedPlan,
    needsProfessionalReview: flags.some(f => f.severity === 'high') || conditions.length >= 2
  };
}

export function calculateRequirements(profile: UserProfile) {
  const age = calcAge(profile.dob);
  const weight = Number(profile.weightKg) || 70;
  const height = Number(profile.heightCm) || 168;
  const sex = profile.sex || 'female';
  const activity = profile.activityLevel || 'lightly_active';
  const conditions = profile.conditions || [];
  const maternal = profile.maternal || { status: 'not_pregnant' };
  const goal = profile.goals?.primary || 'maintain_weight';

  const bmr = Math.round(
    sex === 'male'
      ? (10 * weight) + (6.25 * height) - (5 * age) + 5
      : (10 * weight) + (6.25 * height) - (5 * age) - 161
  );
  const tdee = Math.round(bmr * (ACTIVITY_FACTORS[activity] || 1.375));

  const pathways: string[] = [];
  const hasDiabetes = conditions.some(c => ['type1_diabetes', 'type2_diabetes', 'prediabetes', 'gestational_diabetes'].includes(c)) || !!maternal.gdm;
  const hasHTN = conditions.includes('hypertension');
  const hasCVD = conditions.some(c => ['high_ldl', 'high_triglycerides', 'coronary_artery_disease', 'heart_failure', 'previous_stroke'].includes(c));
  const hasCKD = conditions.includes('ckd');
  const bmi = calcBMI(weight, height);
  const isPregnant = maternal.status === 'pregnant';
  const isBreastfeeding = maternal.status === 'breastfeeding';
  const isOlderAdult = age >= 65;

  if (hasDiabetes) pathways.push('Diabetes Pathway');
  if (hasHTN) pathways.push('Hypertension (DASH) Pathway');
  if (hasCVD) pathways.push('Cardiovascular Pathway');
  if (isPregnant || isBreastfeeding) pathways.push('Maternal Nutrition Pathway');
  if (hasCKD) pathways.push('Kidney Disease Pathway (Clinician Oversight)');
  if (bmi.value >= 30 && !isPregnant) pathways.push('Obesity & Sustainable Weight Pathway');
  if (isOlderAdult) pathways.push('Healthy Ageing Pathway');
  if (pathways.length === 0) pathways.push('General Healthy Eating Pathway');

  let targetKcal = tdee;
  let energyNoteEn = 'Maintenance energy based on Mifflin-St Jeor TDEE.';
  let energyNoteRw = 'Imbaraga zikwiye zo kugumana ibiro hakurikijwe Mifflin-St Jeor.';

  if (isPregnant) {
    const week = Number(maternal.gestationalWeek || 20);
    const extra = week >= 28 ? 450 : (week >= 14 ? 340 : 0);
    targetKcal = tdee + extra;
    energyNoteEn = `Pregnancy pathway (Week ${week}): +${extra} kcal/day above baseline. Weight loss disabled for maternal-fetal safety.`;
    energyNoteRw = `Gahunda y'umubyeyi utwite (Icyumweru ${week}): +${extra} kcal/munsi. Kugabanya ibiro ntibyemewe.`;
  } else if (isBreastfeeding) {
    targetKcal = tdee + 450;
    energyNoteEn = 'Breastfeeding pathway: +450 kcal/day to support healthy lactation.';
    energyNoteRw = "Gahunda y'umubyeyi wonsa: +450 kcal/munsi.";
  } else if (goal === 'lose_weight' || goal === 'reduce_abdominal_fat') {
    const deficit = bmi.value >= 30 ? 500 : 400;
    const floor = sex === 'male' ? 1500 : 1250;
    targetKcal = Math.max(floor, tdee - deficit);
    energyNoteEn = `Safe sustainable energy deficit (-${tdee - targetKcal} kcal/day) preserving lean muscle & micronutrients.`;
    energyNoteRw = `Kugabanya kalori mu buryo bwizewe (-${tdee - targetKcal} kcal/munsi) hagamijwe kugabanya ibiro neza.`;
  } else if (goal === 'gain_weight' || goal === 'muscle_development') {
    targetKcal = tdee + 350;
    energyNoteEn = 'Healthy surplus (+350 kcal/day) paired with adequate protein for lean weight gain.';
    energyNoteRw = "Kongera kalori (+350 kcal/munsi) hamwe na poroteyine zihagije zo kongera ibiro n'imikaya.";
  }

  let carbPct = 0.50;
  let proteinPct = 0.20;
  let fatPct = 0.30;
  if (hasDiabetes) { carbPct = 0.43; proteinPct = 0.24; fatPct = 0.33; }
  else if (goal === 'lose_weight' || goal === 'reduce_abdominal_fat') { carbPct = 0.44; proteinPct = 0.26; fatPct = 0.30; }
  else if (hasCVD) { carbPct = 0.50; proteinPct = 0.22; fatPct = 0.28; }
  else if (isPregnant || isBreastfeeding) { carbPct = 0.48; proteinPct = 0.22; fatPct = 0.30; }
  else if (isOlderAdult) { carbPct = 0.46; proteinPct = 0.24; fatPct = 0.30; }
  else if (goal === 'muscle_development') { carbPct = 0.46; proteinPct = 0.27; fatPct = 0.27; }

  const carbsG = Math.round((targetKcal * carbPct) / 4);
  const proteinG = Math.round((targetKcal * proteinPct) / 4);
  const fatG = Math.round((targetKcal * fatPct) / 9);
  const fibreG = hasDiabetes ? 34 : (sex === 'male' ? 32 : 28);
  const sodiumLimitMg = (hasHTN || hasCVD || hasCKD) ? 1500 : 2000;
  const ironTargetMg = isPregnant ? 27 : (sex === 'female' && age < 51 ? 18 : 10);
  const calciumTargetMg = (isPregnant || isBreastfeeding || isOlderAdult) ? 1200 : 1000;
  const waterMl = (conditions.includes('heart_failure') || hasCKD)
    ? 1500
    : Math.round(Math.min(3500, Math.max(1800, weight * 32 + (isBreastfeeding ? 600 : 0))));

  return {
    engineVersion: ENGINE_VERSION,
    protocolVersion: PROTOCOL_VERSION,
    age,
    bmi,
    whtr: calcWHtR(profile.waistCm, height),
    bmr,
    tdee,
    targetKcal,
    energyNoteEn,
    energyNoteRw,
    macros: {
      carbsG, carbPct: Math.round(carbPct * 100),
      proteinG, proteinPct: Math.round(proteinPct * 100),
      fatG, fatPct: Math.round(fatPct * 100),
      fibreG
    },
    micros: {
      sodiumLimitMg,
      potassiumTargetMg: hasCKD ? 'Clinician-directed' : 3500,
      ironTargetMg,
      calciumTargetMg,
      folateTargetMcg: isPregnant ? 600 : 400
    },
    waterMl,
    waterCups: Math.round(waterMl / 250),
    pathways,
    safety: evaluateClinicalSafety(profile)
  };
}

export function isFoodAllowed(food: FoodItem, profile: UserProfile, opts: CustomPlanOptions = {}): boolean {
  const allergies = profile.allergies || [];
  const dislikes = (profile.dislikes || []).map(s => s.toLowerCase());
  const conditions = profile.conditions || [];
  const dietPattern = opts.vegetarianOnly ? 'vegetarian' : (profile.dietPattern || 'omnivore');
  const budgetTier = opts.moreAffordable ? 'very_limited' : (profile.budgetTier || 'moderate');
  const maxCostRank = COST_RANK[budgetTier] || 3;

  if (food.allergens.some(a => allergies.includes(a))) return false;
  if (opts.excludeText?.trim()) {
    const q = opts.excludeText.trim().toLowerCase();
    if (food.nameEn.toLowerCase().includes(q) || food.nameRw.toLowerCase().includes(q) || food.id.includes(q)) return false;
  }
  if (dislikes.some(d => d && (food.nameEn.toLowerCase().includes(d) || food.nameRw.toLowerCase().includes(d)))) return false;
  if (dietPattern === 'vegan' && !food.tags.includes('vegan')) return false;
  if (dietPattern === 'vegetarian' && !food.tags.includes('vegetarian')) return false;
  if ((COST_RANK[food.costTier] || 2) > maxCostRank) return false;
  if (food.tags.includes('occasional_only')) return false;
  if (conditions.includes('coeliac') && !food.tags.includes('gluten_free')) return false;
  if (conditions.some(c => ['hypertension', 'heart_failure', 'coronary_artery_disease'].includes(c)) && !food.dashFriendly) return false;
  return true;
}

export function formatHousehold(food: FoodItem, grams: number) {
  const ratio = grams / (food.servingGrams || 100);
  const mult = ratio < 0.7 ? '½×' : (ratio > 1.8 ? '2×' : (ratio > 1.35 ? '1.5×' : ''));
  return {
    en: mult ? `${mult} (${food.householdEn})` : food.householdEn,
    rw: mult ? `${mult} (${food.householdRw})` : food.householdRw
  };
}

export function findSubstitutes(foodId: string, profile: UserProfile, grams: number, foods: FoodItem[]) {
  const orig = foods.find(f => f.id === foodId);
  if (!orig) return [];
  const origKcal = (orig.kcal * grams) / 100;
  return foods
    .filter(f => f.id !== orig.id && f.category === orig.category && isFoodAllowed(f, profile))
    .map(cand => {
      const eqGrams = Math.max(30, Math.round(((origKcal / Math.max(10, cand.kcal)) * 100) / 5) * 5);
      const carbDiff = Math.abs((cand.carbs * eqGrams / 100) - (orig.carbs * grams / 100));
      const protDiff = Math.abs((cand.protein * eqGrams / 100) - (orig.protein * grams / 100));
      const matchScore = 100 - Math.min(80, Math.round(carbDiff * 1.5 + protDiff * 2));
      return {
        food: cand,
        recommendedGrams: eqGrams,
        householdApprox: formatHousehold(cand, eqGrams),
        kcal: Math.round((cand.kcal * eqGrams) / 100),
        carbs: +((cand.carbs * eqGrams) / 100).toFixed(1),
        protein: +((cand.protein * eqGrams) / 100).toFixed(1),
        fibre: +((cand.fibre * eqGrams) / 100).toFixed(1),
        matchScore
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 4);
}

export function computePortion(food: FoodItem, grams: number): MealFoodPortion {
  const f = grams / 100;
  return {
    foodId: food.id,
    nameEn: food.nameEn,
    nameRw: food.nameRw,
    category: food.category,
    grams: Math.round(grams),
    household: formatHousehold(food, grams),
    kcal: Math.round(food.kcal * f),
    carbs: +(food.carbs * f).toFixed(1),
    protein: +(food.protein * f).toFixed(1),
    fat: +(food.fat * f).toFixed(1),
    fibre: +(food.fibre * f).toFixed(1),
    sodium: Math.round(food.sodium * f),
    potassium: Math.round(food.potassium * f),
    iron: +(food.iron * f).toFixed(1),
    calcium: Math.round(food.calcium * f),
    costRwf: Math.round((food.priceRwfPerKg || 1000) * (grams / 1000))
  };
}

export function sumTotals(items: { kcal: number; carbs: number; protein: number; fat: number; fibre: number; sodium: number; potassium: number; iron: number; calcium: number; costRwf: number }[]): NutrientTotals {
  const t = items.reduce((acc, it) => {
    acc.kcal += it.kcal;
    acc.carbs += it.carbs;
    acc.protein += it.protein;
    acc.fat += it.fat;
    acc.fibre += it.fibre;
    acc.sodium += it.sodium;
    acc.potassium += it.potassium;
    acc.iron += it.iron;
    acc.calcium += it.calcium;
    acc.costRwf += it.costRwf;
    return acc;
  }, { kcal: 0, carbs: 0, protein: 0, fat: 0, fibre: 0, sodium: 0, potassium: 0, iron: 0, calcium: 0, costRwf: 0 });
  return {
    ...t,
    carbs: +t.carbs.toFixed(1),
    protein: +t.protein.toFixed(1),
    fat: +t.fat.toFixed(1),
    fibre: +t.fibre.toFixed(1),
    iron: +t.iron.toFixed(1)
  };
}

function buildMeal(
  slotKey: string, titleEn: string, titleRw: string,
  specs: { id: string; grams: number; fixed?: boolean }[],
  prepEn: string, prepRw: string, benefitEn: string, benefitRw: string,
  scale: number, foods: FoodItem[]
): MealEntry {
  const items: MealFoodPortion[] = [];
  for (const s of specs) {
    const food = foods.find(f => f.id === s.id);
    if (!food) continue;
    const g = s.fixed ? s.grams : Math.max(20, Math.round((s.grams * scale) / 5) * 5);
    items.push(computePortion(food, g));
  }
  return {
    id: `${slotKey}_${Math.random().toString(36).slice(2, 7)}`,
    slotKey, titleEn, titleRw, items, totals: sumTotals(items),
    prepEn, prepRw, benefitEn, benefitRw
  };
}

export function generateDayPlan(dayIndex: number, profile: UserProfile, foods: FoodItem[], opts: CustomPlanOptions = {}): DayPlan {
  const req = calculateRequirements(profile);
  const allowed = foods.filter(f => isFoodAllowed(f, profile, opts));
  const hasDiabetes = (profile.conditions || []).some(c => c.includes('diabetes')) || !!profile.maternal?.gdm;
  const hasHTN = (profile.conditions || []).includes('hypertension');

  const pick = (pred: (f: FoodItem) => boolean, fallbackId: string, offset: number): FoodItem => {
    let pool = allowed.filter(pred);
    if (hasDiabetes) {
      const lowGi = pool.filter(f => f.gi === 'low' || f.tags.includes('diabetes_friendly'));
      if (lowGi.length) pool = lowGi;
    }
    if (opts.homeIngredients?.length) {
      const matches = pool.filter(f => opts.homeIngredients!.some(h => f.nameEn.toLowerCase().includes(h) || f.nameRw.toLowerCase().includes(h) || f.id.includes(h)));
      if (matches.length) pool = matches;
    }
    if (!pool.length) {
      const fb = allowed.find(f => f.id === fallbackId) || allowed[0] || foods[0];
      return fb;
    }
    return pool[(dayIndex + offset) % pool.length];
  };

  const scale = Math.max(0.68, Math.min(1.55, req.targetKcal / 2000));
  const mealsPerDay = Number(profile.mealsPerDay || 5);

  const bStaple = pick(f => f.mealSlots.includes('breakfast') && f.category === 'staples', 'sorghum_porridge', 0);
  const bProt = pick(f => ['boiled_eggs', 'ikivuguto_milk', 'plain_yoghurt', 'groundnut_paste'].includes(f.id), 'boiled_eggs', 1);
  const bFruit = pick(f => f.mealSlots.includes('breakfast') && f.category === 'fruits' && f.id !== 'avocado_fresh', 'tree_tomato', 2);
  const breakfast = buildMeal(
    'breakfast',
    `${bStaple.nameEn.split('(')[0].trim()} & ${bProt.nameEn.split('(')[0].trim()}`,
    `${bStaple.nameRw} na ${bProt.nameRw}`,
    [
      { id: bStaple.id, grams: bStaple.servingGrams },
      { id: bProt.id, grams: bProt.servingGrams },
      { id: bFruit.id, grams: Math.round(bFruit.servingGrams * 0.85) },
      { id: 'unsweetened_tea', grams: 250, fixed: true }
    ],
    'Prepare without added sugar. Enjoy tea 45–60 minutes after iron-rich foods.',
    'Tegura utongeyemo isukari. Nywa icyayi hashize iminota 45 nyuma yo kurya.',
    hasDiabetes ? 'Steady morning glycaemic response with fibre & protein.' : 'Balanced morning energy, protein & vitamins.',
    hasDiabetes ? 'Biringaniza isukari yo mu gitondo kubera fibure na poroteyine.' : "Bitanga imbaraga z'igitondo n'intungamubiri zikwiye.",
    scale, foods
  );

  const s1Food = pick(f => f.mealSlots.includes('morning_snack') && f.category === 'fruits', 'orange_fresh', 3);
  const s1Pair = pick(f => ['groundnuts_roasted', 'ikivuguto_milk', 'plain_yoghurt'].includes(f.id), 'orange_fresh', 4);
  const s1Specs = [{ id: s1Food.id, grams: s1Food.servingGrams }];
  if (s1Pair.id !== s1Food.id && req.targetKcal >= 1700) {
    s1Specs.push({ id: s1Pair.id, grams: s1Pair.id === 'groundnuts_roasted' ? 25 : 150 });
  }
  const morningSnack = buildMeal(
    'morning_snack',
    `Fresh ${s1Food.nameEn.split('(')[0].trim()} Snack`,
    `Agafunguro ka ${s1Food.nameRw}`,
    s1Specs,
    'Wash fresh fruit thoroughly with clean water. Avoid adding salt or sugar.',
    "Oza imbuto neza n'amazi meza mbere yo kuzirya.",
    'Provides Vitamin C, antioxidants, and mid-morning satiety.',
    "Bitanga Vitamini C n'imbaraga zikurinda inzara mbere ya saa sita.",
    scale, foods
  );

  const lStaple = pick(f => f.mealSlots.includes('lunch') && f.category === 'staples', 'sweet_potato_boiled', 1);
  const lProt = pick(f => f.mealSlots.includes('lunch') && (f.category === 'legumes' || f.category === 'animal'), 'ibishyimbo_cooked', 2);
  const lVeg = pick(f => f.mealSlots.includes('lunch') && (f.category === 'vegetables' || f.id === 'isombe_traditional'), 'dodo_cooked', 0);
  const lAvocado = allowed.find(f => f.id === 'avocado_fresh');
  const lunchSpecs = [
    { id: lStaple.id, grams: lStaple.servingGrams },
    { id: lProt.id, grams: lProt.servingGrams },
    { id: lVeg.id, grams: lVeg.servingGrams }
  ];
  if (lAvocado) lunchSpecs.push({ id: lAvocado.id, grams: 50 });
  const lunch = buildMeal(
    'lunch',
    `${lStaple.nameEn.split('(')[0].trim()}, ${lProt.nameEn.split('(')[0].trim()} & ${lVeg.nameEn.split('(')[0].trim()}`,
    `${lStaple.nameRw}, ${lProt.nameRw} na ${lVeg.nameRw}`,
    lunchSpecs,
    hasHTN
      ? 'Steam greens with garlic, onions, and ginger; use minimal salt (<1/4 tsp) and skip stock cubes.'
      : 'Cook with 1 tsp vegetable oil, onions, and tomatoes without overcooking greens.',
    hasHTN
      ? 'Teka imboga na tungurusumu, ibitunguru na tangawizi; koresha umunyu muke cyane.'
      : "Teka ukoresheje amavuta make, ibitunguru n'inyanya.",
    'Rwandan Healthy Plate: complex carbs, iron-rich protein, leafy micronutrients & healthy fats.',
    "Isahani iboneye y'u Rwanda: ibitera imbaraga, poroteyine, imboga z'ubutare n'amavuta meza.",
    scale, foods
  );

  const s2Food = pick(f => f.mealSlots.includes('afternoon_snack') && f.id !== s1Food.id, 'papaya_fresh', 5);
  const afternoonSnack = buildMeal(
    'afternoon_snack',
    s2Food.nameEn.split('(')[0].trim(),
    s2Food.nameRw,
    [{ id: s2Food.id, grams: s2Food.servingGrams }],
    'Light afternoon snack to bridge energy cleanly until dinner.',
    'Agafunguro koroshye ka nimugoroba gafasha kudasonza cyane nijoro.',
    'Supports micronutrient diversity and steady energy.',
    'Gafasha kugumana imbaraga za nimugoroba.',
    scale, foods
  );

  const dStaple = pick(f => f.mealSlots.includes('dinner') && f.category === 'staples' && f.id !== lStaple.id, 'cooking_banana_boiled', 3);
  const dProt = pick(f => f.mealSlots.includes('dinner') && (f.category === 'animal' || f.category === 'legumes') && f.id !== lProt.id, 'indagara_stewed', 4);
  const dVeg = pick(f => f.mealSlots.includes('dinner') && f.category === 'vegetables' && f.id !== lVeg.id, 'cabbage_cooked', 2);
  const dinner = buildMeal(
    'dinner',
    `${dProt.nameEn.split('(')[0].trim()} with ${dStaple.nameEn.split('(')[0].trim()} & ${dVeg.nameEn.split('(')[0].trim()}`,
    `${dProt.nameRw}, ${dStaple.nameRw} na ${dVeg.nameRw}`,
    [
      { id: dStaple.id, grams: Math.round(dStaple.servingGrams * 0.9) },
      { id: dProt.id, grams: dProt.servingGrams },
      { id: dVeg.id, grams: dVeg.servingGrams }
    ],
    'Grill, stew, or steam rather than deep-frying. Finish dinner 2–3 hours before sleep.',
    'Otsa cyangwa uteke mu mazi make aho gukaranga mu mavuta menshi. Rya amasaha 2 mbere yo kuryama.',
    'High-satiety evening meal supporting recovery, digestion & stable glucose.',
    'Ifunguro ryiza rya nijoro rifasha umubiri kuruhuka neza.',
    scale, foods
  );

  const meals = mealsPerDay <= 3
    ? [breakfast, lunch, dinner]
    : (mealsPerDay === 4 ? [breakfast, morningSnack, lunch, dinner] : [breakfast, morningSnack, lunch, afternoonSnack, dinner]);

  return {
    dayNumber: dayIndex + 1,
    dayOfWeekIndex: dayIndex % 7,
    earlyMorningEn: hasDiabetes
      ? 'Drink 1 glass (250 ml) of plain water. Check fasting blood glucose if advised by your clinician.'
      : 'Start your morning with 1 glass (250 ml) of clean water.',
    earlyMorningRw: hasDiabetes
      ? "Nywa ikirahuri 1 (250 ml) cy'amazi meza. Pima isukari utararya niba muganga yarabigutegetse."
      : "Tangira umunsi unywa ikirahuri 1 (250 ml) cy'amazi meza.",
    meals,
    totals: sumTotals(meals.map(m => m.totals))
  };
}

export function generateMealPlan(profile: UserProfile, durationDays: number, foods: FoodItem[], opts: CustomPlanOptions = {}): MealPlan {
  const req = calculateRequirements(profile);
  const daysCount = [1, 3, 7, 14, 30].includes(durationDays) ? durationDays : 7;
  const days: DayPlan[] = [];
  for (let i = 0; i < daysCount; i++) {
    days.push(generateDayPlan(i, profile, foods, opts));
  }
  return {
    id: 'plan_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
    generatedAt: new Date().toISOString(),
    durationDays: daysCount,
    profileVersion: profile.version || 1,
    engineVersion: req.engineVersion,
    foodDbVersion: FOOD_DB_VERSION,
    protocolVersion: req.protocolVersion,
    safetyChecked: true,
    safetyFlagsCount: req.safety.flags.length,
    reviewedByPro: false,
    reviewerName: null,
    reviewNote: null,
    customOpts: opts,
    days
  };
}

export function buildShoppingList(mealPlan: MealPlan | null, foods: FoodItem[], householdMultiplier = 1) {
  if (!mealPlan?.days?.length) return { items: [], totalRwf: 0, daysCovered: 0 };
  const map: Record<string, { foodId: string; nameEn: string; nameRw: string; category: string; totalGrams: number; priceRwfPerKg: number }> = {};
  const daysToInclude = mealPlan.days.slice(0, 7);
  for (const d of daysToInclude) {
    for (const m of d.meals) {
      for (const it of m.items) {
        if (!map[it.foodId]) {
          const dbFood = foods.find(f => f.id === it.foodId);
          map[it.foodId] = {
            foodId: it.foodId, nameEn: it.nameEn, nameRw: it.nameRw,
            category: it.category, totalGrams: 0, priceRwfPerKg: dbFood?.priceRwfPerKg ?? 1000
          };
        }
        map[it.foodId].totalGrams += it.grams * householdMultiplier;
      }
    }
  }
  const items = Object.values(map)
    .map(x => ({
      ...x,
      estCost: Math.round((x.totalGrams / 1000) * x.priceRwfPerKg),
      qtyDisplay: x.totalGrams >= 1000 ? `${(x.totalGrams / 1000).toFixed(2)} kg` : `${Math.round(x.totalGrams)} g`
    }))
    .sort((a, b) => a.category.localeCompare(b.category));
  return {
    items,
    totalRwf: items.reduce((s, x) => s + x.estCost, 0),
    daysCovered: daysToInclude.length
  };
}

export function buildExerciseSchedule(profile: UserProfile) {
  const age = calcAge(profile.dob);
  const conditions = profile.conditions || [];
  const isPregnant = profile.maternal?.status === 'pregnant';
  const hasCardiac = conditions.some(c => ['heart_failure', 'coronary_artery_disease', 'previous_stroke'].includes(c));
  const isOlder = age >= 65 || profile.jointProblems;

  let category = 'moderate';
  let safetyNoteEn = 'Include a gentle 10–15 min walk after lunch or dinner when comfortable. Never perform vigorous exercise immediately after eating.';
  let safetyNoteRw = "Gira urugendo ruto rw'iminota 10–15 nyuma yo kurya igihe wumva umeze neza. Wirinde siporo ikomeye ako kanya ukimara kurya.";

  if (hasCardiac) {
    category = 'clinical_gentle';
    safetyNoteEn = 'Cardiovascular safety: Only clinician-approved light movement. Stop immediately if you experience chest pain, dizziness, or shortness of breath.';
    safetyNoteRw = "Ubwitonde bw'umutima: Kora imyitozo yoroheje yemejwe na muganga gusa.";
  } else if (isPregnant) {
    category = 'maternal';
    safetyNoteEn = 'Prenatal guidance: Low-impact walking & gentle stretching only. Stay hydrated and avoid overheating.';
    safetyNoteRw = "Siporo y'umubyeyi utwite: Kugenda buhoro no kurambura ingingo gusa.";
  } else if (isOlder) {
    category = 'older_gentle';
  } else if (profile.activityLevel === 'sedentary') {
    category = 'low';
  }

  const schedules: Record<string, { en: string; rw: string; intensity: string; mins: number }[]> = {
    clinical_gentle: [
      { en: '10–15 min gentle flat walk', rw: 'Kugenda buhoro iminota 10–15', intensity: 'Low', mins: 15 },
      { en: 'Gentle seated stretching & breathing', rw: 'Kurambura ingingo wicaye', intensity: 'Low', mins: 15 },
      { en: '15 min gentle walk', rw: 'Kugenda buhoro iminota 15', intensity: 'Low', mins: 15 },
      { en: 'Rest & light household movement', rw: 'Kuruhuka no gukora uturimo tworoshye', intensity: 'Rest', mins: 10 },
      { en: '15 min gentle flat walk', rw: 'Kugenda buhoro iminota 15', intensity: 'Low', mins: 15 },
      { en: 'Light chair mobility', rw: 'Imyitozo yoroheje yo ku ntebe', intensity: 'Low', mins: 15 },
      { en: 'Rest & recovery', rw: 'Ikiruhuko', intensity: 'Rest', mins: 0 }
    ],
    maternal: [
      { en: '20 min gentle prenatal walk', rw: 'Kugenda buhoro iminota 20', intensity: 'Low', mins: 20 },
      { en: 'Prenatal stretching & pelvic floor', rw: "Kurambura ingingo z'umubyeyi utwite", intensity: 'Low', mins: 20 },
      { en: '20 min comfortable walk', rw: 'Kugenda buhoro iminota 20', intensity: 'Low', mins: 20 },
      { en: 'Rest or gentle mobility', rw: 'Kuruhuka cyangwa kurambura ingingo', intensity: 'Rest', mins: 10 },
      { en: '20 min morning/evening walk', rw: 'Kugenda iminota 20 mu gitondo', intensity: 'Low', mins: 20 },
      { en: 'Light prenatal stretching', rw: 'Kurambura ingingo buhoro', intensity: 'Low', mins: 15 },
      { en: 'Rest & light leisure walk', rw: "Ikiruhuko n'urugendo ruto", intensity: 'Low', mins: 15 }
    ],
    older_gentle: [
      { en: '20 min safe flat walking', rw: 'Kugenda buhoro iminota 20', intensity: 'Low', mins: 20 },
      { en: 'Balance training & chair exercises', rw: 'Imyitozo yo ku ntebe no gushikama', intensity: 'Low', mins: 20 },
      { en: '20 min safe walking', rw: 'Kugenda buhoro iminota 20', intensity: 'Low', mins: 20 },
      { en: 'Gentle joint mobility', rw: 'Kurambura ingingo buhoro', intensity: 'Low', mins: 15 },
      { en: '20 min safe walking', rw: 'Kugenda buhoro iminota 20', intensity: 'Low', mins: 20 },
      { en: 'Chair strength & balance', rw: "Imyitozo y'imbaraga ku ntebe", intensity: 'Low', mins: 20 },
      { en: 'Rest & light home movement', rw: 'Kuruhuka', intensity: 'Rest', mins: 15 }
    ],
    low: [
      { en: '20 min steady walk', rw: 'Kugenda iminota 20', intensity: 'Low', mins: 20 },
      { en: '15 min gentle stretching', rw: 'Kurambura ingingo iminota 15', intensity: 'Low', mins: 15 },
      { en: '25 min steady walk', rw: 'Kugenda iminota 25', intensity: 'Low', mins: 25 },
      { en: 'Rest or 10 min post-meal walk', rw: 'Kuruhuka cyangwa kugenda nyuma yo kurya', intensity: 'Rest', mins: 10 },
      { en: '25 min brisk-start walk', rw: 'Kugenda wihuta gake iminota 25', intensity: 'Moderate', mins: 25 },
      { en: '15 min beginner bodyweight strength', rw: "Imyitozo yoroheje y'imikaya iminota 15", intensity: 'Moderate', mins: 15 },
      { en: 'Light recreational movement', rw: 'Imyidagaduro yoroheje', intensity: 'Low', mins: 20 }
    ],
    moderate: [
      { en: '30 min brisk walking', rw: 'Kugenda wihuta iminota 30', intensity: 'Moderate', mins: 30 },
      { en: '25 min bodyweight strength', rw: "Imyitozo y'imbaraga z'umubiri iminota 25", intensity: 'Strength', mins: 25 },
      { en: '30 min brisk walk, cycling or dancing', rw: 'Kugenda wihuta, igare cyangwa kubyina', intensity: 'Moderate', mins: 30 },
      { en: 'Active recovery & stretching', rw: 'Kuruhuka no kurambura ingingo', intensity: 'Low', mins: 15 },
      { en: '30 min aerobic walk', rw: 'Kugenda wihuta iminota 30', intensity: 'Moderate', mins: 30 },
      { en: '25 min resistance / strength training', rw: 'Imyitozo ikomeza imikaya iminota 25', intensity: 'Strength', mins: 25 },
      { en: 'Light family walk / recreation', rw: "Kugenda hamwe n'umuryango", intensity: 'Low', mins: 25 }
    ]
  };

  return { category, safetyNoteEn, safetyNoteRw, days: schedules[category] || schedules.moderate };
}

export function interpretProgress(profile: UserProfile) {
  const history = profile.anthropometricHistory || [];
  if (history.length < 2) {
    return {
      totalWeightDelta: 0,
      improvedEn: ['Initial baseline recorded — ready for your first two-week follow-up!'],
      improvedRw: ["Ibipimo by'ibanze byabitswe — witeguye isuzuma rya mbere nyuma y'ibyumweru bibiri!"],
      unchangedEn: [] as string[],
      unchangedRw: [] as string[],
      concernsEn: [] as string[],
      concernsRw: [] as string[],
      recommendationEn: 'Follow your personalized plan and log weight & adherence at your next check-in.',
      recommendationRw: "Komeza ukurikize gahunda yawe y'imirire kandi wandike ibiro mu isuzuma ritaha.",
      shouldAdjustPlan: false,
      needsProReview: false
    };
  }
  const first = history[0];
  const prev = history[history.length - 2];
  const latest = history[history.length - 1];
  const latestFU = profile.followUps?.[profile.followUps.length - 1];
  const goal = profile.goals?.primary || 'maintain_weight';

  const totalWeightDelta = +(latest.weightKg - first.weightKg).toFixed(1);
  const recentWeightDelta = +(latest.weightKg - prev.weightKg).toFixed(1);
  const waistDelta = (latest.waistCm && first.waistCm) ? +(latest.waistCm - first.waistCm).toFixed(1) : null;

  const improvedEn: string[] = [];
  const improvedRw: string[] = [];
  const unchangedEn: string[] = [];
  const unchangedRw: string[] = [];
  const concernsEn: string[] = [];
  const concernsRw: string[] = [];
  let shouldAdjustPlan = false;
  let needsProReview = false;

  if (goal === 'lose_weight' || goal === 'reduce_abdominal_fat') {
    if (totalWeightDelta <= -0.5) {
      improvedEn.push(`Weight decreased by ${Math.abs(totalWeightDelta)} kg since baseline (${first.weightKg} kg → ${latest.weightKg} kg).`);
      improvedRw.push(`Ibiro byagabanutseho ${Math.abs(totalWeightDelta)} kg kuva watangira (${first.weightKg} kg → ${latest.weightKg} kg).`);
    } else if (totalWeightDelta >= 0.8) {
      concernsEn.push(`Weight increased by +${totalWeightDelta} kg relative to baseline.`);
      concernsRw.push(`Ibiro byiyongereyeho +${totalWeightDelta} kg.`);
      shouldAdjustPlan = true;
    } else {
      unchangedEn.push('Body weight remained stable since baseline.');
      unchangedRw.push('Ibiro byagumye mu rugero rumwe.');
    }
  }
  if (waistDelta !== null && waistDelta <= -1) {
    improvedEn.push(`Waist circumference reduced by ${Math.abs(waistDelta)} cm (${first.waistCm} cm → ${latest.waistCm} cm).`);
    improvedRw.push(`Umuzenguruko w'inda wagabanutseho ${Math.abs(waistDelta)} cm.`);
  }
  if (latestFU?.adherencePct !== undefined) {
    if (latestFU.adherencePct >= 75) {
      improvedEn.push(`Strong meal plan adherence (${latestFU.adherencePct}%).`);
      improvedRw.push(`Wakurikije gahunda y'imirire neza (${latestFU.adherencePct}%).`);
    } else {
      concernsEn.push(`Lower adherence (${latestFU.adherencePct}%) — try budget or local food swaps.`);
      concernsRw.push(`Gukurikiza gahunda biri hasi (${latestFU.adherencePct}%).`);
      shouldAdjustPlan = true;
    }
  }
  if (recentWeightDelta <= -3 && goal !== 'lose_weight') {
    concernsEn.push('Significant unexplained weight loss — clinical review recommended.');
    concernsRw.push('Ibiro byagabanutse cyane bitunguranye — birasaba muganga.');
    needsProReview = true;
  }
  if ((latestFU?.bpSys ?? 0) >= 160) {
    concernsEn.push(`Elevated blood pressure (${latestFU!.bpSys}/${latestFU!.bpDia} mmHg) — share report with physician.`);
    concernsRw.push(`Umuvuduko w'amaraso uri hejuru (${latestFU!.bpSys}/${latestFU!.bpDia} mmHg).`);
    needsProReview = true;
  }

  return {
    totalWeightDelta,
    improvedEn, improvedRw, unchangedEn, unchangedRw, concernsEn, concernsRw,
    recommendationEn: needsProReview
      ? 'Clinical review is recommended. Measured changes reflect many factors and diet plans do not cure diseases.'
      : (shouldAdjustPlan ? 'Your updated metrics suggest adjusting meal plan portions.' : 'Your plan remains appropriate! Nutritional targets have been refreshed for your current weight.'),
    recommendationRw: needsProReview
      ? "Isuzuma ry'inzobere rirasabwa. Imirire ntisimbura ubuvuzi."
      : (shouldAdjustPlan ? "Ibipimo bishya bigaragaza ko dukwiye kuvugurura ingano z'ibiryo." : "Gahunda yawe iracyakwiye neza! Ibipimo byawe byavuguruwe."),
    shouldAdjustPlan,
    needsProReview
  };
}
