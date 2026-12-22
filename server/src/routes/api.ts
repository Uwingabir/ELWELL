import { Router } from 'express';
import { getDb, logAudit, resetDb, saveDb } from '../data/store.js';
import { EDUCATION_CONTENT, FOOD_DB_VERSION } from '../data/foods.js';
import {
  buildExerciseSchedule,
  buildShoppingList,
  calculateRequirements,
  computePortion,
  ENGINE_VERSION,
  findSubstitutes,
  generateDayPlan,
  generateMealPlan,
  interpretProgress,
  PROTOCOL_VERSION,
  sumTotals
} from '../engine/nutrition.js';
import { generateAssistantReply } from '../engine/assistant.js';
import type { FoodItem, Lang, UserProfile } from '../types.js';

export const apiRouter = Router();

// Bootstrap full application payload for active profile + global lists
apiRouter.get('/bootstrap', (req, res) => {
  const db = getDb();
  const profileId = (req.query.profileId as string) || db.profiles[0]?.id;
  const profile = db.profiles.find(p => p.id === profileId) || db.profiles[0];
  const plans = db.mealPlans[profile.id] || [];
  const activePlan = plans[plans.length - 1] || null;
  const requirements = calculateRequirements(profile);
  const progress = interpretProgress(profile);
  const exerciseSchedule = buildExerciseSchedule(profile);

  res.json({
    meta: { engineVersion: ENGINE_VERSION, protocolVersion: PROTOCOL_VERSION, foodDbVersion: FOOD_DB_VERSION },
    activeProfile: profile,
    profiles: db.profiles.map(p => ({
      id: p.id, fullName: p.fullName, district: p.district, tier: p.tier,
      weightKg: p.weightKg, conditions: p.conditions,
      requirements: calculateRequirements(p),
      activePlan: (db.mealPlans[p.id] || []).slice(-1)[0] || null
    })),
    requirements,
    activePlan,
    plansCount: plans.length,
    progress,
    exerciseSchedule,
    foods: db.foods,
    education: EDUCATION_CONTENT,
    auditLogs: db.auditLogs,
    subscriptionConfig: db.subscriptionConfig
  });
});

// Register new client profile (Sec 4.1)
apiRouter.post('/profiles', (req, res) => {
  const db = getDb();
  const { fullName, email, phone, district, weightKg, heightCm, preferredLang } = req.body;
  if (!fullName || !email) return res.status(400).json({ error: 'Full name and email are required.' });

  const id = 'usr_' + Date.now();
  const w = Number(weightKg) || 72;
  const h = Number(heightCm) || 170;
  const newProfile: UserProfile = {
    id, version: 1, fullName, email, phone: phone || '+250 780 000 000',
    dob: '1995-01-01', sex: 'female', preferredLang: preferredLang === 'rw' ? 'rw' : 'en',
    country: 'Rwanda', district: district || 'Kigali — Nyarugenge',
    tier: 'Free', verifiedContact: true,
    heightCm: h, weightKg: w, initialWeightKg: w, waistCm: null, hipCm: null,
    conditions: [], medications: [], maternal: { status: 'not_pregnant' },
    activityLevel: 'lightly_active', sleepHours: 7.5, jointProblems: false, mealsPerDay: 5,
    dietPattern: 'omnivore', allergies: [], favourites: [], dislikes: [], budgetTier: 'low',
    cooksAtHome: true, hasFridge: true,
    goals: { primary: 'maintain_weight', targetWeightKg: null, timeframeWeeks: 12 },
    consent: { dataProcessing: true, shareWithDietitian: true, aiPersonalization: true, updatedAt: new Date().toISOString().slice(0, 10) },
    notifications: { breakfast: '07:00', lunch: '13:00', dinner: '19:00', followupIntervalWeeks: 2 },
    anthropometricHistory: [{ date: new Date().toISOString().slice(0, 10), weightKg: w, heightCm: h, source: 'User-entered' }],
    followUps: [], nextFollowUpDate: 'In 14 days',
    hydrationTodayCups: 0, habitsToday: {}, activityLogs: [], professionalNotes: [], chatHistory: []
  };

  db.profiles.push(newProfile);
  db.mealPlans[id] = [generateMealPlan(newProfile, 7, db.foods)];
  logAudit(fullName, 'ACCOUNT_REGISTERED', newProfile.district, 'Success');
  saveDb();
  res.status(201).json({ profile: newProfile });
});

