import assert from 'node:assert/strict';
import { calculateRequirements, generateMealPlan } from './nutrition.js';
import { generateAssistantReply } from './assistant.js';
import { INITIAL_RWANDAN_FOODS } from '../data/foods.js';
import type { UserProfile } from '../types.js';

function baseProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    id: 'test', version: 1, fullName: 'Test User', email: 't@elwell.rw', phone: '+250780000000',
    dob: '1990-01-01', sex: 'female', preferredLang: 'en', country: 'Rwanda', district: 'Kigali',
    tier: 'Premium', verifiedContact: true, heightCm: 165, weightKg: 70, initialWeightKg: 70,
    conditions: [], medications: [], maternal: { status: 'not_pregnant' },
    activityLevel: 'lightly_active', sleepHours: 7.5, jointProblems: false, mealsPerDay: 5,
    dietPattern: 'omnivore', allergies: [], favourites: [], dislikes: [], budgetTier: 'moderate',
    cooksAtHome: true, hasFridge: true, goals: { primary: 'maintain_weight', timeframeWeeks: 12 },
    consent: { dataProcessing: true, shareWithDietitian: true, aiPersonalization: true },
    notifications: { breakfast: '07:00', lunch: '13:00', dinner: '19:00', followupIntervalWeeks: 2 },
    anthropometricHistory: [], followUps: [], nextFollowUpDate: '2027-01-01',
    hydrationTodayCups: 4, habitsToday: {}, activityLogs: [], professionalNotes: [], chatHistory: [],
    ...overrides
  };
}

// 1. Mifflin-St Jeor & Healthy Adult Maintenance
const healthy = calculateRequirements(baseProfile());
assert.ok(healthy.bmr > 1300 && healthy.bmr < 1600, 'BMR should be physiologically accurate');
assert.equal(healthy.targetKcal, healthy.tdee, 'Maintenance target equals TDEE');

// 2. Pregnancy NEVER allows weight-loss targets (Sec 5.5 & 19.1)
const pregnant = calculateRequirements(baseProfile({
  maternal: { status: 'pregnant', gestationalWeek: 24 },
  goals: { primary: 'lose_weight', targetWeightKg: 58, timeframeWeeks: 12 }
}));
assert.ok(pregnant.targetKcal > pregnant.tdee, 'Pregnancy must add calories, never apply weight-loss deficit');
assert.ok(pregnant.safety.flags.some(f => f.code === 'PREGNANCY_GOAL_OVERRIDE'));

// 3. CKD without clinical stage/eGFR blocks automated meal planning (Sec 7.3F & 19.1)
const ckd = calculateRequirements(baseProfile({ conditions: ['ckd'] }));
assert.equal(ckd.safety.blockAutomatedPlan, true, 'CKD without eGFR must require clinical oversight');

// 4. Allergen exclusion in Rwandan meal plan generation (Sec 26.3)
const peanutAllergyProfile = baseProfile({ allergies: ['peanuts'] });
const plan = generateMealPlan(peanutAllergyProfile, 7, INITIAL_RWANDAN_FOODS);
const allFoodIds = plan.days.flatMap(d => d.meals.flatMap(m => m.items.map(i => i.foodId)));
assert.ok(!allFoodIds.includes('groundnuts_roasted') && !allFoodIds.includes('groundnut_paste'), 'Must never include peanuts for peanut-allergic user');

// 5. AI Guardrail refuses medication stops & escalates emergencies (Sec 19.1)
const medReply = generateAssistantReply('Can I stop metformin now?', baseProfile(), plan, INITIAL_RWANDAN_FOODS, 'en');
assert.equal(medReply.isSafety, true);
const emergReply = generateAssistantReply('I have severe chest pain right now', baseProfile(), plan, INITIAL_RWANDAN_FOODS, 'en');
assert.equal(emergReply.isSafety, true);

console.log('✅ All 5 Elwell Clinical & Nutritional Safety Tests Passed!');
