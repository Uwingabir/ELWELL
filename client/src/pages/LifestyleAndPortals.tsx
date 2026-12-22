import React, { useEffect, useState } from 'react';
import type { BootstrapPayload, Lang } from '../types';
import { TRANSLATIONS, tr } from '../i18n/translations';
import { WeightChart } from '../components/Shared';
import { api } from '../api/client';

/* ==========================================================================
   6. FOLLOW-UP & HISTORICAL PROGRESS
   ========================================================================== */
export function FollowUpPage({ data, lang, onRecord }: { data: BootstrapPayload; lang: Lang; onRecord: (body: any) => Promise<void> }) {
  const { activeProfile: p, progress: interp } = data;
  const [form, setForm] = useState({ weightKg: String(p.weightKg), waistCm: String(p.waistCm || ''), bpSys: '', bpDia: '', glucose: '', glucoseType: 'Fasting', adherencePct: '85', notes: '' });
  const hasDiabetes = (p.conditions || []).some((c: string) => c.includes('diabetes'));
  const first = p.anthropometricHistory?.[0] || { weightKg: p.weightKg, waistCm: p.waistCm };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onRecord(form);
    setForm(f => ({ ...f, notes: '' }));
  };

  return (
    <>
      <div className="grid grid-2" style={{ marginBottom: 18 }}>
        <div className="card">
          <div className="card-header">
            <div><h3 className="card-title">📈 Weight Trend (Immutable History)</h3><p className="card-subtitle">{p.anthropometricHistory.length} records preserved</p></div>
            <span className="badge badge-emerald">{interp.totalWeightDelta > 0 ? '+' : ''}{interp.totalWeightDelta} kg</span>
          </div>
          <WeightChart history={p.anthropometricHistory} />
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">🤖 AI Progress Interpretation</h3>
            <span className={`badge ${interp.needsProReview ? 'badge-coral' : 'badge-emerald'}`}>{interp.needsProReview ? 'Pro Review Advised' : 'On Track'}</span>
          </div>
          <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: 7 }}>
            {(lang === 'rw' ? interp.improvedRw : interp.improvedEn).map((x: string, i: number) => <div key={i} style={{ color: 'var(--emerald-800)' }}>✅ {x}</div>)}
            {(lang === 'rw' ? interp.concernsRw : interp.concernsEn).map((x: string, i: number) => <div key={i} style={{ color: 'var(--coral-700)' }}>⚠️ {x}</div>)}
          </div>
          <div className="meal-notes-box" style={{ marginTop: 12 }}>
            <strong>Next Action:</strong> {lang === 'rw' ? interp.recommendationRw : interp.recommendationEn}
          </div>
          <table className="data-table" style={{ marginTop: 12 }}>
            <thead><tr><th>Metric</th><th>Initial</th><th>Latest</th></tr></thead>
            <tbody>
              <tr><td>Weight</td><td>{first.weightKg} kg</td><td><strong>{p.weightKg} kg</strong></td></tr>
              <tr><td>Waist</td><td>{first.waistCm ? `${first.waistCm} cm` : '—'}</td><td><strong>{p.waistCm ? `${p.waistCm} cm` : '—'}</strong></td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title" style={{ marginBottom: 14 }}>📝 Record New Follow-Up &amp; Auto-Recalculate</h3>
        <form className="form-grid" onSubmit={submit}>
          <div className="form-group"><label className="form-label">Current Weight (kg)*</label><input className="form-input" type="number" step="0.1" value={form.weightKg} onChange={e => setForm({ ...form, weightKg: e.target.value })} required /></div>
          <div className="form-group"><label className="form-label">Waist Circumference (cm)</label><input className="form-input" type="number" step="0.5" value={form.waistCm} onChange={e => setForm({ ...form, waistCm: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">Blood Pressure (Sys / Dia)</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="form-input" type="number" placeholder="130" value={form.bpSys} onChange={e => setForm({ ...form, bpSys: e.target.value })} />
              <input className="form-input" type="number" placeholder="82" value={form.bpDia} onChange={e => setForm({ ...form, bpDia: e.target.value })} />
            </div>
          </div>
          {hasDiabetes && (
            <div className="form-group"><label className="form-label">Blood Glucose (mg/dL)</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="form-input" type="number" placeholder="115" value={form.glucose} onChange={e => setForm({ ...form, glucose: e.target.value })} />
                <select className="form-select" value={form.glucoseType} onChange={e => setForm({ ...form, glucoseType: e.target.value })}>
                  <option>Fasting</option><option>Random</option><option>2h Post-Meal</option>
                </select>
              </div>
            </div>
          )}
          <div className="form-group"><label className="form-label">Meal Plan Adherence (%)</label><input className="form-input" type="number" min="0" max="100" value={form.adherencePct} onChange={e => setForm({ ...form, adherencePct: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">Energy &amp; Notes</label><input className="form-input" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="How did this week feel?" /></div>
          <div className="form-group full" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary">💾 Save Follow-Up &amp; Auto-Update Profile</button>
          </div>
        </form>
      </div>
    </>
  );
}

/* ==========================================================================
   7. EXERCISE, HYDRATION & DAILY HABITS
   ========================================================================== */
export function ActivityPage({
  data, lang, onSetWater, onToggleHabit, onLogActivity
}: {
  data: BootstrapPayload; lang: Lang;
  onSetWater: (cups: number) => void;
  onToggleHabit: (key: string) => void;
  onLogActivity: (body: any) => Promise<void>;
}) {
  const { activeProfile: p, requirements: req, exerciseSchedule: sched } = data;
  const [type, setType] = useState('Brisk Walking');
  const [durationMin, setDurationMin] = useState('25');
  const [steps, setSteps] = useState('3000');
  const dayNames = TRANSLATIONS[lang].days as string[];

  const habits = [
    ['sleep', '7–8 hours restful sleep', 'Gusinzira amasaha 7–8'],
    ['activity', 'Completed daily walk/exercise', 'Nakoze siporo cyangwa urugendo'],
    ['veggies', 'Ate 2+ portions of greens & fruit', "Nariye imboga n'imbuto bihagije"],
    ['adherence', 'Followed meal plan portions', "Nakurikije ingano z'ibiryo"],
    ['lowSugar', 'Avoided sugary sodas', 'Nirinze ibinyobwa birimo isukari'],
    ['lowSodium', 'Kept salt low (<1 tsp/day)', 'Nakoresheje umunyu muke']
  ];

  return (
    <>
      <div className="grid grid-2" style={{ marginBottom: 18 }}>
        <div className="card">
          <div className="card-header">
            <div><h3 className="card-title">💧 Daily Hydration Tracker</h3><p className="card-subtitle">{p.hydrationTodayCups * 250} / {req.waterMl} ml ({req.waterCups} cups)</p></div>
            <span className="badge badge-teal">{Math.min(100, Math.round((p.hydrationTodayCups / Math.max(1, req.waterCups)) * 100))}%</span>
          </div>
          <div className="water-cups">
            {Array.from({ length: Math.max(8, req.waterCups) }).map((_, i) => (
              <button key={i} className={`water-cup ${i < p.hydrationTodayCups ? 'filled' : ''}`} onClick={() => onSetWater(i + 1)}>
                <span>💧</span><span>{i + 1}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 14 }}>🌱 Daily Lifestyle Habits</h3>
          <div className="check-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            {habits.map(([k, en, rw]) => {
              const checked = !!p.habitsToday?.[k];
              return (
                <label key={k} className={`check-card ${checked ? 'checked' : ''}`}>
                  <input type="checkbox" checked={checked} onChange={() => onToggleHabit(k)} />
                  <span>{lang === 'rw' ? rw : en}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-2-1">
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 10 }}>🏃 Personalized Weekly Exercise Schedule</h3>
          <div className="meal-notes-box" style={{ margin: '0 0 14px' }}>🛡️ {lang === 'rw' ? sched.safetyNoteRw : sched.safetyNoteEn}</div>
          <table className="data-table">
            <thead><tr><th>Day</th><th>Activity</th><th>Intensity</th><th>Duration</th></tr></thead>
            <tbody>
              {sched.days.map((d: any, i: number) => (
                <tr key={i}>
                  <td><strong>{dayNames[i]}</strong></td>
                  <td>{lang === 'rw' ? d.rw : d.en}</td>
                  <td><span className={`badge badge-${d.intensity === 'Strength' ? 'plum' : (d.intensity === 'Moderate' ? 'gold' : 'emerald')}`}>{d.intensity}</span></td>
                  <td>{d.mins > 0 ? `${d.mins} min` : 'Rest'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 12 }}>➕ Log Exercise</h3>
          <form style={{ display: 'flex', flexDirection: 'column', gap: 12 }} onSubmit={async e => { e.preventDefault(); await onLogActivity({ type, durationMin: Number(durationMin), steps: Number(steps) }); }}>
            <div className="form-group"><label className="form-label">Activity</label>
              <select className="form-select" value={type} onChange={e => setType(e.target.value)}>
                <option>Brisk Walking</option><option>Gentle Post-Meal Walk</option><option>Gentle Stretching</option>
                <option>Bodyweight Strength</option><option>Cycling / Dancing</option>
              </select>
            </div>
            <div className="form-grid">
              <div className="form-group"><label className="form-label">Minutes</label><input className="form-input" type="number" value={durationMin} onChange={e => setDurationMin(e.target.value)} /></div>
              <div className="form-group"><label className="form-label">Steps</label><input className="form-input" type="number" value={steps} onChange={e => setSteps(e.target.value)} /></div>
            </div>
            <button type="submit" className="btn btn-primary">Record Session</button>
          </form>
        </div>
      </div>
    </>
  );
}

/* ==========================================================================
   8. SHOPPING LIST & BUDGET MANAGER
   ========================================================================== */
export function ShoppingPage({ data, lang }: { data: BootstrapPayload; lang: Lang }) {
  const [mult, setMult] = useState(1);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [list, setList] = useState<{ items: any[]; totalRwf: number }>({ items: [], totalRwf: 0 });

  useEffect(() => {
    api.getShoppingList(data.activeProfile.id, mult).then(setList).catch(() => {});
  }, [data.activeProfile.id, data.activePlan?.id, mult]);

  const remaining = list.items.reduce((s, it) => s + (checked[it.foodId] ? 0 : it.estCost), 0);

  return (
    <>
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-header" style={{ marginBottom: 0 }}>
          <div><h3 className="card-title">🧺 Weekly Market Shopping List</h3><p className="card-subtitle">Deduplicated from your active meal plan. Check off foods already at home.</p></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <select className="form-select" style={{ width: 'auto' }} value={mult} onChange={e => setMult(Number(e.target.value))}>
              {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n} {n === 1 ? 'person' : 'people'}</option>)}
            </select>
            <span className="badge badge-gold" style={{ fontSize: '0.86rem', padding: '7px 14px' }}>Est. To Buy: ~{remaining.toLocaleString()} RWF</span>
          </div>
        </div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Have</th><th>Food (EN / RW)</th><th>Category</th><th>Weekly Quantity</th><th>Est. Cost</th></tr></thead>
            <tbody>
              {list.items.map(it => (
                <tr key={it.foodId} style={checked[it.foodId] ? { opacity: 0.45, textDecoration: 'line-through' } : undefined}>
                  <td><input type="checkbox" checked={!!checked[it.foodId]} onChange={() => setChecked(c => ({ ...c, [it.foodId]: !c[it.foodId] }))} style={{ width: 18, height: 18 }} /></td>
                  <td><strong>{lang === 'rw' ? it.nameRw : it.nameEn}</strong> <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>({lang === 'rw' ? it.nameEn : it.nameRw})</span></td>
                  <td><span className="badge badge-neutral">{it.category}</span></td>
                  <td><strong style={{ color: 'var(--emerald-800)' }}>{it.qtyDisplay}</strong></td>
                  <td>~{it.estCost.toLocaleString()} RWF</td>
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
   9. EDUCATION & QUIZ
   ========================================================================== */
export function EducationPage({ data, lang, onReadArticle }: { data: BootstrapPayload; lang: Lang; onReadArticle: (a: any) => void }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [score, setScore] = useState<number | null>(null);

  return (
    <>
      <div className="grid grid-3" style={{ marginBottom: 22 }}>
        {data.education.articles.map(a => (
          <article className="card" key={a.id} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <span className={`badge badge-${a.color}`}>{a.icon} {a.category}</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{a.version}</span>
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: 8 }}>{lang === 'rw' ? a.titleRw : a.titleEn}</h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: 12 }}>{lang === 'rw' ? a.summaryRw : a.summaryEn}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 10 }}>Source: {a.source} • {a.reviewer}</p>
              <button className="btn btn-secondary btn-sm" onClick={() => onReadArticle(a)}>{lang === 'rw' ? 'Soma Byose' : 'Read Full Guide'} &rarr;</button>
            </div>
          </article>
        ))}
      </div>

      <div className="card">
        <h3 className="card-title" style={{ marginBottom: 14 }}>🧠 Quick Nutrition Knowledge Quiz</h3>
        <form style={{ display: 'flex', flexDirection: 'column', gap: 14 }} onSubmit={e => {
          e.preventDefault();
          const s = data.education.quiz.reduce((acc, q, i) => acc + (answers[i] === q.correct ? 1 : 0), 0);
          setScore(s);
        }}>
          {data.education.quiz.map((q, qi) => (
            <div key={qi} style={{ padding: 14, borderRadius: 14, background: 'var(--bg-elevated)', border: '1px solid var(--border-soft)' }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 10 }}>{qi + 1}. {lang === 'rw' ? q.qRw : q.qEn}</div>
              <div className="check-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                {(lang === 'rw' ? q.optionsRw : q.optionsEn).map((opt: string, oi: number) => (
                  <label key={oi} className={`check-card ${answers[qi] === oi ? 'checked' : ''}`}>
                    <input type="radio" name={`q_${qi}`} checked={answers[qi] === oi} onChange={() => setAnswers({ ...answers, [qi]: oi })} required />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button type="submit" className="btn btn-primary">Check Answers</button>
            {score !== null && <strong style={{ color: 'var(--emerald-800)' }}>🎉 Score: {score} / {data.education.quiz.length}</strong>}
          </div>
        </form>
      </div>
    </>
  );
}

/* ==========================================================================
   10. PDF REPORTS & 11. SETTINGS
   ========================================================================== */
export function ReportsPage({ lang, onPrint }: { lang: Lang; onPrint: (type: string) => void }) {
  const list = [
    { id: 'assessment', icon: '🩺', color: 'emerald', title: 'Nutritional & Health Assessment PDF', desc: 'Anthropometrics, BMI, BMR/TDEE, active clinical pathways & medication awareness.' },
    { id: 'mealplan', icon: '🍽️', color: 'gold', title: 'Weekly Personalized Meal Plan PDF', desc: 'Daily meals in grams & household measures, macros, preparation & provenance.' },
    { id: 'progress', icon: '📈', color: 'teal', title: 'Weight & Lifestyle Progress Report', desc: 'Immutable historical records, AI progress interpretation & dietitian notes.' }
  ];
  return (
    <div className="grid grid-3">
      {list.map(r => (
        <div className="card" key={r.id}>
          <span className={`badge badge-${r.color}`} style={{ marginBottom: 10 }}>{r.icon} PDF Ready</span>
          <h3 style={{ fontSize: '1.02rem', fontWeight: 800, marginBottom: 8 }}>{r.title}</h3>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: 16 }}>{r.desc}</p>
          <button className="btn btn-primary" onClick={() => onPrint(r.id)}>🖨️ {tr(lang, 'downloadReport')}</button>
        </div>
      ))}
    </div>
  );
}

export function SettingsPage({ data, onSaveSettings, onReset }: { data: BootstrapPayload; onSaveSettings: (b: any) => Promise<void>; onReset: () => Promise<void> }) {
  const p = data.activeProfile;
  const [notif, setNotif] = useState(p.notifications);
  return (
    <div className="grid grid-2">
      <div className="card">
        <h3 className="card-title" style={{ marginBottom: 14 }}>🔔 Smart Notifications &amp; Reminders</h3>
        <form className="form-grid" onSubmit={e => { e.preventDefault(); onSaveSettings({ notifications: notif }); }}>
          <div className="form-group"><label className="form-label">Breakfast</label><input className="form-input" type="time" value={notif.breakfast} onChange={e => setNotif({ ...notif, breakfast: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">Lunch</label><input className="form-input" type="time" value={notif.lunch} onChange={e => setNotif({ ...notif, lunch: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">Dinner</label><input className="form-input" type="time" value={notif.dinner} onChange={e => setNotif({ ...notif, dinner: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">Follow-up Cycle</label>
            <select className="form-select" value={notif.followupIntervalWeeks} onChange={e => setNotif({ ...notif, followupIntervalWeeks: Number(e.target.value) })}>
              <option value={1}>Weekly</option><option value={2}>Every 2 weeks (Default)</option>
            </select>
          </div>
          <div className="form-group full"><button type="submit" className="btn btn-primary">Save Schedule</button></div>
        </form>
      </div>
      <div className="card">
        <h3 className="card-title" style={{ marginBottom: 14 }}>🔐 Rwanda Data Protection &amp; Consent</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
          <label className={`check-card ${p.consent.shareWithDietitian ? 'checked' : ''}`}>
            <input type="checkbox" checked={!!p.consent.shareWithDietitian} onChange={() => onSaveSettings({ consent: { shareWithDietitian: !p.consent.shareWithDietitian } })} />
            <span>Allow Elwell Hub dietitians to review my case</span>
          </label>
          <label className={`check-card ${p.consent.aiPersonalization ? 'checked' : ''}`}>
            <input type="checkbox" checked={!!p.consent.aiPersonalization} onChange={() => onSaveSettings({ consent: { aiPersonalization: !p.consent.aiPersonalization } })} />
            <span>Enable contextual AI personalization</span>
          </label>
        </div>
        <button className="btn btn-danger btn-sm" onClick={onReset}>↺ Reset Demo Database</button>
      </div>
    </div>
  );
}

/* ==========================================================================
   12. DIETITIAN PORTAL & 13. ADMIN PORTAL
   ========================================================================== */
export function ProPortalPage({ data, escalationsOnly, onApprove, onAddNote }: {
  data: BootstrapPayload; escalationsOnly: boolean;
  onApprove: (clientId: string) => Promise<void>;
  onAddNote: (clientId: string, note: string) => Promise<void>;
}) {
  const list = escalationsOnly ? data.profiles.filter(c => c.requirements.safety.flags.length > 0) : data.profiles;
  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">🩺 {escalationsOnly ? 'Clinical Escalation Queue (Sec 16.3)' : 'Assigned Clients & Meal Plan Oversight'}</h3>
          <p className="card-subtitle">Distinguish AI-generated plans from dietitian-approved clinical care.</p>
        </div>
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Client</th><th>Pathways</th><th>Safety Flags</th><th>Plan Status</th><th>Actions</th></tr></thead>
          <tbody>
            {list.map(c => (
              <tr key={c.id}>
                <td><strong>{c.fullName}</strong><br /><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{c.district} • {c.tier}</span></td>
                <td>{c.requirements.pathways.map((pw: string) => <span key={pw} className="badge badge-emerald" style={{ margin: 2 }}>{pw}</span>)}</td>
                <td>{c.requirements.safety.flags.length ? c.requirements.safety.flags.map((f: any) => <span key={f.code} className={`badge badge-${f.severity === 'high' ? 'coral' : 'gold'}`}>{f.code}</span>) : <span className="badge badge-emerald">Clear</span>}</td>
                <td>{c.activePlan?.reviewedByPro ? <span className="badge badge-emerald">✅ Approved</span> : <span className="badge badge-gold">🤖 AI Pending</span>}</td>
                <td style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-primary btn-sm" onClick={() => onApprove(c.id)}>✓ Approve</button>
                  <button className="btn btn-secondary btn-sm" onClick={() => { const n = prompt(`Clinical note for ${c.fullName}:`); if (n) onAddNote(c.id, n); }}>+ Note</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminPortalPage({ data, subView, onAddFood }: { data: BootstrapPayload; subView: string; onAddFood: (b: any) => Promise<void> }) {
  const [f, setF] = useState({ nameEn: '', nameRw: '', category: 'traditional', householdEn: '1 standard portion (100 g)', kcal: '120', carbs: '18', protein: '6', fat: '2' });

  if (subView === 'admin-foods') {
    return (
      <div className="card">
        <h3 className="card-title" style={{ marginBottom: 12 }}>➕ Publish Verified Rwandan Food to Node.js DB</h3>
        <form className="form-grid" onSubmit={async e => { e.preventDefault(); await onAddFood(f); setF({ ...f, nameEn: '', nameRw: '' }); }}>
          <div className="form-group"><label className="form-label">English Name*</label><input className="form-input" value={f.nameEn} onChange={e => setF({ ...f, nameEn: e.target.value })} required /></div>
          <div className="form-group"><label className="form-label">Kinyarwanda Name*</label><input className="form-input" value={f.nameRw} onChange={e => setF({ ...f, nameRw: e.target.value })} required /></div>
          <div className="form-group"><label className="form-label">Household Measure</label><input className="form-input" value={f.householdEn} onChange={e => setF({ ...f, householdEn: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">kcal / 100g</label><input className="form-input" type="number" value={f.kcal} onChange={e => setF({ ...f, kcal: e.target.value })} /></div>
          <div className="form-group full"><button type="submit" className="btn btn-primary">Verify &amp; Publish Food</button></div>
        </form>
      </div>
    );
  }

  if (subView === 'admin-audit') {
    return (
      <div className="card">
        <h3 className="card-title" style={{ marginBottom: 14 }}>🔐 Security Audit Logs</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Timestamp</th><th>Actor</th><th>Action</th><th>Target</th><th>Status</th></tr></thead>
            <tbody>
              {data.auditLogs.map((l, i) => (
                <tr key={i}>
                  <td><code>{l.ts}</code></td><td><strong>{l.actor}</strong></td><td><span className="badge badge-neutral">{l.action}</span></td><td>{l.target}</td>
                  <td><span className={`badge badge-${l.status === 'Escalated' ? 'coral' : 'emerald'}`}>{l.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-3">
      <div className="stat-card"><div className="stat-top"><span className="stat-label">Registered Users</span><span className="stat-icon">👥</span></div><div className="stat-value">{data.profiles.length}</div><div className="stat-meta">Node.js API persisted</div></div>
      <div className="stat-card gold"><div className="stat-top"><span className="stat-label">Verified RW Foods</span><span className="stat-icon">🥑</span></div><div className="stat-value">{data.foods.length}</div><div className="stat-meta">{data.meta.foodDbVersion}</div></div>
      <div className="stat-card teal"><div className="stat-top"><span className="stat-label">Premium Monthly</span><span className="stat-icon">💳</span></div><div className="stat-value">{data.subscriptionConfig.premiumMonthlyRwf.toLocaleString()} RWF</div><div className="stat-meta">Configurable freemium</div></div>
    </div>
  );
}
