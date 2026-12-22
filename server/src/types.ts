export type Lang = 'en' | 'rw';
export type Role = 'user' | 'professional' | 'admin';
export type UnitMode = 'both' | 'grams' | 'household';
export type CostTier = 'very_limited' | 'low' | 'moderate' | 'flexible';

export interface Medication {
  name: string;
  dosage?: string;
  frequency?: string;
  reason?: string;
  prescribed?: boolean;
}

export interface MaternalInfo {
  status: 'not_pregnant' | 'pregnant' | 'breastfeeding' | 'planning' | 'postpartum';
  gestationalWeek?: number | null;
  prePregnancyWeightKg?: number | null;
  multiplePregnancy?: boolean;
  gdm?: boolean;
  preeclampsia?: boolean;
}

export interface AnthropometricRecord {
  date: string;
  weightKg: number;
  heightCm: number;
  waistCm?: number | null;
  source: string;
}

export interface FollowUpRecord {
  date: string;
  weightKg: number;
  waistCm?: number | null;
  bpSys?: number | null;
  bpDia?: number | null;
  glucose?: number | null;
  glucoseType?: string | null;
  adherencePct: number;
  waterCups?: number;
  sleepHours?: number;
  energy?: string;
  digestive?: string;
  notes?: string;
}

export interface ActivityLog {
  date: string;
  type: string;
  durationMin: number;
  intensity: string;
  steps?: number;
  feedback?: string;
}

export interface ProfessionalNote {
  date: string;
  author: string;
  note: string;
}

export interface ChatMessage {
  role: 'user' | 'ai';
  text: string;
  isSafety?: boolean;
  ts?: string;
}

export interface UserProfile {
  id: string;
  version: number;
  fullName: string;
  email: string;
  phone: string;
  dob: string;
  sex: 'female' | 'male';
  preferredLang: Lang;
  country: string;
  district: string;
  occupation?: string;
  householdContext?: string;
  tier: string;
  verifiedContact: boolean;
  heightCm: number;
  weightKg: number;
  initialWeightKg: number;
  waistCm?: number | null;
  hipCm?: number | null;
  ckdStage?: number | null;
  egfr?: number | null;
  conditions: string[];
  medications: Medication[];
  maternal: MaternalInfo;
  activityLevel: 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' | 'extremely_active';
  sleepHours: number;
  jointProblems: boolean;
  mealsPerDay: number;
  dietPattern: 'omnivore' | 'vegetarian' | 'vegan';
  allergies: string[];
  favourites: string[];
  dislikes: string[];
  budgetTier: CostTier;
  cooksAtHome: boolean;
  hasFridge: boolean;
  preferredMarket?: string;
  goals: {
    primary: string;
    secondary?: string[];
    targetWeightKg?: number | null;
    timeframeWeeks?: number;
    reason?: string;
  };
  consent: {
    dataProcessing: boolean;
    shareWithDietitian: boolean;
    aiPersonalization: boolean;
    updatedAt?: string;
  };
  notifications: {
    breakfast: string;
    lunch: string;
    dinner: string;
    waterEvery2h?: boolean;
    exercise?: boolean;
    followupIntervalWeeks: number;
  };
  anthropometricHistory: AnthropometricRecord[];
  followUps: FollowUpRecord[];
  nextFollowUpDate: string;
  hydrationTodayCups: number;
  habitsToday: Record<string, boolean>;
  activityLogs: ActivityLog[];
  professionalNotes: ProfessionalNote[];
  chatHistory: ChatMessage[];
}

export interface FoodItem {
  id: string;
  nameEn: string;
  nameRw: string;
  scientific: string;
  category: string;
  prep: string;
  state: 'raw' | 'cooked';
  servingGrams: number;
  householdEn: string;
  householdRw: string;
  kcal: number;
  carbs: number;
  protein: number;
  fat: number;
  satFat: number;
  fibre: number;
  sugars: number;
  sodium: number;
  potassium: number;
  calcium: number;
  iron: number;
  zinc: number;
  vitamins: string;
  costTier: CostTier;
  priceRwfPerKg: number;
  allergens: string[];
  tags: string[];
  mealSlots: string[];
  gi: 'low' | 'medium' | 'high';
  dashFriendly: boolean;
  recipeBreakdown?: string;
  source: string;
  verified: boolean;
}

export interface SafetyFlag {
  severity: 'high' | 'warning';
  code: string;
  titleEn: string;
  titleRw: string;
  msgEn: string;
  msgRw: string;
}

export interface NutrientTotals {
  kcal: number;
  carbs: number;
  protein: number;
  fat: number;
  fibre: number;
  sodium: number;
  potassium: number;
  iron: number;
  calcium: number;
  costRwf: number;
}

export interface MealFoodPortion {
  foodId: string;
  nameEn: string;
  nameRw: string;
  category: string;
  grams: number;
  household: { en: string; rw: string };
  kcal: number;
  carbs: number;
  protein: number;
  fat: number;
  fibre: number;
  sodium: number;
  potassium: number;
  iron: number;
  calcium: number;
  costRwf: number;
}

export interface MealEntry {
  id: string;
  slotKey: string;
  titleEn: string;
  titleRw: string;
  items: MealFoodPortion[];
  totals: NutrientTotals;
  prepEn: string;
  prepRw: string;
  benefitEn: string;
  benefitRw: string;
}

export interface DayPlan {
  dayNumber: number;
  dayOfWeekIndex: number;
  earlyMorningEn: string;
  earlyMorningRw: string;
  meals: MealEntry[];
  totals: NutrientTotals;
}

export interface CustomPlanOptions {
  moreAffordable?: boolean;
  vegetarianOnly?: boolean;
  quickCook?: boolean;
  excludeText?: string;
  homeIngredients?: string[];
}

export interface MealPlan {
  id: string;
  generatedAt: string;
  durationDays: number;
  profileVersion: number;
  engineVersion: string;
  foodDbVersion: string;
  protocolVersion: string;
  safetyChecked: boolean;
  safetyFlagsCount: number;
  reviewedByPro: boolean;
  reviewerName: string | null;
  reviewedAt?: string;
  reviewNote: string | null;
  customOpts: CustomPlanOptions;
  days: DayPlan[];
}

export interface AuditLog {
  ts: string;
  actor: string;
  action: string;
  target: string;
  status: string;
}
