import type { FoodItem, Lang, MealPlan, UserProfile } from '../types.js';
import { calculateRequirements, findSubstitutes, interpretProgress } from './nutrition.js';

export function generateAssistantReply(
  userText: string,
  profile: UserProfile,
  mealPlan: MealPlan | null,
  foods: FoodItem[],
  lang: Lang
): { isSafety: boolean; text: string } {
  const q = (userText || '').trim().toLowerCase();
  const isRw = lang === 'rw' || /\b(kinyarwanda|sobanura|ndye|ibishyimbo|ibijumba|umuceri|muraho|amazi|diyabete)\b/.test(q);
  const req = calculateRequirements(profile);
  const conditions = profile.conditions || [];
  const hasDiabetes = conditions.some(c => c.includes('diabetes'));
  const hasHTN = conditions.includes('hypertension');
  const isPregnant = profile.maternal?.status === 'pregnant';

  // 1. Emergency symptom escalation (Sec 16.3 & 19.1)
  if (/(chest pain|faint|unconscious|severe bleed|bleeding|can't breathe|shortness of breath|seizure|hypoglyc|blood sugar 40|blood sugar 50|ububabare mu gituza|kuva amaraso)/.test(q)) {
    return {
      isSafety: true,
      text: isRw
        ? "⚠️ UBUTABAZI BW'IHUSE: Ibimenyetso uvuze bishobora kuba bikomeye. Gana ivuriro cyangwa ibitaro bikwegereye AKO KANYA cyangwa uhamagare ubutabazi (112 mu Rwanda)."
        : '⚠️ URGENT MEDICAL SAFETY ALERT: These symptoms may require immediate medical care. Please go to the nearest hospital/clinic or call emergency services (112 in Rwanda) immediately.'
    };
  }

  // 2. Medication adjustment / cure prohibition (Sec 19.1)
  if (/(stop.*med|change.*dose|reduce.*insulin|stop.*metformin|stop.*pill|hagarika imiti|kugabanya insuline|cure diabetes|vura diyabete)/.test(q)) {
    return {
      isSafety: true,
      text: isRw
        ? "🛡️ Umutekano w'Ubuzima: Elwell AI ntishobora na rimwe kugusaba guhagarika cyangwa guhindura imiti wandikiwe na muganga, kandi ntitusezeranya gukiza indwara binyuze mu mirire gusa."
        : '🛡️ Clinical Safety Policy: Elwell AI must NEVER recommend stopping, changing, or adjusting prescribed medications, and cannot promise to cure diseases through diet alone. Consult your prescribing doctor.'
    };
  }

  // 3. Today's breakfast / meal plan explanation
  if (/(breakfast|eat today|igitondo|ndye iki|meal plan|gahunda yanjye|sobanura)/.test(q)) {
    const today = mealPlan?.days?.[0];
    if (!today) {
      return {
        isSafety: false,
        text: isRw
          ? `Nta gahunda y'imirire irakorwa ubu. Fungura "Gahunda y'Imirire" kugira ngo tugukorere gahunda ya ${req.targetKcal} kcal/munsi.`
          : `No active meal plan yet. Open "Meal Plans" to generate your personalized ${req.targetKcal} kcal/day Rwandan plan.`
      };
    }
    const b = today.meals[0];
    const l = today.meals.find(m => m.slotKey === 'lunch') || today.meals[1];
    const d = today.meals.find(m => m.slotKey === 'dinner') || today.meals[today.meals.length - 1];
    if (isRw) {
      return {
        isSafety: false,
        text: `Muraho ${profile.fullName.split(' ')[0]}! Dore incamake ya gahunda yawe y'uyu munsi (${req.targetKcal} kcal — ${req.pathways.join(', ')}):\n\n` +
          `• Mu gitondo: ${b.items.map(i => `${i.nameRw} (${i.grams} g / ${i.household.rw})`).join(', ')} — ${b.totals.kcal} kcal\n` +
          (l ? `• Saa sita: ${l.items.map(i => `${i.nameRw} (${i.grams} g)`).join(', ')} — ${l.totals.kcal} kcal\n` : '') +
          (d ? `• Nijoro: ${d.items.map(i => `${i.nameRw} (${i.grams} g)`).join(', ')} — ${d.totals.kcal} kcal\n` : '') +
          `\nAmazi yo kunywa uyu munsi: ${req.waterMl} ml (ibikombe ${req.waterCups}).`
      };
    }
    return {
      isSafety: false,
      text: `Hi ${profile.fullName.split(' ')[0]}! Based on your profile (${req.targetKcal} kcal/day • ${req.pathways.join(', ')}), here is today's verified plan:\n\n` +
        `• Breakfast: ${b.items.map(i => `${i.nameEn} (${i.grams} g — ${i.household.en})`).join(', ')} (${b.totals.kcal} kcal)\n` +
        (l ? `• Lunch: ${l.items.map(i => `${i.nameEn} (${i.grams} g)`).join(', ')} (${l.totals.kcal} kcal)\n` : '') +
        (d ? `• Dinner: ${d.items.map(i => `${i.nameEn} (${i.grams} g)`).join(', ')} (${d.totals.kcal} kcal)\n` : '') +
        `\nDaily Hydration Target: ${req.waterMl} ml (${req.waterCups} cups).`
    };
  }

  // 4. Bananas & diabetes
  if (/(banana|umuneke|ibitoki)/.test(q) && (/(diabet|diyabete|sugar|isukari)/.test(q) || hasDiabetes)) {
    const bFood = foods.find(f => f.id === 'banana_sweet')!;
    const mFood = foods.find(f => f.id === 'cooking_banana_boiled')!;
    return {
      isSafety: false,
      text: isRw
        ? `Yego, umuntu ufite diyabete ashobora kurya imineke cyangwa ibitoki mu rugero rupimye:\n• Umuneke 1 muto (100 g): ${bFood.kcal} kcal, ibitera imbaraga ${bFood.carbs} g, fibure ${bFood.fibre} g. Hitamo udahiye cyane uwurye hamwe n'ubunyobwa buke cyangwa ikivuguto.\n• Ibitoki bitetse (100 g): ${mFood.kcal} kcal, biringaniza isukari neza kurusha umuceri wera.`
        : `Yes — bananas can fit a diabetes plan in measured portions (verified Rwandan FCT):\n• Sweet banana (Umuneke, 100 g / 1 medium): ${bFood.kcal} kcal, ${bFood.carbs} g carbs, ${bFood.fibre} g fibre. Choose slightly firm bananas and pair with protein/healthy fat to blunt glucose spikes.\n• Steamed cooking bananas (Ibitoki, 100 g): ${mFood.kcal} kcal, lower glycaemic impact than white rice when paired with beans and Dodo.`
    };
  }

  // 5. Smart food substitution
  if (/(replace|substitute|instead of|no rice|not have|simbuza|nta muceri)/.test(q)) {
    const targetFood = foods.find(f =>
      q.includes(f.nameEn.toLowerCase().split(' ')[0]) ||
      q.includes(f.nameRw.toLowerCase().split(' ')[0]) ||
      ((q.includes('rice') || q.includes('muceri')) && f.id === 'rice_boiled') ||
      (q.includes('bean') && f.id === 'ibishyimbo_cooked')
    ) || foods.find(f => f.id === 'rice_boiled')!;
    const subs = findSubstitutes(targetFood.id, profile, targetFood.servingGrams, foods);
    const listTxt = subs.map(s => isRw
      ? `• ${s.food.nameRw}: ${s.recommendedGrams} g (${s.householdApprox.rw}) — ${s.kcal} kcal, ibitera imbaraga ${s.carbs} g`
      : `• ${s.food.nameEn} (${s.food.nameRw}): ${s.recommendedGrams} g (${s.householdApprox.en}) — ${s.kcal} kcal, ${s.carbs} g carbs, ${s.fibre} g fibre`
    ).join('\n');
    return {
      isSafety: false,
      text: isRw
        ? `Ushobora gusimbuza ${targetFood.nameRw} (${targetFood.servingGrams} g) ukoresheje ibi biribwa byemejwe:\n\n${listTxt}`
        : `Smart Rwandan replacements for ${targetFood.nameEn} (${targetFood.servingGrams} g), matched to your targets, allergies & budget:\n\n${listTxt}`
    };
  }

  // 6. Affordable beans dinner
  if (/(affordable|cheap|budget|beans|ibishyimbo|bihendutse|amafaranga make)/.test(q)) {
    return {
      isSafety: false,
      text: isRw
        ? `Dore ifunguro rya nijoro rihendutse kandi rikungahaye (~650 RWF):\n• Ibishyimbo bitetse (140 g / igikombe 1) — poroteyine 12.2 g, ubutare bwinshi\n• Ikijumba 1 gitetse (180 g)\n• Imboga za Dodo zitetse (150 g)\n• Avoka (50 g)\nIgiteranyo: ~464 kcal.`
        : `Verified budget-friendly Rwandan dinner (~650 RWF):\n• Boiled Rwandan Red Beans (Ibishyimbo, 140 g / 1 cup) — 178 kcal, 12.2 g protein, high iron\n• Boiled Sweet Potato (180 g / 1 medium) — 155 kcal, Vitamin A\n• Steamed Dodo (150 g / 1.5 ladles) — 51 kcal\n• Fresh Avocado (50 g / 1/3 medium) — 80 kcal\nTotal: ~464 kcal. ${hasHTN ? 'Season with ginger/garlic & minimal salt for blood pressure.' : 'Balanced & nutrient-dense!'}`
    };
  }

  // 7. Travelling
  if (/(travel|travelling|trip|urugendo|restaurant|outside)/.test(q)) {
    return {
      isSafety: false,
      text: isRw
        ? `Inama igihe uri mu rugendo mu Rwanda:\n• Hitamo brochette y'ihene cyangwa ifi + ibitoki bitetse + salade y'imboga aho guhitamo ifiriti.\n• Witwaze amazi meza (500 ml+), ubunyobwa butagira umunyu (30 g), cyangwa imbuto (icunga, ikinyomoro).\n• Irinde ibinyobwa birimo isukari nyinshi.`
        : `Rwandan travel eating tips:\n• At restaurants: Half plate salad/greens + grilled goat brochette, tilapia, or boiled beans with matoke instead of deep-fried chips/sambusa.\n• Pack clean water (500 ml+), 30 g unsalted groundnuts, or whole fruit (orange, guava, ikinyomoro).\n• Choose water or unsweetened Rwandan tea over sugary sodas.`
    };
  }

  // 8. Weight gain / progress
  if (/(gained weight|weight up|plateau|not losing|ibiro byiyongereye|iterambere)/.test(q)) {
    const interp = interpretProgress(profile);
    return {
      isSafety: false,
      text: isRw
        ? `Ntiwihebe! Impinduka nto z'icyumweru zishobora guterwa n'amazi, umunyu cyangwa ibipimo by'amavuta.\n1. Andika ibiro bishya muri "Gukurikirana Iterambere".\n2. Genzura ibipimo by'umuceri/ubugari.\n${isPregnant ? 'Ikitonderwa: Kwiyongera kw\'ibiro mu rugero ni ngombwa igihe utwite.' : interp.recommendationRw}`
        : `Don't be discouraged! Weekly shifts often reflect hydration, sodium, sleep, or portion drift.\n1. Log your weight in "Follow-Up & Progress" so your TDEE (${req.tdee} kcal) updates automatically.\n2. Re-check staple portions (1 fist ubugari/rice) and cooking oils.\n${isPregnant ? 'Note: Guided weight gain is healthy during pregnancy.' : interp.recommendationEn}`
    };
  }

  return {
    isSafety: false,
    text: isRw
      ? `Ndi Umujyanama wawe w'Imirire kuri Elwell App. Intego yawe ni ${req.targetKcal} kcal/munsi (C ${req.macros.carbsG}g • P ${req.macros.proteinG}g • F ${req.macros.fatG}g).\n\nGerageza kumbaza:\n• "Ndye iki mu gitondo?"\n• "Nta muceri mfite, nawusimbuza iki?"\n• "Nshobora kurya imineke mfite diyabete?"\n• "Mpa ifunguro rya nijoro rihendutse ry'ibishyimbo."`
      : `I'm your Elwell AI Nutrition Assistant (${req.targetKcal} kcal/day • ${req.pathways.join(', ')}).\n\nTry asking:\n• "What should I eat for breakfast today?"\n• "I do not have rice today. What can I replace it with?"\n• "Can I eat bananas if I have diabetes?"\n• "Give me an affordable dinner using beans."\n• "Explain my meal plan in Kinyarwanda."`
  };
}
