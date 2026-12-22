import React, { useCallback, useEffect, useState } from 'react';
import { Bell, Menu } from 'lucide-react';
import type { BootstrapPayload, Lang, Role, UnitMode } from './types';
import { tr } from './i18n/translations';
import { api } from './api/client';
import { Modal } from './components/Shared';
import { AssessmentPage, AssistantPage, DashboardPage, FoodsPage, MealPlansPage } from './pages/CorePages';
import { ActivityPage, AdminPortalPage, EducationPage, FollowUpPage, ProPortalPage, ReportsPage, SettingsPage, ShoppingPage } from './pages/LifestyleAndPortals';

const NAV_BY_ROLE: Record<Role, { section: string; items: { id: string; icon: string; labelKey: string; badge?: string; danger?: boolean }[] }[]> = {
  user: [
    { section: 'navSectionMain', items: [
      { id: 'dashboard', icon: '🏡', labelKey: 'navDashboard' },
      { id: 'assessment', icon: '🩺', labelKey: 'navAssessment' },
      { id: 'meal-plans', icon: '🍽️', labelKey: 'navMealPlans' },
      { id: 'foods', icon: '🥑', labelKey: 'navFoods' },
      { id: 'assistant', icon: '💬', labelKey: 'navAssistant', badge: 'AI' }
    ]},
    { section: 'navSectionTrack', items: [
      { id: 'followup', icon: '📈', labelKey: 'navFollowup' },
      { id: 'activity', icon: '🏃', labelKey: 'navActivity' },
      { id: 'shopping', icon: '🧺', labelKey: 'navShopping' }
    ]},
    { section: 'navSectionLearn', items: [
      { id: 'education', icon: '📚', labelKey: 'navEducation' },
      { id: 'reports', icon: '📄', labelKey: 'navReports' },
      { id: 'settings', icon: '⚙️', labelKey: 'navSettings' }
    ]}
  ],
  professional: [
    { section: 'navSectionPro', items: [
      { id: 'pro-clients', icon: '👥', labelKey: 'navProClients' },
      { id: 'pro-escalations', icon: '🚨', labelKey: 'navProEscalations', danger: true },
      { id: 'foods', icon: '🥑', labelKey: 'navFoods' }
    ]}
  ],
  admin: [
    { section: 'navSectionAdmin', items: [
      { id: 'admin-overview', icon: '📊', labelKey: 'navAdminOverview' },
      { id: 'admin-foods', icon: '🥬', labelKey: 'navAdminFoods' },
      { id: 'admin-audit', icon: '🔐', labelKey: 'navAdminAudit' }
    ]}
  ]
};