// Update comprehensive health assessment (Sec 5 & 6) — versions profile & preserves history
apiRouter.put('/profiles/:id/assessment', (req, res) => {
  const db = getDb();
  const p = db.profiles.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Profile not found' });

  const b = req.body;
  p.fullName = b.fullName || p.fullName;
  p.dob = b.dob || p.dob;
  p.sex = b.sex === 'male' ? 'male' : 'female';
  p.district = b.district || p.district;
  p.heightCm = Number(b.heightCm) || p.heightCm;
  p.weightKg = Number(b.weightKg) || p.weightKg;
  p.waistCm = b.waistCm ? Number(b.waistCm) : null;
  p.hipCm = b.hipCm ? Number(b.hipCm) : null;
  p.conditions = Array.isArray(b.conditions) ? b.conditions : [];
  p.allergies = Array.isArray(b.allergies) ? b.allergies : [];
  p.medications = Array.isArray(b.medications) ? b.medications : [];
  p.maternal = b.maternal || { status: 'not_pregnant' };
  p.activityLevel = b.activityLevel || p.activityLevel;
  p.mealsPerDay = Number(b.mealsPerDay) || 5;
  p.sleepHours = Number(b.sleepHours) || 7;
  p.jointProblems = !!b.jointProblems;
  p.budgetTier = b.budgetTier || p.budgetTier;
  p.dietPattern = b.dietPattern || 'omnivore';
  p.dislikes = Array.isArray(b.dislikes) ? b.dislikes : [];
  p.goals = b.goals || p.goals;
  p.version = (p.version || 1) + 1;

  p.anthropometricHistory.push({
    date: new Date().toISOString().slice(0, 10),
    weightKg: p.weightKg, heightCm: p.heightCm, waistCm: p.waistCm,
    source: `User-entered (Assessment v${p.version})`
  });

  const reqs = calculateRequirements(p);
  if (!reqs.safety.blockAutomatedPlan) {
    if (!db.mealPlans[p.id]) db.mealPlans[p.id] = [];
    db.mealPlans[p.id].push(generateMealPlan(p, 7, db.foods));
  }
  logAudit(p.fullName, 'ASSESSMENT_UPDATED', `Profile v${p.version}`, 'Success');
  saveDb();
  res.json({ ok: true, profile: p, requirements: reqs });
});

// Generate meal plan (1, 3, 7, 14, 30 days + Sec 9.7 custom options)
apiRouter.post('/profiles/:id/meal-plans', (req, res) => {
  const db = getDb();
  const p = db.profiles.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Profile not found' });

  const reqs = calculateRequirements(p);
  if (reqs.safety.blockAutomatedPlan) {
    return res.status(422).json({ error: 'Automated meal planning paused for clinical safety review.', flags: reqs.safety.flags });
  }
  const days = Number(req.body.durationDays) || 7;
  const plan = generateMealPlan(p, days, db.foods, req.body.customOpts || {});
  if (!db.mealPlans[p.id]) db.mealPlans[p.id] = [];
  db.mealPlans[p.id].push(plan);
  logAudit(p.fullName, 'MEAL_PLAN_GENERATED', `${plan.durationDays}-day plan`, 'Success');
  saveDb();
  res.status(201).json({ plan });
});

// Replace a single meal without regenerating the entire week (Sec 9.6)
apiRouter.post('/profiles/:id/meal-plans/replace-meal', (req, res) => {
  const db = getDb();
  const p = db.profiles.find(x => x.id === req.params.id);
  const plans = db.mealPlans[req.params.id];
  const plan = plans?.[plans.length - 1];
  if (!p || !plan) return res.status(404).json({ error: 'Active meal plan not found' });

  const { dayIndex, slotKey } = req.body;
  const day = plan.days[Number(dayIndex)];
  if (!day) return res.status(400).json({ error: 'Invalid day index' });

  const fresh = generateDayPlan(Number(dayIndex) + Math.floor(Math.random() * 6) + 1, p, db.foods, plan.customOpts);
  const replacement = fresh.meals.find(m => m.slotKey === slotKey);
  const mIdx = day.meals.findIndex(m => m.slotKey === slotKey);
  if (replacement && mIdx >= 0) {
    day.meals[mIdx] = replacement;
    day.totals = sumTotals(day.meals.map(m => m.totals));
    saveDb();
  }
  res.json({ plan });
});

// Smart Food Substitution lookup & apply (Sec 8.4)
apiRouter.get('/profiles/:id/substitutions', (req, res) => {
  const db = getDb();
  const p = db.profiles.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Profile not found' });
  const foodId = String(req.query.foodId || '');
  const grams = Number(req.query.grams) || 150;
  res.json({ substitutes: findSubstitutes(foodId, p, grams, db.foods) });
});

