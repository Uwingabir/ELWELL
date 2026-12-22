import React, { useEffect, useRef, useState } from 'react';
import type { BootstrapPayload, Lang, UnitMode } from '../types';
import { TRANSLATIONS, tr } from '../i18n/translations';
import { MealCard, ProgressBar } from '../components/Shared';

/* ==========================================================================
   1. DASHBOARD PAGE
   ========================================================================== */
export function DashboardPage({
  data, lang, unitMode, onNavigate, onQuickWater, onOpenSwap
}: {
  data: BootstrapPayload; lang: Lang; unitMode: UnitMode;
  onNavigate: (v: string) => void;
  onQuickWater: () => void;
  onOpenSwap: (d: number, m: string, i: number, f: string, g: number) => void;
}) {
  const { activeProfile: p, requirements: req, activePlan: plan, progress: interp } = data;
  const today = plan?.days?.[0];
  const weightDelta = +(p.weightKg - p.initialWeightKg).toFixed(1);

  return (
    <>
      <section className="hero-banner">
        <div>
          <div className="hero-eyebrow">🌿 {req.pathways.join(' • ')}</div>
          <h2 className="hero-title">{tr(lang, 'welcomeBack')}, {p.fullName.split(' ')[0]}!</h2>
          <p className="hero-desc">{lang === 'rw' ? req.energyNoteRw : req.energyNoteEn}</p>
          <div className="hero-actions">
            <button className="btn btn-gold" onClick={() => onNavigate('meal-plans')}>🍽️ {tr(lang, 'viewFullPlan')}</button>
            <button className="btn btn-ghost" onClick={() => onNavigate('assistant')}>💬 {tr(lang, 'askAiBtn')}</button>
            <button className="btn btn-ghost" onClick={() => onNavigate('followup')}>📈 {tr(lang, 'logFollowup')}</button>
            <button className="btn btn-ghost" onClick={() => onNavigate('assessment')}>🩺 {tr(lang, 'updateAssessment')}</button>
          </div>
        </div>
        <div className="hero-score-card">
          <div className="hero-score-val">{req.targetKcal}</div>
          <div className="hero-score-label">{tr(lang, 'dailyTarget')}</div>
          <div style={{ marginTop: 10, display: 'flex', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span className="badge badge-gold">C {req.macros.carbsG}g</span>
            <span className="badge badge-emerald">P {req.macros.proteinG}g</span>
            <span className="badge badge-teal">F {req.macros.fatG}g</span>
          </div>
        </div>
      </section>

      <div className="grid grid-4" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-top"><span className="stat-label">{tr(lang, 'currentWeight')}</span><span className="stat-icon">⚖️</span></div>
          <div className="stat-value">{p.weightKg} kg</div>
          <div className="stat-meta">
            <span>{tr(lang, 'initialWeight')}: {p.initialWeightKg} kg</span>
            <span className={`badge ${weightDelta <= 0 ? 'badge-emerald' : 'badge-gold'}`}>{weightDelta > 0 ? '+' : ''}{weightDelta} kg</span>
          </div>
        </div>

        <div className="stat-card gold">
          <div className="stat-top"><span className="stat-label">{tr(lang, 'currentBmi')}</span><span className="stat-icon">📊</span></div>
          <div className="stat-value">{req.bmi.value}</div>
          <div className="stat-meta"><span className={`badge badge-${req.bmi.badge}`}>{tr(lang, req.bmi.categoryKey)}</span></div>
        </div>

        <div className="stat-card teal">
          <div className="stat-top"><span className="stat-label">{tr(lang, 'waterToday')}</span><span className="stat-icon">💧</span></div>
          <div className="stat-value">{p.hydrationTodayCups} / {req.waterCups} {lang === 'rw' ? 'ibikombe' : 'cups'}</div>
          <div className="stat-meta">
            <span>{p.hydrationTodayCups * 250} / {req.waterMl} ml</span>
            <button className="btn btn-secondary btn-sm" onClick={onQuickWater} style={{ marginLeft: 'auto', padding: '3px 9px' }}>+1 💧</button>
          </div>
        </div>

        <div className="stat-card plum">
          <div className="stat-top"><span className="stat-label">{tr(lang, 'nextFollowup')}</span><span className="stat-icon">📅</span></div>
          <div className="stat-value" style={{ fontSize: '1.25rem' }}>{p.nextFollowUpDate}</div>
          <div className="stat-meta">{p.goals?.targetWeightKg ? `${tr(lang, 'targetWeight')}: ${p.goals.targetWeightKg} kg` : 'Every 2 weeks check-in'}</div>
        </div>
      </div>

      <div className="grid grid-2-1">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">🥗 {tr(lang, 'todayMeals')}</h3>
              <p className="card-subtitle">
                {plan?.reviewedByPro ? `✅ ${tr(lang, 'proReviewed')} (${plan.reviewerName})` : `🤖 ${tr(lang, 'aiGenerated')}`} &bull; DB {data.meta.foodDbVersion}
              </p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => onNavigate('meal-plans')}>{tr(lang, 'viewFullPlan')} &rarr;</button>
          </div>
          {today?.meals.slice(0, 3).map((m: any) => (
            <MealCard key={m.id} meal={m} dayIdx={0} lang={lang} unitMode={unitMode} compact onOpenSwap={onOpenSwap} />
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">🎯 {lang === 'rw' ? "Intego z'Umunsi" : 'Daily Nutrition Targets'}</h3>
              <span className="badge badge-emerald">BMR {req.bmr}</span>
            </div>
            {today && (
              <>
                <ProgressBar label={tr(lang, 'calories')} actual={today.totals.kcal} target={req.targetKcal} unit="kcal" />
                <ProgressBar label={tr(lang, 'carbs')} actual={today.totals.carbs} target={req.macros.carbsG} unit="g" colorClass="gold" />
                <ProgressBar label={tr(lang, 'protein')} actual={today.totals.protein} target={req.macros.proteinG} unit="g" />
                <ProgressBar label={tr(lang, 'fat')} actual={today.totals.fat} target={req.macros.fatG} unit="g" colorClass="teal" />
                <ProgressBar label={tr(lang, 'fibre')} actual={today.totals.fibre} target={req.macros.fibreG} unit="g" colorClass="plum" />
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 8 }}>
                  Sodium: {today.totals.sodium} mg (Cap {req.micros.sodiumLimitMg} mg) &bull; Iron: {today.totals.iron} mg &bull; Est. ~{today.totals.costRwf.toLocaleString()} RWF/day
                </p>
              </>
            )}
          </div>

          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 10 }}>✨ {lang === 'rw' ? "Incamake y'Iterambere" : 'Progress & Clinical Notes'}</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 10 }}>
              {lang === 'rw' ? interp.recommendationRw : interp.recommendationEn}
            </p>
            {req.safety.medNotes.length > 0 && (
              <div style={{ padding: '10px 12px', borderRadius: 12, background: 'var(--gold-50)', border: '1px solid #F2CC7E', fontSize: '0.8rem', color: '#7D4804', marginBottom: 10 }}>
                <strong>💊 Food-Medication Awareness:</strong>
                {req.safety.medNotes.map((n: any, idx: number) => <div key={idx} style={{ marginTop: 4 }}>• {lang === 'rw' ? n.rw : n.en}</div>)}
              </div>
            )}
            {p.professionalNotes?.length > 0 && (
              <div style={{ padding: '10px 12px', borderRadius: 12, background: 'var(--emerald-50)', border: '1px solid var(--emerald-400)', fontSize: '0.8rem', color: 'var(--emerald-900)' }}>
                <strong>🩺 {p.professionalNotes[p.professionalNotes.length - 1].author}:</strong>
                <div style={{ marginTop: 3 }}>{p.professionalNotes[p.professionalNotes.length - 1].note}</div>
              </div>
            )}
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 12 }}>ℹ️ {tr(lang, 'disclaimerShort')}</p>
          </div>
        </div>
      </div>
    </>
  );
}

