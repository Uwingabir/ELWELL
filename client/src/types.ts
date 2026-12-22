export type Lang = 'en' | 'rw';
export type Role = 'user' | 'professional' | 'admin';
export type UnitMode = 'both' | 'grams' | 'household';

export interface BootstrapPayload {
  meta: { engineVersion: string; protocolVersion: string; foodDbVersion: string };
  activeProfile: any;
  profiles: any[];
  requirements: any;
  activePlan: any;
  plansCount: number;
  progress: any;
  exerciseSchedule: any;
  foods: any[];
  education: { articles: any[]; quiz: any[] };
  auditLogs: any[];
  subscriptionConfig: { freePriceRwf: number; premiumMonthlyRwf: number; proConsultRwf: number };
}