apiRouter.post('/profiles/:id/meal-plans/swap-item', (req, res) => {
  const db = getDb();
  const plans = db.mealPlans[req.params.id];
  const plan = plans?.[plans.length - 1];
  if (!plan) return res.status(404).json({ error: 'Active meal plan not found' });

  const { dayIndex, mealId, itemIndex, newFoodId, grams } = req.body;
  const day = plan.days[Number(dayIndex)];
  const meal = day?.meals.find(m => m.id === mealId);
  const newFood = db.foods.find(f => f.id === newFoodId);
  if (!day || !meal || !newFood) return res.status(400).json({ error: 'Invalid swap parameters' });

  meal.items[Number(itemIndex)] = computePortion(newFood, Number(grams));
  meal.totals = sumTotals(meal.items);
  day.totals = sumTotals(day.meals.map(m => m.totals));
  saveDb();
  res.json({ plan });
});

// AI Nutrition Assistant (Sec 10 & 19.1)
apiRouter.post('/profiles/:id/assistant', (req, res) => {
  const db = getDb();
  const p = db.profiles.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Profile not found' });
  const message = String(req.body.message || '').trim();
  const lang: Lang = req.body.lang === 'rw' ? 'rw' : 'en';
  if (!message) return res.status(400).json({ error: 'Message is required' });

  const activePlan = (db.mealPlans[p.id] || []).slice(-1)[0] || null;
  const reply = generateAssistantReply(message, p, activePlan, db.foods, lang);
  p.chatHistory.push({ role: 'user', text: message, ts: new Date().toISOString() });
  p.chatHistory.push({ role: 'ai', text: reply.text, isSafety: reply.isSafety, ts: new Date().toISOString() });
  if (reply.isSafety) {
    logAudit('AI Safety Guardrail', 'SAFETY_GUARDRAIL_TRIGGERED', p.fullName, 'Escalated');
  }
  saveDb();
  res.json({ reply, chatHistory: p.chatHistory });
});

// Record Follow-Up & Auto-Reassess (Sec 11)
apiRouter.post('/profiles/:id/followups', (req, res) => {
  const db = getDb();
  const p = db.profiles.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Profile not found' });

  const today = new Date().toISOString().slice(0, 10);
  const w = Number(req.body.weightKg);
  const waist = req.body.waistCm ? Number(req.body.waistCm) : p.waistCm;

  p.weightKg = w;
  p.waistCm = waist;
  p.version = (p.version || 1) + 1;
  p.anthropometricHistory.push({ date: today, weightKg: w, heightCm: p.heightCm, waistCm: waist, source: 'User-entered (Follow-up)' });
  p.followUps.push({
    date: today, weightKg: w, waistCm: waist,
    bpSys: req.body.bpSys ? Number(req.body.bpSys) : null,
    bpDia: req.body.bpDia ? Number(req.body.bpDia) : null,
    glucose: req.body.glucose ? Number(req.body.glucose) : null,
    glucoseType: req.body.glucoseType || null,
    adherencePct: Number(req.body.adherencePct) || 80,
    notes: req.body.notes || ''
  });

  const next = new Date();
  next.setDate(next.getDate() + (p.notifications.followupIntervalWeeks || 2) * 7);
  p.nextFollowUpDate = next.toISOString().slice(0, 10);

  const reqs = calculateRequirements(p);
  if (!reqs.safety.blockAutomatedPlan) {
    if (!db.mealPlans[p.id]) db.mealPlans[p.id] = [];
    db.mealPlans[p.id].push(generateMealPlan(p, 7, db.foods));
  }
  logAudit(p.fullName, 'FOLLOW_UP_RECORDED', `Weight ${w} kg (History preserved)`, 'Success');
  saveDb();
  res.status(201).json({ ok: true, profile: p, progress: interpretProgress(p) });
});

// Hydration, Habits & Activity Logs (Sec 12 & 13)
apiRouter.patch('/profiles/:id/hydration', (req, res) => {
  const db = getDb();
  const p = db.profiles.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Profile not found' });
  p.hydrationTodayCups = Math.max(0, Number(req.body.cups));
  saveDb();
  res.json({ hydrationTodayCups: p.hydrationTodayCups });
});

apiRouter.patch('/profiles/:id/habits', (req, res) => {
  const db = getDb();
  const p = db.profiles.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Profile not found' });
  const key = String(req.body.key || '');
  p.habitsToday[key] = !p.habitsToday[key];
  saveDb();
  res.json({ habitsToday: p.habitsToday });
});