/* ==========================================================================
   2. 6-STEP HEALTH & NUTRITION ASSESSMENT WIZARD
   ========================================================================== */
export function AssessmentPage({ data, lang, onSave }: { data: BootstrapPayload; lang: Lang; onSave: (payload: any) => Promise<void> }) {
  const p = data.activeProfile;
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    fullName: p.fullName, dob: p.dob, sex: p.sex, district: p.district,
    heightCm: p.heightCm, weightKg: p.weightKg, waistCm: p.waistCm || '', hipCm: p.hipCm || '',
    conditions: [...(p.conditions || [])],
    medicationsCsv: (p.medications || []).map((m: any) => m.name + (m.dosage ? ' ' + m.dosage : '')).join(', '),
    maternalStatus: p.maternal?.status || 'not_pregnant',
    gestationalWeek: p.maternal?.gestationalWeek || '',
    maternalGdm: !!p.maternal?.gdm,
    maternalPreeclampsia: !!p.maternal?.preeclampsia,
    activityLevel: p.activityLevel, mealsPerDay: p.mealsPerDay, sleepHours: p.sleepHours, jointProblems: !!p.jointProblems,
    budgetTier: p.budgetTier, dietPattern: p.dietPattern,
    allergies: [...(p.allergies || [])],
    dislikesCsv: (p.dislikes || []).join(', '),
    primaryGoal: p.goals?.primary || 'maintain_weight',
    targetWeightKg: p.goals?.targetWeightKg || '',
    timeframeWeeks: p.goals?.timeframeWeeks || 16
  });

  const steps = lang === 'rw'
    ? ['Umwirondoro', 'Indwara & Imiti', 'Umubyeyi Utwite', 'Imibereho', 'Ibiribwa & Ubushobozi', "Intego z'Ubuzima"]
    : ['Personal & Body', 'Health & Meds', 'Maternal Care', 'Lifestyle', 'Food & Budget', 'Health Goals'];

  const conditionOptions = [
    ['type1_diabetes', 'Type 1 Diabetes'], ['type2_diabetes', 'Type 2 Diabetes'], ['prediabetes', 'Prediabetes'],
    ['gestational_diabetes', 'Gestational Diabetes'], ['hypertension', 'Hypertension (High BP)'], ['high_ldl', 'High LDL Cholesterol'],
    ['high_triglycerides', 'High Triglycerides'], ['heart_failure', 'Heart Failure'], ['coronary_artery_disease', 'Coronary Artery Disease'],
    ['gastritis', 'Gastritis / GERD'], ['ibs', 'IBS'], ['coeliac', 'Coeliac / Gluten Intolerance'],
    ['ckd', 'Chronic Kidney Disease (CKD)'], ['fatty_liver', 'Fatty Liver'], ['anaemia', 'Anaemia'], ['osteoporosis', 'Osteoporosis']
  ];
  const allergyOptions = ['milk', 'eggs', 'fish', 'peanuts', 'soy', 'wheat'];

  const toggleArr = (field: 'conditions' | 'allergies', val: string) => {
    setForm(prev => ({
      ...prev,
      [field]: prev[field].includes(val) ? prev[field].filter(x => x !== val) : [...prev[field], val]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({
      fullName: form.fullName, dob: form.dob, sex: form.sex, district: form.district,
      heightCm: Number(form.heightCm), weightKg: Number(form.weightKg),
      waistCm: form.waistCm ? Number(form.waistCm) : null, hipCm: form.hipCm ? Number(form.hipCm) : null,
      conditions: form.conditions, allergies: form.allergies,
      medications: form.medicationsCsv.split(',').map((s: string) => s.trim()).filter(Boolean).map((name: string) => ({ name, prescribed: true })),
      maternal: {
        status: form.maternalStatus,
        gestationalWeek: form.gestationalWeek ? Number(form.gestationalWeek) : null,
        gdm: form.maternalGdm, preeclampsia: form.maternalPreeclampsia
      },
      activityLevel: form.activityLevel, mealsPerDay: Number(form.mealsPerDay),
      sleepHours: Number(form.sleepHours), jointProblems: form.jointProblems,
      budgetTier: form.budgetTier, dietPattern: form.dietPattern,
      dislikes: form.dislikesCsv.split(',').map((s: string) => s.trim()).filter(Boolean),
      goals: {
        primary: form.primaryGoal,
        targetWeightKg: form.targetWeightKg ? Number(form.targetWeightKg) : null,
        timeframeWeeks: Number(form.timeframeWeeks)
      }
    });
  };

  return (
    <>
      <div className="wizard-steps">
        {steps.map((s, idx) => (
          <div key={idx} className={`wizard-step ${idx === step ? 'active' : (idx < step ? 'done' : '')}`} onClick={() => setStep(idx)}>
            <span className="step-num">{idx < step ? '✓' : idx + 1}</span>
            <span>{s}</span>
          </div>
        ))}
      </div>

      <form className="card" onSubmit={handleSubmit}>
        {step === 0 && (
          <div className="form-grid">
            <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} required /></div>
            <div className="form-group"><label className="form-label">Date of Birth</label><input className="form-input" type="date" value={form.dob} onChange={e => setForm({ ...form, dob: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Sex (for calculation)</label>
              <select className="form-select" value={form.sex} onChange={e => setForm({ ...form, sex: e.target.value })}>
                <option value="female">Female / Umugore</option><option value="male">Male / Umugabo</option>
              </select>
            </div>
            <div className="form-group"><label className="form-label">District (Rwanda)</label><input className="form-input" value={form.district} onChange={e => setForm({ ...form, district: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Height (cm)</label><input className="form-input" type="number" value={form.heightCm} onChange={e => setForm({ ...form, heightCm: Number(e.target.value) })} /></div>
            <div className="form-group"><label className="form-label">Current Weight (kg)</label><input className="form-input" type="number" step="0.1" value={form.weightKg} onChange={e => setForm({ ...form, weightKg: Number(e.target.value) })} /></div>
            <div className="form-group"><label className="form-label">Waist (cm, optional)</label><input className="form-input" type="number" value={form.waistCm} onChange={e => setForm({ ...form, waistCm: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Hip (cm, optional)</label><input className="form-input" type="number" value={form.hipCm} onChange={e => setForm({ ...form, hipCm: e.target.value })} /></div>
          </div>
        )}

        {step === 1 && (
          <>
            <div className="check-grid" style={{ marginBottom: 16 }}>
              {conditionOptions.map(([id, label]) => (
                <label key={id} className={`check-card ${form.conditions.includes(id) ? 'checked' : ''}`}>
                  <input type="checkbox" checked={form.conditions.includes(id)} onChange={() => toggleArr('conditions', id)} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
            <div className="form-group">
              <label className="form-label">Current Medications (comma-separated, e.g. Metformin 500mg, Amlodipine 5mg)</label>
              <input className="form-input" value={form.medicationsCsv} onChange={e => setForm({ ...form, medicationsCsv: e.target.value })} />
            </div>
          </>
        )}

        {step === 2 && (
          <div className="form-grid">
            <div className="form-group"><label className="form-label">Maternal Status</label>
              <select className="form-select" value={form.maternalStatus} onChange={e => setForm({ ...form, maternalStatus: e.target.value })}>
                <option value="not_pregnant">Not pregnant</option><option value="pregnant">Pregnant</option>
                <option value="breastfeeding">Breastfeeding</option><option value="planning">Planning pregnancy</option><option value="postpartum">Postpartum</option>
              </select>
            </div>
            <div className="form-group"><label className="form-label">Gestational Week</label><input className="form-input" type="number" value={form.gestationalWeek} onChange={e => setForm({ ...form, gestationalWeek: e.target.value })} /></div>
            <label className={`check-card ${form.maternalGdm ? 'checked' : ''}`}><input type="checkbox" checked={form.maternalGdm} onChange={e => setForm({ ...form, maternalGdm: e.target.checked })} /><span>Gestational Diabetes (GDM)</span></label>
            <label className={`check-card ${form.maternalPreeclampsia ? 'checked' : ''}`}><input type="checkbox" checked={form.maternalPreeclampsia} onChange={e => setForm({ ...form, maternalPreeclampsia: e.target.checked })} /><span>Hypertension / Pre-eclampsia History</span></label>
          </div>
        )}

        {step === 3 && (
          <div className="form-grid">
            <div className="form-group"><label className="form-label">Activity Level</label>
              <select className="form-select" value={form.activityLevel} onChange={e => setForm({ ...form, activityLevel: e.target.value })}>
                <option value="sedentary">1. Sedentary</option><option value="lightly_active">2. Lightly active</option>
                <option value="moderately_active">3. Moderately active</option><option value="very_active">4. Very active</option><option value="extremely_active">5. Extremely active</option>
              </select>
            </div>
            <div className="form-group"><label className="form-label">Meals Per Day</label>
              <select className="form-select" value={form.mealsPerDay} onChange={e => setForm({ ...form, mealsPerDay: Number(e.target.value) })}>
                <option value={3}>3 meals</option><option value={4}>4 eating occasions</option><option value={5}>5 eating occasions</option>
              </select>
            </div>
            <div className="form-group"><label className="form-label">Sleep Hours / Night</label><input className="form-input" type="number" step="0.5" value={form.sleepHours} onChange={e => setForm({ ...form, sleepHours: Number(e.target.value) })} /></div>
            <label className={`check-card ${form.jointProblems ? 'checked' : ''}`} style={{ marginTop: 22 }}><input type="checkbox" checked={form.jointProblems} onChange={e => setForm({ ...form, jointProblems: e.target.checked })} /><span>Joint pain or mobility limitations</span></label>
          </div>
        )}

        {step === 4 && (
          <div className="form-grid">
            <div className="form-group"><label className="form-label">Household Food Budget</label>
              <select className="form-select" value={form.budgetTier} onChange={e => setForm({ ...form, budgetTier: e.target.value })}>
                <option value="very_limited">Very Limited</option><option value="low">Low</option>
                <option value="moderate">Moderate</option><option value="flexible">Flexible</option>
              </select>
            </div>
            <div className="form-group"><label className="form-label">Dietary Pattern</label>
              <select className="form-select" value={form.dietPattern} onChange={e => setForm({ ...form, dietPattern: e.target.value })}>
                <option value="omnivore">Omnivore</option><option value="vegetarian">Vegetarian</option><option value="vegan">Vegan</option>
              </select>
            </div>
            <div className="form-group full">
              <label className="form-label">Food Allergies</label>
              <div className="check-grid">
                {allergyOptions.map(a => (
                  <label key={a} className={`check-card ${form.allergies.includes(a) ? 'checked' : ''}`}>
                    <input type="checkbox" checked={form.allergies.includes(a)} onChange={() => toggleArr('allergies', a)} />
                    <span style={{ textTransform: 'capitalize' }}>{a}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="form-group full"><label className="form-label">Foods Disliked (comma-separated)</label><input className="form-input" value={form.dislikesCsv} onChange={e => setForm({ ...form, dislikesCsv: e.target.value })} /></div>
          </div>
        )}

        {step === 5 && (
          <div className="form-grid">
            <div className="form-group full"><label className="form-label">Primary Health Goal</label>
              <select className="form-select" value={form.primaryGoal} onChange={e => setForm({ ...form, primaryGoal: e.target.value })}>
                <option value="lose_weight">Lose weight safely</option>
                <option value="gain_weight">Gain healthy weight</option>
                <option value="maintain_weight">Maintain current weight</option>
                <option value="reduce_abdominal_fat">Reduce abdominal fat</option>
                <option value="improve_blood_glucose">Improve blood glucose management</option>
                <option value="support_blood_pressure">Support healthy blood pressure</option>
                <option value="improve_cholesterol">Improve cholesterol &amp; heart health</option>
                <option value="healthy_pregnancy">Support healthy pregnancy</option>
                <option value="breastfeeding_nutrition">Support breastfeeding nutrition</option>
                <option value="muscle_development">Fitness &amp; muscle development</option>
                <option value="healthy_ageing">Healthy ageing</option>
              </select>
            </div>
            <div className="form-group"><label className="form-label">Target Weight (kg)</label><input className="form-input" type="number" step="0.5" value={form.targetWeightKg} onChange={e => setForm({ ...form, targetWeightKg: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Timeframe (Weeks)</label><input className="form-input" type="number" value={form.timeframeWeeks} onChange={e => setForm({ ...form, timeframeWeeks: Number(e.target.value) })} /></div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 22, paddingTop: 16, borderTop: '1px solid var(--border-soft)' }}>
          <button type="button" className="btn btn-secondary" disabled={step === 0} onClick={() => setStep(s => Math.max(0, s - 1))}>&larr; Previous</button>
          <div style={{ display: 'flex', gap: 10 }}>
            {step < 5 && <button type="button" className="btn btn-primary" onClick={() => setStep(s => Math.min(5, s + 1))}>Next &rarr;</button>}
            <button type="submit" className="btn btn-gold">✅ Save Assessment &amp; Recalculate Plan</button>
          </div>
        </div>
      </form>
    </>
  );
}

/* ==========================================================================
   3. MEAL PLANS PAGE
   ========================================================================== */
export function MealPlansPage({
  data, lang, unitMode, onGenerate, onReplaceMeal, onOpenSwap, onPrint
}: {
  data: BootstrapPayload; lang: Lang; unitMode: UnitMode;
  onGenerate: (days: number, opts?: any) => void;
  onReplaceMeal: (dayIdx: number, slot: string) => void;
  onOpenSwap: (d: number, m: string, i: number, f: string, g: number) => void;
  onPrint: (type: string) => void;
}) {
  const { requirements: req, activePlan: plan } = data;
  const [dayIdx, setDayIdx] = useState(0);
  const safeDayIdx = Math.min((plan?.days?.length || 1) - 1, dayIdx);
  const currentDay = plan?.days?.[safeDayIdx];
  const dayNames = TRANSLATIONS[lang].days as string[];

  if (req.safety.blockAutomatedPlan) {
    return (
      <div className="card" style={{ border: '2px solid var(--coral-500)', background: 'var(--coral-50)' }}>
        <h3 className="card-title" style={{ color: 'var(--coral-700)' }}>🛡️ Clinical Safety Review Required</h3>
        <p style={{ margin: '10px 0', color: 'var(--coral-700)' }}>Automated meal planning is paused until clinical parameters are confirmed by a healthcare professional.</p>
        {req.safety.flags.map((f: any, i: number) => <div key={i}><strong>• {lang === 'rw' ? f.titleRw : f.titleEn}:</strong> {lang === 'rw' ? f.msgRw : f.msgEn}</div>)}
      </div>
    );
  }

  return (
    <>
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-header" style={{ marginBottom: 12 }}>
          <div>
            <h3 className="card-title">📅 {lang === 'rw' ? "Gahunda y'Imirire yawe" : 'Meal Plan Generator & Customizer'}</h3>
            <p className="card-subtitle">
              {plan ? `${plan.durationDays}-day plan • Profile v${plan.profileVersion} • ${plan.engineVersion} • ${plan.reviewedByPro ? '✅ ' + tr(lang, 'proReviewed') : '🤖 ' + tr(lang, 'aiGenerated')}` : ''}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[1, 3, 7, 14, 30].map(d => (
              <button key={d} className={`btn ${plan?.durationDays === d ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => { setDayIdx(0); onGenerate(d); }}>
                {d} {lang === 'rw' ? 'Iminsi' : (d === 1 ? 'Day' : 'Days')}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--border-soft)' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>Quick Customize:</span>
          <button className="btn btn-secondary btn-sm" onClick={() => onGenerate(plan?.durationDays || 7, { moreAffordable: true })}>💰 More Affordable</button>
          <button className="btn btn-secondary btn-sm" onClick={() => onGenerate(plan?.durationDays || 7, { vegetarianOnly: true })}>🥬 Vegetarian</button>
          <button className="btn btn-secondary btn-sm" onClick={() => onGenerate(plan?.durationDays || 7, { quickCook: true })}>⚡ Less Cooking Time</button>
          <button className="btn btn-secondary btn-sm" onClick={() => {
            const v = prompt('Enter foods you have at home (comma-separated):', 'beans, sweet potato, dodo');
            if (v) onGenerate(plan?.durationDays || 7, { homeIngredients: v.split(',').map(s => s.trim().toLowerCase()).filter(Boolean) });
          }}>🏠 Foods at Home</button>
          <button className="btn btn-secondary btn-sm" onClick={() => {
            const v = prompt('Exclude an ingredient (e.g. rice, fish, eggs):', 'rice');
            if (v) onGenerate(plan?.durationDays || 7, { excludeText: v });
          }}>🚫 Exclude Ingredient</button>
          <button className="btn btn-gold btn-sm" style={{ marginLeft: 'auto' }} onClick={() => onPrint('mealplan')}>🖨️ PDF</button>
        </div>
      </div>

      {plan && currentDay && (
        <>
          <div className="tab-strip">
            {plan.days.slice(0, 14).map((d: any, i: number) => (
              <button key={i} className={`tab-btn ${i === safeDayIdx ? 'active' : ''}`} onClick={() => setDayIdx(i)}>
                {plan.durationDays === 7 ? dayNames[i % 7] : `Day ${d.dayNumber}`}
              </button>
            ))}
          </div>

          <div className="grid grid-2-1">
            <div>
              <div style={{ padding: '12px 16px', borderRadius: 14, background: 'var(--teal-50)', border: '1px solid #B5E6F2', color: 'var(--teal-700)', fontSize: '0.84rem', fontWeight: 600, marginBottom: 14 }}>
                🌅 <strong>Early Morning:</strong> {lang === 'rw' ? currentDay.earlyMorningRw : currentDay.earlyMorningEn}
              </div>
              {currentDay.meals.map((m: any) => (
                <MealCard key={m.id} meal={m} dayIdx={safeDayIdx} lang={lang} unitMode={unitMode} onReplaceMeal={onReplaceMeal} onOpenSwap={onOpenSwap} />
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="card">
                <h3 className="card-title" style={{ marginBottom: 14 }}>📊 Daily Nutritional Summary</h3>
                <ProgressBar label={tr(lang, 'calories')} actual={currentDay.totals.kcal} target={req.targetKcal} unit="kcal" />
                <ProgressBar label={tr(lang, 'carbs')} actual={currentDay.totals.carbs} target={req.macros.carbsG} unit="g" colorClass="gold" />
                <ProgressBar label={tr(lang, 'protein')} actual={currentDay.totals.protein} target={req.macros.proteinG} unit="g" />
                <ProgressBar label={tr(lang, 'fat')} actual={currentDay.totals.fat} target={req.macros.fatG} unit="g" colorClass="teal" />
                <ProgressBar label={tr(lang, 'fibre')} actual={currentDay.totals.fibre} target={req.macros.fibreG} unit="g" colorClass="plum" />
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border-soft)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: '0.8rem' }}>
                  <div><strong>Sodium:</strong> {currentDay.totals.sodium} mg</div>
                  <div><strong>Potassium:</strong> {currentDay.totals.potassium} mg</div>
                  <div><strong>Iron:</strong> {currentDay.totals.iron} mg</div>
                  <div><strong>Calcium:</strong> {currentDay.totals.calcium} mg</div>
                  <div><strong>Water:</strong> {req.waterMl} ml</div>
                  <div><strong>Est. Cost:</strong> ~{currentDay.totals.costRwf.toLocaleString()} RWF</div>
                </div>
              </div>

              <div className="card" style={{ background: 'var(--emerald-50)', borderColor: 'var(--emerald-400)' }}>
                <h4 style={{ fontSize: '0.88rem', color: 'var(--emerald-900)', marginBottom: 6 }}>🔐 Plan Provenance</h4>
                <div style={{ fontSize: '0.78rem', color: 'var(--emerald-900)', lineHeight: 1.65 }}>
                  • Generated: {new Date(plan.generatedAt).toLocaleDateString()}<br />
                  • Engine: {plan.engineVersion}<br />
                  • Food DB: {plan.foodDbVersion}<br />
                  • Historical plans preserved: {data.plansCount}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}

/* ==========================================================================
   4. RWANDAN FOOD DB PAGE
   ========================================================================== */
export function FoodsPage({ data, lang, onInspectSubs }: { data: BootstrapPayload; lang: Lang; onInspectSubs: (foodId: string, grams: number) => void }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const cats = [
    ['all', 'All Foods'], ['staples', 'Staples'], ['legumes', 'Legumes'], ['vegetables', 'Vegetables'],
    ['fruits', 'Fruits'], ['animal', 'Animal-Source'], ['traditional', 'Traditional Dishes'], ['fats', 'Oils & Fats']
  ];
  const list = data.foods.filter(f =>
    (cat === 'all' || f.category === cat) &&
    (!q || f.nameEn.toLowerCase().includes(q.toLowerCase()) || f.nameRw.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <>
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">🇷🇼 Verified Rwandan Food Composition Database</h3>
            <p className="card-subtitle">{data.foods.length} verified foods ({data.meta.foodDbVersion}) &bull; Nutrients per 100 g</p>
          </div>
          <input className="form-input" style={{ maxWidth: 280 }} placeholder="Search EN/RW (Isombe, Dodo, Beans)..." value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <div className="tab-strip" style={{ marginBottom: 0 }}>
          {cats.map(([id, label]) => (
            <button key={id} className={`tab-btn ${cat === id ? 'active' : ''}`} onClick={() => setCat(id)}>{label}</button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Food (EN / RW)</th><th>Household Serving</th><th>kcal</th><th>Carbs</th><th>Protein</th><th>Fat</th><th>Fibre</th><th>Est. Price</th><th>Action</th></tr>
            </thead>
            <tbody>
              {list.map(item => (
                <tr key={item.id}>
                  <td><strong>{lang === 'rw' ? item.nameRw : item.nameEn}</strong><br /><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{lang === 'rw' ? item.nameEn : item.nameRw} &bull; <em>{item.scientific}</em></span></td>
                  <td><span className="badge badge-neutral">{item.prep}</span><br /><span style={{ fontSize: '0.76rem' }}>{item.servingGrams} g = {lang === 'rw' ? item.householdRw : item.householdEn}</span></td>
                  <td><strong>{item.kcal}</strong></td>
                  <td>{item.carbs} g</td>
                  <td><strong style={{ color: 'var(--emerald-700)' }}>{item.protein} g</strong></td>
                  <td>{item.fat} g</td>
                  <td>{item.fibre} g</td>
                  <td><span className={`badge badge-${['very_limited', 'low'].includes(item.costTier) ? 'emerald' : 'gold'}`}>{item.priceRwfPerKg.toLocaleString()} RWF/kg</span></td>
                  <td><button className="btn btn-secondary btn-sm" onClick={() => onInspectSubs(item.id, item.servingGrams)}>⇄ Substitutes</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

/* ==========================================================================
   5. AI NUTRITION ASSISTANT PAGE
   ========================================================================== */
export function AssistantPage({ data, lang, onSend }: { data: BootstrapPayload; lang: Lang; onSend: (msg: string) => Promise<void> }) {
  const { activeProfile: p, requirements: req } = data;
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [p.chatHistory?.length]);

  const prompts = lang === 'rw'
    ? ['Ndye iki mu gitondo?', 'Nta muceri mfite, nawusimbuza iki?', 'Nshobora kurya imineke mfite diyabete?', "Mpa ifunguro rya nijoro rihendutse ry'ibishyimbo."]
    : ['What should I eat for breakfast today?', 'Can I eat bananas if I have diabetes?', 'I do not have rice today. What can I replace it with?', 'Give me an affordable dinner using beans.', 'Explain my meal plan in Kinyarwanda.'];

  const send = async (text: string) => {
    if (!text.trim() || sending) return;
    setSending(true);
    setInput('');
    try { await onSend(text.trim()); } finally { setSending(false); }
  };

  return (
    <div className="chat-layout">
      <div className="chat-box">
        <div className="card-header" style={{ padding: '16px 20px', margin: 0, borderBottom: '1px solid var(--border-soft)' }}>
          <div>
            <h3 className="card-title">🤖 Elwell Personalized AI Nutrition Assistant</h3>
            <p className="card-subtitle">Linked to your Node.js profile, active meal plan &amp; verified Rwandan FCT</p>
          </div>
          <span className="badge badge-emerald">EN / RW</span>
        </div>

        <div className="chat-messages">
          <div className="chat-bubble ai">
            {lang === 'rw'
              ? `Muraho ${p.fullName.split(' ')[0]}! Mfite amakuru yawe yose (${req.targetKcal} kcal/munsi). Mbaza ikibazo mu Kinyarwanda cyangwa Cyongereza!`
              : `Hello ${p.fullName.split(' ')[0]}! Your profile (${req.targetKcal} kcal/day • ${req.pathways.join(', ')}) is loaded. Ask me anything in English or Kinyarwanda!`}
          </div>
          {(p.chatHistory || []).map((m: any, idx: number) => (
            <div key={idx} className={`chat-bubble ${m.role === 'user' ? 'user' : (m.isSafety ? 'ai safety' : 'ai')}`}>{m.text}</div>
          ))}
          <div ref={endRef} />
        </div>

        <div className="chat-prompts">
          {prompts.map(q => <button key={q} className="prompt-chip" onClick={() => send(q)}>{q}</button>)}
        </div>

        <form className="chat-input-bar" onSubmit={e => { e.preventDefault(); send(input); }}>
          <input className="form-input" value={input} onChange={e => setInput(e.target.value)} placeholder={lang === 'rw' ? 'Andika ikibazo cyawe hano...' : 'Ask about meals, substitutions, diabetes, budget...'} />
          <button type="submit" className="btn btn-primary" disabled={sending}>{sending ? '...' : (lang === 'rw' ? 'Ohereza' : 'Send')}</button>
        </form>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 10 }}>🧠 Active Profile Context</h3>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            <div><strong>User:</strong> {p.fullName} ({req.age}y)</div>
            <div><strong>Weight / BMI:</strong> {p.weightKg} kg ({req.bmi.value})</div>
            <div><strong>Target:</strong> {req.targetKcal} kcal/day</div>
            <div><strong>Conditions:</strong> {p.conditions?.length ? p.conditions.join(', ') : 'None'}</div>
            <div><strong>Allergies:</strong> {p.allergies?.length ? p.allergies.join(', ') : 'None'}</div>
          </div>
        </div>
        <div className="card" style={{ background: 'var(--coral-50)', borderColor: '#F5B5AE' }}>
          <h4 style={{ fontSize: '0.86rem', color: 'var(--coral-700)', marginBottom: 6 }}>🛡️ Clinical AI Guardrails</h4>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.78rem', color: 'var(--coral-700)', lineHeight: 1.6 }}>
            <li>Never diagnoses diseases</li>
            <li>Never adjusts or stops prescribed medication</li>
            <li>Never invents nutrient values</li>
            <li>Escalates emergencies immediately</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
