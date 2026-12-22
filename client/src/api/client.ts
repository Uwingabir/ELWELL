import type { BootstrapPayload, Lang } from '../types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data as T;
}

export const api = {
  bootstrap: (profileId?: string) =>
    request<BootstrapPayload>(`/api/bootstrap${profileId ? `?profileId=${encodeURIComponent(profileId)}` : ''}`),

  registerProfile: (body: Record<string, any>) =>
    request<{ profile: any }>('/api/profiles', { method: 'POST', body: JSON.stringify(body) }),

  saveAssessment: (id: string, body: Record<string, any>) =>
    request(`/api/profiles/${id}/assessment`, { method: 'PUT', body: JSON.stringify(body) }),

  generateMealPlan: (id: string, durationDays: number, customOpts: Record<string, any> = {}) =>
    request(`/api/profiles/${id}/meal-plans`, { method: 'POST', body: JSON.stringify({ durationDays, customOpts }) }),

  replaceMeal: (id: string, dayIndex: number, slotKey: string) =>
    request(`/api/profiles/${id}/meal-plans/replace-meal`, { method: 'POST', body: JSON.stringify({ dayIndex, slotKey }) }),

  getSubstitutions: (id: string, foodId: string, grams: number) =>
    request<{ substitutes: any[] }>(`/api/profiles/${id}/substitutions?foodId=${encodeURIComponent(foodId)}&grams=${grams}`),

  swapItem: (id: string, body: { dayIndex: number; mealId: string; itemIndex: number; newFoodId: string; grams: number }) =>
    request(`/api/profiles/${id}/meal-plans/swap-item`, { method: 'POST', body: JSON.stringify(body) }),

  askAssistant: (id: string, message: string, lang: Lang) =>
    request<{ reply: any; chatHistory: any[] }>(`/api/profiles/${id}/assistant`, { method: 'POST', body: JSON.stringify({ message, lang }) }),

  recordFollowUp: (id: string, body: Record<string, any>) =>
    request(`/api/profiles/${id}/followups`, { method: 'POST', body: JSON.stringify(body) }),

  setHydration: (id: string, cups: number) =>
    request(`/api/profiles/${id}/hydration`, { method: 'PATCH', body: JSON.stringify({ cups }) }),

  toggleHabit: (id: string, key: string) =>
    request(`/api/profiles/${id}/habits`, { method: 'PATCH', body: JSON.stringify({ key }) }),

  logActivity: (id: string, body: Record<string, any>) =>
    request(`/api/profiles/${id}/activities`, { method: 'POST', body: JSON.stringify(body) }),

  getShoppingList: (id: string, multiplier: number) =>
    request<{ items: any[]; totalRwf: number; daysCovered: number }>(`/api/profiles/${id}/shopping-list?multiplier=${multiplier}`),

  updateSettings: (id: string, body: Record<string, any>) =>
    request(`/api/profiles/${id}/settings`, { method: 'PATCH', body: JSON.stringify(body) }),

  proApprovePlan: (clientId: string) =>
    request(`/api/pro/clients/${clientId}/approve-plan`, { method: 'POST', body: JSON.stringify({}) }),

  proAddNote: (clientId: string, note: string) =>
    request(`/api/pro/clients/${clientId}/notes`, { method: 'POST', body: JSON.stringify({ note }) }),

  adminAddFood: (body: Record<string, any>) =>
    request('/api/admin/foods', { method: 'POST', body: JSON.stringify(body) }),

  resetDemo: () =>
    request('/api/admin/reset-demo', { method: 'POST' })
};