export default function App() {
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [profileId, setProfileId] = useState<string | undefined>(undefined);
  const [lang, setLang] = useState<Lang>('en');
  const [role, setRole] = useState<Role>('user');
  const [unitMode, setUnitMode] = useState<UnitMode>('both');
  const [view, setView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const [modal, setModal] = useState<{ title: string; content: React.ReactNode } | null>(null);
  const [printHtml, setPrintHtml] = useState('');
  const [error, setError] = useState<string | null>(null);

  const pushToast = (text: string) => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, text }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200);
  };

  const refresh = useCallback(async (pid?: string) => {
    try {
      const payload = await api.bootstrap(pid ?? profileId);
      setData(payload);
      setProfileId(payload.activeProfile.id);
      setError(null);
    } catch (e: any) {
      setError(e.message || 'Could not reach Elwell Node.js API on port 4000');
    }
  }, [profileId]);

  useEffect(() => { refresh(); }, []);

  const openSwapModal = async (dayIdx: number, mealId: string | null, itemIdx: number | null, foodId: string, grams: number) => {
    if (!data) return;
    const orig = data.foods.find(f => f.id === foodId);
    const { substitutes } = await api.getSubstitutions(data.activeProfile.id, foodId, grams);
    setModal({
      title: 'Smart Food Substitution Engine',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Verified Rwandan replacements for <strong>{orig?.nameEn} ({orig?.nameRw}) — {grams} g</strong>:
          </p>
          {substitutes.map((s: any) => (
            <div className="food-item-row" key={s.food.id}>
              <div>
                <div className="food-item-name">{s.food.nameEn} ({s.food.nameRw})</div>
                <div className="food-item-sub">{s.recommendedGrams} g ({s.householdApprox.en}) • {s.kcal} kcal • C {s.carbs}g • P {s.protein}g</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="badge badge-emerald">{s.matchScore}% match</span>
                {mealId !== null && itemIdx !== null && (
                  <button className="btn btn-primary btn-sm" onClick={async () => {
                    await api.swapItem(data.activeProfile.id, { dayIndex: dayIdx, mealId, itemIndex: itemIdx, newFoodId: s.food.id, grams: s.recommendedGrams });
                    setModal(null);
                    await refresh();
                    pushToast(`Swapped with ${s.food.nameEn}!`);
                  }}>Use</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )
    });
  };

  const openProfileModal = () => {
    if (!data) return;
    let reg = { fullName: '', email: '', phone: '+250 78', district: 'Kigali — Nyarugenge', weightKg: '72', heightCm: '170' };
    setModal({
      title: 'Switch Profile or Register New Account',
      content: (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
            {data.profiles.map(p => (
              <div key={p.id} className="food-item-row" style={p.id === data.activeProfile.id ? { borderColor: 'var(--emerald-600)', background: 'var(--emerald-50)' } : undefined}>
                <div><strong>{p.fullName}</strong> <span className="badge badge-gold">{p.tier}</span><div className="food-item-sub">{p.district} • {p.conditions.join(', ') || 'General Healthy'}</div></div>
                <button className={`btn ${p.id === data.activeProfile.id ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={async () => {
                  setModal(null);
                  await refresh(p.id);
                  pushToast(`Switched to ${p.fullName}`);
                }}>{p.id === data.activeProfile.id ? 'Active' : 'Switch'}</button>
              </div>
            ))}
          </div>
          <form className="form-grid" style={{ borderTop: '1px solid var(--border-soft)', paddingTop: 14 }} onSubmit={async e => {
            e.preventDefault();
            const res = await api.registerProfile({ ...reg, preferredLang: lang });
            setModal(null);
            await refresh(res.profile.id);
            setView('assessment');
            pushToast(`Welcome, ${res.profile.fullName}!`);
          }}>
            <div className="form-group"><label className="form-label">Full Name*</label><input className="form-input" required onChange={e => { reg.fullName = e.target.value; }} /></div>
            <div className="form-group"><label className="form-label">Email*</label><input className="form-input" type="email" required onChange={e => { reg.email = e.target.value; }} /></div>
            <div className="form-group"><label className="form-label">Phone</label><input className="form-input" defaultValue={reg.phone} onChange={e => { reg.phone = e.target.value; }} /></div>
            <div className="form-group"><label className="form-label">District</label><input className="form-input" defaultValue={reg.district} onChange={e => { reg.district = e.target.value; }} /></div>
            <div className="form-group full"><button type="submit" className="btn btn-gold">Create Account &amp; Start Assessment</button></div>
          </form>
        </>
      )
    });
  };

  const handlePrint = (reportType: string) => {
    if (!data) return;
    const p = data.activeProfile;
    const req = data.requirements;
    const plan = data.activePlan;
    const body = reportType === 'mealplan' && plan
      ? plan.days.slice(0, 7).map((d: any) => `<div style="margin-top:10px;border-top:1px solid #ccc;padding-top:6px;"><h4>Day ${d.dayNumber} (${d.totals.kcal} kcal)</h4>${d.meals.map((m: any) => `<p style="margin:3px 0;"><strong>${tr(lang, m.slotKey)}:</strong> ${m.items.map((i: any) => `${i.nameEn} (${i.grams}g)`).join(', ')}</p>`).join('')}</div>`).join('')
      : `<p><strong>Pathways:</strong> ${req.pathways.join(', ')}</p><p><strong>Weight:</strong> ${p.weightKg} kg • <strong>BMI:</strong> ${req.bmi.value} • <strong>Target:</strong> ${req.targetKcal} kcal/day</p>`;
    setPrintHtml(`<div style="font-family:sans-serif;max-width:780px;margin:0 auto;"><h2 style="color:#0B4636;">ELWELL APP — Better health. Better life.</h2><p><strong>Client:</strong> ${p.fullName} | <strong>Date:</strong> ${new Date().toLocaleDateString()} | <strong>Engine:</strong> ${data.meta.engineVersion}</p>${body}<p style="margin-top:20px;font-size:11px;color:#555;">Disclaimer: Evidence-based nutrition guidance only; does not diagnose or replace medical care.</p></div>`);
    setTimeout(() => window.print(), 100);
  };

  if (error) {
    return (
      <div style={{ padding: 40, maxWidth: 560, margin: '60px auto' }} className="card">
        <h2 style={{ color: 'var(--coral-700)', marginBottom: 8 }}>Elwell API Connection Error</h2>
        <p style={{ marginBottom: 14, color: 'var(--text-secondary)' }}>{error}</p>
        <button className="btn btn-primary" onClick={() => refresh()}>Retry Connection</button>
      </div>
    );
  }

  if (!data) return <div style={{ padding: 48, textAlign: 'center', fontWeight: 700, color: 'var(--emerald-800)' }}>🌿 Loading Elwell App...</div>;

  const p = data.activeProfile;
  const initials = p.fullName.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();
  const escCount = data.profiles.filter(x => x.requirements.safety.flags.length > 0).length;
  const topFlag = data.requirements.safety.flags[0];

  return (
    <>
      <div className="app-shell">
        <div className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`} onClick={() => setSidebarOpen(false)} />
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-brand">
            <div className="brand-logo">
              <svg viewBox="0 0 40 40" fill="none">
                <rect width="40" height="40" rx="12" fill="url(#elwG)" />
                <path d="M20 9C14.5 13 11.5 18 11.5 22.8C11.5 27.6 15.3 31 20 31C24.7 31 28.5 27.6 28.5 22.8C28.5 18 25.5 13 20 9Z" fill="white" fillOpacity="0.95" />
                <path d="M20 14.5V27.5M20 21.5L24.2 17.8M20 24.5L15.8 20.8" stroke="#0B4F3E" strokeWidth="2.2" strokeLinecap="round" />
                <defs><linearGradient id="elwG" x1="0" y1="0" x2="40" y2="40"><stop stopColor="#19B87A" /><stop offset="1" stopColor="#0B4F3E" /></linearGradient></defs>
              </svg>
            </div>
            <div className="brand-text">
              <span className="brand-name">Elwell App</span>
              <span className="brand-tagline">{tr(lang, 'tagline')}</span>
            </div>
          </div>

          <div className="role-switcher-box">
            <label className="role-label">{tr(lang, 'portalMode')}</label>
            <div className="role-pills">
              {(['user', 'professional', 'admin'] as Role[]).map(r => (
                <button key={r} className={`role-pill ${role === r ? 'active' : ''}`} onClick={() => { setRole(r); setView(NAV_BY_ROLE[r][0].items[0].id); }}>
                  {tr(lang, r === 'user' ? 'roleUser' : (r === 'professional' ? 'rolePro' : 'roleAdmin'))}
                </button>
              ))}
            </div>
          </div>

          <nav className="sidebar-nav">
            {NAV_BY_ROLE[role].map(g => (
              <React.Fragment key={g.section}>
                <div className="nav-section-label">{tr(lang, g.section)}</div>
                {g.items.map(it => (
                  <button key={it.id} className={`nav-item ${view === it.id ? 'active' : ''}`} onClick={() => { setView(it.id); setSidebarOpen(false); }}>
                    <span>{it.icon}</span><span>{tr(lang, it.labelKey)}</span>
                    {it.badge && <span className="nav-badge">{it.badge}</span>}
                    {it.danger && escCount > 0 && <span className="nav-badge danger">{escCount}</span>}
                  </button>
                ))}
              </React.Fragment>
            ))}
          </nav>

          <div className="sidebar-footer">
            <div className="hub-badge"><span className="hub-dot" /><span>Elwell Hub &times; Domari</span></div>
            <div className="market-pill">React + Node</div>
          </div>
        </aside>

        <div className="main-container">
          <header className="topbar">
            <div className="topbar-left">
              <button className="icon-btn mobile-only" onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
              <div className="page-heading">
                <h1>{tr(lang, NAV_BY_ROLE[role].flatMap(g => g.items).find(i => i.id === view)?.labelKey || 'navDashboard')}</h1>
                <p className="page-subtitle">{p.fullName} &bull; {p.district} &bull; {tr(lang, 'tagline')}</p>
              </div>
            </div>
            <div className="topbar-right">
              <button className="pill-toggle" onClick={() => setUnitMode(u => u === 'both' ? 'grams' : (u === 'grams' ? 'household' : 'both'))}>
                <span className="pill-dot" />
                <span>{tr(lang, unitMode === 'grams' ? 'unitGrams' : (unitMode === 'household' ? 'unitHousehold' : 'unitBoth'))}</span>
              </button>
              <div className="lang-switch">
                {(['en', 'rw'] as Lang[]).map(l => (
                  <button key={l} className={`lang-btn ${lang === l ? 'active' : ''}`} onClick={() => setLang(l)}>{l.toUpperCase()}</button>
                ))}
              </div>
              <button className="icon-btn" onClick={() => setModal({ title: 'Reminders', content: <p>Next two-week follow-up scheduled for <strong>{p.nextFollowUpDate}</strong>.</p> })}>
                <Bell size={18} /><span className="notif-badge">3</span>
              </button>
              <button className="profile-chip" onClick={openProfileModal}>
                <span className="avatar-circle">{initials}</span>
                <span className="profile-chip-meta"><span className="profile-chip-name">{p.fullName.split(' ')[0]}</span><span className="profile-chip-plan">{p.tier}</span></span>
              </button>
            </div>
          </header>

          {role === 'user' && topFlag && (
            <div className={`global-safety-banner ${topFlag.severity === 'warning' ? 'warning' : ''}`}>
              <div>
                <strong>🛡️ {lang === 'rw' ? topFlag.titleRw : topFlag.titleEn}</strong>
                <div style={{ fontSize: '0.82rem', marginTop: 2 }}>{lang === 'rw' ? topFlag.msgRw : topFlag.msgEn}</div>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => { setRole('professional'); setView('pro-escalations'); }}>Dietitian Queue</button>
            </div>
          )}

          <main className="main-content">
            {view === 'dashboard' && <DashboardPage data={data} lang={lang} unitMode={unitMode} onNavigate={setView} onQuickWater={async () => { await api.setHydration(p.id, (p.hydrationTodayCups || 0) + 1); await refresh(); pushToast('💧 +250 ml logged'); }} onOpenSwap={openSwapModal} />}
            {view === 'assessment' && <AssessmentPage data={data} lang={lang} onSave={async body => { await api.saveAssessment(p.id, body); await refresh(); setView('dashboard'); pushToast('Assessment saved & plan recalculated!'); }} />}
            {view === 'meal-plans' && <MealPlansPage data={data} lang={lang} unitMode={unitMode} onGenerate={async (d, o) => { await api.generateMealPlan(p.id, d, o); await refresh(); pushToast(`Generated ${d}-day Rwandan meal plan!`); }} onReplaceMeal={async (d, s) => { await api.replaceMeal(p.id, d, s); await refresh(); pushToast('Single meal replaced!'); }} onOpenSwap={openSwapModal} onPrint={handlePrint} />}
            {view === 'foods' && <FoodsPage data={data} lang={lang} onInspectSubs={(f, g) => openSwapModal(0, null, null, f, g)} />}
            {view === 'assistant' && <AssistantPage data={data} lang={lang} onSend={async msg => { await api.askAssistant(p.id, msg, lang); await refresh(); }} />}
            {view === 'followup' && <FollowUpPage data={data} lang={lang} onRecord={async body => { await api.recordFollowUp(p.id, body); await refresh(); pushToast('Follow-up saved & history preserved!'); }} />}
            {view === 'activity' && <ActivityPage data={data} lang={lang} onSetWater={async c => { await api.setHydration(p.id, c); await refresh(); }} onToggleHabit={async k => { await api.toggleHabit(p.id, k); await refresh(); }} onLogActivity={async b => { await api.logActivity(p.id, b); await refresh(); pushToast('Activity logged!'); }} />}
            {view === 'shopping' && <ShoppingPage data={data} lang={lang} />}
            {view === 'education' && <EducationPage data={data} lang={lang} onReadArticle={a => setModal({ title: lang === 'rw' ? a.titleRw : a.titleEn, content: <p style={{ lineHeight: 1.7 }}>{lang === 'rw' ? a.bodyRw : a.bodyEn}</p> })} />}
            {view === 'reports' && <ReportsPage lang={lang} onPrint={handlePrint} />}
            {view === 'settings' && <SettingsPage data={data} onSaveSettings={async b => { await api.updateSettings(p.id, b); await refresh(); pushToast('Settings saved!'); }} onReset={async () => { await api.resetDemo(); await refresh(); pushToast('Demo reset!'); }} />}
            {(view === 'pro-clients' || view === 'pro-escalations') && <ProPortalPage data={data} escalationsOnly={view === 'pro-escalations'} onApprove={async cid => { await api.proApprovePlan(cid); await refresh(); pushToast('Meal plan approved by Dietitian!'); }} onAddNote={async (cid, note) => { await api.proAddNote(cid, note); await refresh(); pushToast('Clinical note added!'); }} />}
            {view.startsWith('admin-') && <AdminPortalPage data={data} subView={view} onAddFood={async b => { await api.adminAddFood(b); await refresh(); pushToast('Verified food added to DB!'); }} />}
          </main>
        </div>
      </div>

      {modal && <Modal title={modal.title} onClose={() => setModal(null)}>{modal.content}</Modal>}
      <div className="toast-stack">{toasts.map(t => <div key={t.id} className="toast">{t.text}</div>)}</div>
      <div className="print-only" dangerouslySetInnerHTML={{ __html: printHtml }} />
    </>
  );
}
