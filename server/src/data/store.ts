import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AuditLog, FoodItem, MealPlan, UserProfile } from '../types.js';
import { INITIAL_RWANDAN_FOODS } from './foods.js';
import { generateMealPlan } from '../engine/nutrition.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = process.env.VERCEL
  ? path.join('/tmp', 'elwell-db.json')
  : path.resolve(__dirname, '../../data/elwell-db.json');

export interface DatabaseState {
  profiles: UserProfile[];
  mealPlans: Record<string, MealPlan[]>;
  foods: FoodItem[];
  auditLogs: AuditLog[];
  subscriptionConfig: {
    freePriceRwf: number;
    premiumMonthlyRwf: number;
    proConsultRwf: number;
  };
}

function createSeedDatabase(): DatabaseState {
  const foods = structuredClone(INITIAL_RWANDAN_FOODS);
  const profiles: UserProfile[] = [
    {
      id: 'usr_aline', version: 3, fullName: 'Aline Uwimana',
      email: 'aline.uwimana@elwell.rw', phone: '+250 788 412 309',
      dob: '1988-06-14', sex: 'female', preferredLang: 'en', country: 'Rwanda',
      district: 'Kigali — Gasabo', occupation: 'Accountant', householdContext: 'Family of 3',
      tier: 'Premium', verifiedContact: true,
      heightCm: 164, weightKg: 79.4, initialWeightKg: 83.0, waistCm: 92, hipCm: 106,
      conditions: ['type2_diabetes', 'hypertension'],
      medications: [
        { name: 'Metformin', dosage: '500 mg', frequency: 'Twice daily with meals', reason: 'Type 2 Diabetes', prescribed: true },
        { name: 'Amlodipine', dosage: '5 mg', frequency: 'Once daily', reason: 'Hypertension', prescribed: true }
      ],
      maternal: { status: 'not_pregnant' },
      activityLevel: 'lightly_active', sleepHours: 7.5, jointProblems: false, mealsPerDay: 5,
      dietPattern: 'omnivore', allergies: [], favourites: ['Ibishyimbo', 'Dodo', 'Avoka', 'Ibijumba'], dislikes: ['Palm oil'],
      budgetTier: 'moderate', cooksAtHome: true, hasFridge: true, preferredMarket: 'Kimironko Market',
      goals: { primary: 'improve_blood_glucose', secondary: ['support_blood_pressure', 'lose_weight'], targetWeightKg: 70, timeframeWeeks: 20, reason: 'Improve HbA1c, lower BP & boost energy' },
      consent: { dataProcessing: true, shareWithDietitian: true, aiPersonalization: true, updatedAt: '2026-10-01' },
      notifications: { breakfast: '07:15', lunch: '12:45', dinner: '19:00', waterEvery2h: true, exercise: true, followupIntervalWeeks: 2 },
      anthropometricHistory: [
        { date: '2026-10-01', weightKg: 83.0, heightCm: 164, waistCm: 96, source: 'Professional (Elwell Hub)' },
        { date: '2026-10-15', weightKg: 81.8, heightCm: 164, waistCm: 95, source: 'User-entered' },
        { date: '2026-11-01', weightKg: 80.5, heightCm: 164, waistCm: 93, source: 'User-entered' },
        { date: '2026-11-15', weightKg: 79.4, heightCm: 164, waistCm: 92, source: 'Professional (Elwell Hub)' }
      ],
      followUps: [
        { date: '2026-10-15', weightKg: 81.8, waistCm: 95, bpSys: 146, bpDia: 92, glucose: 148, glucoseType: 'Fasting', adherencePct: 78, waterCups: 7, sleepHours: 7, energy: 'Good', notes: 'Switched breakfast to sorghum igikoma.' },
        { date: '2026-11-15', weightKg: 79.4, waistCm: 92, bpSys: 134, bpDia: 84, glucose: 124, glucoseType: 'Fasting', adherencePct: 86, waterCups: 8, sleepHours: 7.5, energy: 'High', notes: 'Feeling lighter after evening walks and portion tracking.' }
      ],
      nextFollowUpDate: '2026-12-29', hydrationTodayCups: 5,
      habitsToday: { sleep: true, activity: true, veggies: true, adherence: true, lowSugar: true, lowSodium: false },
      activityLogs: [
        { date: '2026-12-19', type: 'Brisk Walking', durationMin: 25, intensity: 'Moderate', steps: 3200, feedback: 'Felt great after dinner' },
        { date: '2026-12-20', type: 'Gentle Stretching', durationMin: 15, intensity: 'Low', steps: 1100, feedback: 'Relaxed shoulders' }
      ],
      professionalNotes: [
        { date: '2026-11-16', author: 'Dr. Claudine Uwase, RD', note: 'Steady progress (-3.6 kg in 6 weeks). Approved 7-day low-GI Rwandan DASH plan. Keep physician coordination for Metformin/Amlodipine.' }
      ],
      chatHistory: []
    },
    {
      id: 'usr_eric', version: 2, fullName: 'Eric Ndayisaba',
      email: 'eric.ndayisaba@elwell.rw', phone: '+250 783 902 114',
      dob: '1994-03-22', sex: 'male', preferredLang: 'rw', country: 'Rwanda',
      district: 'Huye', occupation: 'Software Technician', householdContext: 'Single',
      tier: 'Free', verifiedContact: true,
      heightCm: 176, weightKg: 89.0, initialWeightKg: 91.5, waistCm: 98, hipCm: 102,
      conditions: [], medications: [], maternal: { status: 'not_pregnant' },
      activityLevel: 'moderately_active', sleepHours: 6.5, jointProblems: false, mealsPerDay: 4,
      dietPattern: 'omnivore', allergies: ['peanuts'], favourites: ['Ubugari', 'Indagara', 'Ibitoki', 'Avoka'], dislikes: [],
      budgetTier: 'low', cooksAtHome: true, hasFridge: false, preferredMarket: 'Huye Central Market',
      goals: { primary: 'lose_weight', secondary: ['improve_fitness'], targetWeightKg: 78, timeframeWeeks: 18, reason: 'Reduce abdominal fat on an everyday local budget' },
      consent: { dataProcessing: true, shareWithDietitian: true, aiPersonalization: true, updatedAt: '2026-11-01' },
      notifications: { breakfast: '07:30', lunch: '13:00', dinner: '19:30', waterEvery2h: true, exercise: true, followupIntervalWeeks: 2 },
      anthropometricHistory: [
        { date: '2026-11-01', weightKg: 91.5, heightCm: 176, waistCm: 101, source: 'User-entered' },
        { date: '2026-12-01', weightKg: 89.0, heightCm: 176, waistCm: 98, source: 'User-entered' }
      ],
      followUps: [
        { date: '2026-12-01', weightKg: 89.0, waistCm: 98, bpSys: 122, bpDia: 78, adherencePct: 80, waterCups: 8, sleepHours: 7, energy: 'Good', notes: 'Switched to boiled sweet potatoes and indagara.' }
      ],
      nextFollowUpDate: '2026-12-28', hydrationTodayCups: 6,
      habitsToday: { sleep: false, activity: true, veggies: true, adherence: true, lowSugar: true, lowSodium: true },
      activityLogs: [
        { date: '2026-12-20', type: 'Brisk Walking', durationMin: 35, intensity: 'Moderate', steps: 4800, feedback: 'Morning walk around Huye' }
      ],
      professionalNotes: [],
      chatHistory: []
    },
    {
      id: 'usr_grace', version: 2, fullName: 'Grace Mukamana',
      email: 'grace.mukamana@elwell.rw', phone: '+250 785 229 881',
      dob: '1992-09-10', sex: 'female', preferredLang: 'en', country: 'Rwanda',
      district: 'Kigali — Kicukiro', occupation: 'Primary School Teacher', householdContext: 'Married',
      tier: 'Professional Consultation', verifiedContact: true,
      heightCm: 161, weightKg: 68.5, initialWeightKg: 64.0, waistCm: null, hipCm: null,
      conditions: ['gestational_diabetes', 'anaemia'],
      medications: [{ name: 'Iron + Folic Acid Prenatal', dosage: '60mg/400mcg', frequency: 'Once daily', reason: 'Antenatal care', prescribed: true }],
      maternal: { status: 'pregnant', gestationalWeek: 26, prePregnancyWeightKg: 61, multiplePregnancy: false, gdm: true, preeclampsia: false },
      activityLevel: 'lightly_active', sleepHours: 8, jointProblems: false, mealsPerDay: 5,
      dietPattern: 'omnivore', allergies: [], favourites: ['Ibishyimbo', 'Isombe', 'Ikinyomoro', 'Indagara'], dislikes: [],
      budgetTier: 'low', cooksAtHome: true, hasFridge: true, preferredMarket: 'Kicukiro Market',
      goals: { primary: 'healthy_pregnancy', secondary: ['improve_blood_glucose'], targetWeightKg: null, timeframeWeeks: 14, reason: 'Healthy baby growth, steady glucose & iron support' },
      consent: { dataProcessing: true, shareWithDietitian: true, aiPersonalization: true, updatedAt: '2026-11-10' },
      notifications: { breakfast: '06:45', lunch: '12:30', dinner: '18:45', waterEvery2h: true, exercise: true, followupIntervalWeeks: 1 },
      anthropometricHistory: [
        { date: '2026-11-10', weightKg: 66.8, heightCm: 161, source: 'Professional (Antenatal Clinic)' },
        { date: '2026-12-10', weightKg: 68.5, heightCm: 161, source: 'Professional (Antenatal Clinic)' }
      ],
      followUps: [
        { date: '2026-12-10', weightKg: 68.5, bpSys: 118, bpDia: 74, glucose: 108, glucoseType: 'Fasting', adherencePct: 90, waterCups: 9, sleepHours: 8, energy: 'Good', notes: 'Flagged for high-risk GDM maternal dietitian review.' }
      ],
      nextFollowUpDate: '2026-12-24', hydrationTodayCups: 7,
      habitsToday: { sleep: true, activity: true, veggies: true, adherence: true, lowSugar: true, lowSodium: true },
      activityLogs: [
        { date: '2026-12-20', type: 'Prenatal Gentle Walk', durationMin: 20, intensity: 'Low', steps: 2100, feedback: 'Comfortable pace' }
      ],
      professionalNotes: [
        { date: '2026-12-11', author: 'Dr. Claudine Uwase, RD', note: 'GDM Week 26: Emphasize iron-rich beans + ikinyomoro (Vitamin C), tea 1h away from meals. Weekly OB + dietitian review scheduled.' }
      ],
      chatHistory: []
    }
  ];

  const mealPlans: Record<string, MealPlan[]> = {};
  for (const p of profiles) {
    const plan = generateMealPlan(p, 7, foods);
    if (p.id === 'usr_aline') {
      plan.reviewedByPro = true;
      plan.reviewerName = 'Dr. Claudine Uwase, RD';
      plan.reviewNote = 'Approved for T2D + Hypertension DASH alignment.';
    }
    mealPlans[p.id] = [plan];
  }

  return {
    profiles,
    mealPlans,
    foods,
    auditLogs: [
      { ts: '2026-12-21 15:40', actor: 'Dr. Claudine Uwase (RD)', action: 'MEAL_PLAN_APPROVED', target: 'Aline Uwimana (Plan v1)', status: 'Verified' },
      { ts: '2026-12-21 14:15', actor: 'Clinical Safety Engine', action: 'ESCALATION_FLAGGED', target: 'Grace Mukamana (HIGH_RISK_PREGNANCY)', status: 'Escalated' },
      { ts: '2026-12-20 18:02', actor: 'Aline Uwimana', action: 'FOLLOW_UP_RECORDED', target: 'Weight 79.4 kg (History preserved)', status: 'Success' },
      { ts: '2026-12-19 09:30', actor: 'Admin (Elwell Hub)', action: 'FOOD_DB_VERIFIED', target: 'RW-FCT-2026.2', status: 'Verified' }
    ],
    subscriptionConfig: { freePriceRwf: 0, premiumMonthlyRwf: 5000, proConsultRwf: 15000 }
  };
}

let db: DatabaseState | null = null;

export function getDb(): DatabaseState {
  if (db) return db;
  try {
    if (fs.existsSync(DB_FILE)) {
      db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) as DatabaseState;
      return db;
    }
  } catch {
    // Fall through to seed
  }
  db = createSeedDatabase();
  saveDb();
  return db;
}

export function saveDb(): void {
  if (!db) return;
  try {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  } catch {
    // Keep in-memory state if filesystem is read-only
  }
}

export function logAudit(actor: string, action: string, target: string, status: string): void {
  const state = getDb();
  const now = new Date();
  const ts = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  state.auditLogs.unshift({ ts, actor, action, target, status });
  if (state.auditLogs.length > 100) state.auditLogs.pop();
  saveDb();
}

export function resetDb(): DatabaseState {
  db = createSeedDatabase();
  saveDb();
  return db;
}