apiRouter.post('/profiles/:id/activities', (req, res) => {
  const db = getDb();
  const p = db.profiles.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Profile not found' });
  p.activityLogs.push({
    date: new Date().toISOString().slice(0, 10),
    type: req.body.type || 'Brisk Walking',
    durationMin: Number(req.body.durationMin) || 20,
    steps: Number(req.body.steps) || 0,
    intensity: req.body.intensity || 'Moderate'
  });
  p.habitsToday.activity = true;
  saveDb();
  res.status(201).json({ activityLogs: p.activityLogs });
});

// Shopping List (Sec 14)
apiRouter.get('/profiles/:id/shopping-list', (req, res) => {
  const db = getDb();
  const mult = Math.max(1, Number(req.query.multiplier) || 1);
  const plan = (db.mealPlans[req.params.id] || []).slice(-1)[0] || null;
  res.json(buildShoppingList(plan, db.foods, mult));
});

// Settings & Consent (Sec 4.3, 15, 22)
apiRouter.patch('/profiles/:id/settings', (req, res) => {
  const db = getDb();
  const p = db.profiles.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Profile not found' });
  if (req.body.notifications) p.notifications = { ...p.notifications, ...req.body.notifications };
  if (req.body.consent) {
    p.consent = { ...p.consent, ...req.body.consent, updatedAt: new Date().toISOString().slice(0, 10) };
    logAudit(p.fullName, 'CONSENT_UPDATED', JSON.stringify(req.body.consent), 'Success');
  }
  saveDb();
  res.json({ profile: p });
});

// Professional / Dietitian Portal (Sec 16.2 & 16.3)
apiRouter.post('/pro/clients/:id/approve-plan', (req, res) => {
  const db = getDb();
  const p = db.profiles.find(x => x.id === req.params.id);
  const plan = (db.mealPlans[req.params.id] || []).slice(-1)[0];
  if (!p || !plan) return res.status(404).json({ error: 'Client or plan not found' });
  const reviewerName: string = req.body.reviewerName || 'Dr. Claudine Uwase, RD';
  plan.reviewedByPro = true;
  plan.reviewerName = reviewerName;
  plan.reviewedAt = new Date().toISOString();
  logAudit(reviewerName, 'MEAL_PLAN_APPROVED', p.fullName, 'Verified');
  saveDb();
  res.json({ plan });
});

apiRouter.post('/pro/clients/:id/notes', (req, res) => {
  const db = getDb();
  const p = db.profiles.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Client not found' });
  const note = String(req.body.note || '').trim();
  if (!note) return res.status(400).json({ error: 'Note text required' });
  const author = req.body.author || 'Dr. Claudine Uwase, RD';
  p.professionalNotes.push({ date: new Date().toISOString().slice(0, 10), author, note });
  logAudit(author, 'CLINICAL_NOTE_ADDED', p.fullName, 'Verified');
  saveDb();
  res.status(201).json({ professionalNotes: p.professionalNotes });
});

// Admin Portal: Add Verified Rwandan Food & Reset Demo (Sec 16.1)
apiRouter.post('/admin/foods', (req, res) => {
  const db = getDb();
  const b = req.body;
  if (!b.nameEn || !b.nameRw) return res.status(400).json({ error: 'English and Kinyarwanda names required.' });
  const entry: FoodItem = {
    id: 'custom_' + Date.now(),
    nameEn: b.nameEn, nameRw: b.nameRw, scientific: b.scientific || 'Local Verified Entry',
    category: b.category || 'traditional', prep: 'Prepared', state: 'cooked', servingGrams: 100,
    householdEn: b.householdEn || '1 standard portion (100 g)', householdRw: b.householdRw || b.householdEn || '1 portion (100 g)',
    kcal: Number(b.kcal) || 120, carbs: Number(b.carbs) || 18, protein: Number(b.protein) || 6, fat: Number(b.fat) || 2,
    satFat: 0.5, fibre: 2.5, sugars: 1, sodium: 15, potassium: 220, calcium: 30, iron: 1.2, zinc: 0.5, vitamins: 'Verified local micronutrients',
    costTier: 'low', priceRwfPerKg: Number(b.priceRwfPerKg) || 1500, allergens: [], tags: ['vegetarian', 'rwandan_core'],
    mealSlots: ['lunch', 'dinner'], gi: 'low', dashFriendly: true, source: 'Elwell Hub Admin Verified', verified: true
  };
  db.foods.unshift(entry);
  logAudit('Admin (Elwell Hub)', 'FOOD_DB_ADDED', entry.nameEn, 'Verified');
  saveDb();
  res.status(201).json({ food: entry });
});

apiRouter.post('/admin/reset-demo', (_req, res) => {
  resetDb();
  res.json({ ok: true });
});
