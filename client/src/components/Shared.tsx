import React from 'react';
import type { Lang, UnitMode } from '../types';
import { tr } from '../i18n/translations';

export function formatQty(item: any, unitMode: UnitMode, lang: Lang): string {
  const hh = lang === 'rw' ? item.household.rw : item.household.en;
  if (unitMode === 'grams') return `${item.grams} g`;
  if (unitMode === 'household') return hh;
  return `${item.grams} g • ${hh}`;
}

export function ProgressBar({
  label, actual, target, unit, colorClass = ''
}: { label: string; actual: number; target: number; unit: string; colorClass?: string }) {
  const pct = target > 0 ? Math.min(100, Math.round((actual / target) * 100)) : 0;
  const ok = actual >= target * 0.85 && actual <= target * 1.15;
  return (
    <div className="progress-row">
      <div className="progress-header">
        <span>{label}</span>
        <span style={{ color: ok ? 'var(--emerald-700)' : 'var(--text-secondary)' }}>
          {actual} / {target} {unit} ({pct}%)
        </span>
      </div>
      <div className="progress-track">
        <div className={`progress-fill ${colorClass}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function MealCard({
  meal, dayIdx, lang, unitMode, compact, onReplaceMeal, onOpenSwap
}: {
  meal: any; dayIdx: number; lang: Lang; unitMode: UnitMode; compact?: boolean;
  onReplaceMeal?: (dayIdx: number, slotKey: string) => void;
  onOpenSwap?: (dayIdx: number, mealId: string, itemIdx: number, foodId: string, grams: number) => void;
}) {
  return (
    <div className="meal-card">
      <div className="meal-card-top">
        <div>
          <div className="meal-slot-badge">🍽️ {tr(lang, meal.slotKey)}</div>
          <div className="meal-name">{lang === 'rw' ? meal.titleRw : meal.titleEn}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <span className="meal-kcal-pill">{meal.totals.kcal} kcal</span>
          {!compact && onReplaceMeal && (
            <button className="btn btn-secondary btn-sm" onClick={() => onReplaceMeal(dayIdx, meal.slotKey)}>
              ↻ {lang === 'rw' ? 'Hindura Ifunguro' : 'Replace Meal'}
            </button>
          )}
        </div>
      </div>

      <div className="food-item-list">
        {meal.items.map((it: any, idx: number) => (
          <div className="food-item-row" key={`${meal.id}_${idx}`}>
            <div>
              <div className="food-item-name">{lang === 'rw' ? it.nameRw : it.nameEn}</div>
              <div className="food-item-sub">
                {lang === 'rw' ? it.nameEn : it.nameRw} &bull; {it.kcal} kcal &bull; ~{it.costRwf.toLocaleString()} RWF
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <span className="food-qty-chip">{formatQty(it, unitMode, lang)}</span>
              {onOpenSwap && (
                <button className="btn btn-secondary btn-sm" onClick={() => onOpenSwap(dayIdx, meal.id, idx, it.foodId, it.grams)}>
                  ⇄ {lang === 'rw' ? 'Simbuza' : 'Swap'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="macro-strip">
        <span className="badge badge-gold">{tr(lang, 'carbs')}: {meal.totals.carbs} g</span>
        <span className="badge badge-emerald">{tr(lang, 'protein')}: {meal.totals.protein} g</span>
        <span className="badge badge-teal">{tr(lang, 'fat')}: {meal.totals.fat} g</span>
        <span className="badge badge-plum">{tr(lang, 'fibre')}: {meal.totals.fibre} g</span>
        <span className="badge badge-neutral">{tr(lang, 'sodium')}: {meal.totals.sodium} mg</span>
      </div>

      {!compact && (
        <div className="meal-notes-box">
          <strong>{lang === 'rw' ? 'Uko bitegurwa' : 'Preparation'}:</strong> {lang === 'rw' ? meal.prepRw : meal.prepEn}
          <br />
          <strong>{lang === 'rw' ? 'Akamaro ku buzima' : 'Nutritional benefit'}:</strong> {lang === 'rw' ? meal.benefitRw : meal.benefitEn}
        </div>
      )}
    </div>
  );
}

export function WeightChart({ history }: { history: any[] }) {
  if (!history || history.length < 2) {
    return <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Log at least 2 weight records to view your trend curve.</p>;
  }
  const weights = history.map(h => h.weightKg);
  const minW = Math.min(...weights) - 2;
  const maxW = Math.max(...weights) + 2;
  const w = 520, h = 190, pad = 34;
  const pts = history.map((item, idx) => ({
    ...item,
    x: pad + (idx * (w - pad * 2)) / (history.length - 1),
    y: h - pad - ((item.weightKg - minW) / Math.max(1, maxW - minW)) * (h - pad * 2)
  }));
  const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaD = `${pathD} L ${pts[pts.length - 1].x.toFixed(1)} ${h - pad} L ${pts[0].x.toFixed(1)} ${h - pad} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="svg-chart" role="img" aria-label="Weight trend chart">
      <defs>
        <linearGradient id="reactAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#18B482" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#18B482" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="#DCE7E1" strokeWidth="1.5" />
      <path d={areaD} fill="url(#reactAreaGrad)" />
      <path d={pathD} fill="none" stroke="#0F5C47" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, idx) => (
        <g key={idx}>
          <circle cx={p.x} cy={p.y} r="5.5" fill="#E59824" stroke="#FFFFFF" strokeWidth="2.2" />
          <text x={p.x} y={p.y - 11} textAnchor="middle" fontSize="11" fontWeight="700" fill="#102720">{p.weightKg}kg</text>
          <text x={p.x} y={h - 10} textAnchor="middle" fontSize="10" fill="#6A857C">{String(p.date).slice(5)}</text>
        </g>
      ))}
    </svg>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="modal-backdrop" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-dialog">
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">&times;</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
