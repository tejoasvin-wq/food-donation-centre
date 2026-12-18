import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Thermometer,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { useLarder } from '../context/LarderContext';
import { STORAGE_TEMP_RULES } from '../data/seed';
import type { SafetyChecklist } from '../types';
import { evaluateSafetyScore, isTemperatureSafe } from '../utils/matching';

export function SafetyPage() {
  const { donations, updateSafetyChecklist } = useLarder();
  const initialTarget =
    donations.find((d) => d.status === 'Held / Review' || d.status === 'Listed') ?? donations[0];
  const [selectedId, setSelectedId] = useState(initialTarget?.id ?? '');

  const active = donations.find((d) => d.id === selectedId) ?? donations[0];
  const [draft, setDraft] = useState<SafetyChecklist>(active.safety);
  const [verifierName, setVerifierName] = useState('M. Patel (Food Safety Lead)');

  useEffect(() => {
    document.title = 'Safety Checklist | Larder';
  }, []);

  useEffect(() => {
    if (active) {
      setDraft(active.safety);
    }
  }, [active?.id]);

  const evalResult = useMemo(
    () => (active ? evaluateSafetyScore(draft, active.storageTier) : null),
    [draft, active]
  );

  const tempSafe = active ? isTemperatureSafe(active.storageTier, draft.temperatureC) : false;

  // Map temperature (-25..80°C) onto visual safe-zone ruler pointer
  const pointerPct = useMemo(() => {
    const t = draft.temperatureC ?? 20;
    const clamped = Math.max(-25, Math.min(80, t));
    if (clamped <= -10) return ((clamped + 25) / 15) * 22; // Frozen
    if (clamped <= 5) return 22 + ((clamped + 10) / 15) * 22; // Chilled
    if (clamped < 60) return 44 + ((clamped - 5) / 55) * 34; // Danger
    return 78 + ((clamped - 60) / 20) * 22; // Hot hold
  }, [draft.temperatureC]);

  if (!active || !evalResult) return null;

  const handleSave = (status: 'Safety Verified' | 'Held / Review') => {
    updateSafetyChecklist(
      active.id,
      {
        ...draft,
        temperaturePass: tempSafe,
        verifiedBy: verifierName.trim() || 'Safety Reviewer',
        verifiedAt: new Date().toISOString(),
      },
      status
    );
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <span className="eyebrow">Cold-Chain &amp; Food Safety Protocol</span>
          <h1 className="page-head__title">Safety Checklist &amp; Verification</h1>
          <p className="page-head__sub">
            Verify temperature, sealing, and allergen tags before releasing any lot for pantry matching.
          </p>
        </div>
        <Link to="/app/matches" className="btn btn--secondary">
          Go to matching
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>

      <div className="dash-split" style={{ gridTemplateColumns: undefined }}>
        {/* Left: Active Verification Inspector */}
        <section className="panel panel__body" style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', paddingBottom: '1rem', borderBottom: '1px solid var(--color-border)' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className="tabular" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-ink-500)' }}>
                  {active.referenceCode}
                </span>
                <StatusBadge status={active.status} />
                <span className="chip">{active.storageTier}</span>
              </div>
              <h2 style={{ marginTop: 6, fontSize: '1.3rem', fontWeight: 800 }}>{active.title}</h2>
              <p style={{ fontSize: '0.86rem', color: 'var(--color-ink-600)', marginTop: 2 }}>
                {active.donorName} · {active.quantityKg} kg · Allergens: {active.allergens.join(', ')}
              </p>
            </div>
            <span className={`chip tabular ${evalResult.isClear ? 'chip--lime' : 'chip--orange'}`}>
              {evalResult.passedCount} / {evalResult.totalChecks} checks passed
            </span>
          </div>

          {/* Temperature Safe-Zone Ruler */}
          <div className="panel panel--cream" style={{ padding: '1.15rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
              <div>
                <label
                  htmlFor="safety-temp-input"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.9rem', color: 'var(--color-forest-900)' }}
                >
                  <Thermometer size={16} aria-hidden="true" />
                  Temperature Verification — {STORAGE_TEMP_RULES[active.storageTier].label}
                </label>
                <p style={{ fontSize: '0.8rem', color: 'var(--color-ink-600)', marginTop: 2 }}>
                  {STORAGE_TEMP_RULES[active.storageTier].guide}
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  id="safety-temp-input"
                  type="number"
                  step="0.1"
                  className="input tabular"
                  style={{ width: 108, minHeight: 40 }}
                  value={draft.temperatureC ?? ''}
                  onChange={(e) => {
                    const nextVal = e.target.value === '' ? null : Number(e.target.value);
                    setDraft((prev) => ({
                      ...prev,
                      temperatureC: nextVal,
                      temperaturePass: isTemperatureSafe(active.storageTier, nextVal),
                    }));
                  }}
                />
                <span style={{ fontWeight: 700, color: 'var(--color-forest-900)' }}>°C</span>
              </div>
            </div>

            <div style={{ position: 'relative', paddingTop: 14, paddingBottom: 4 }}>
              {/* Pointer triangle */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: 0,
                  left: `calc(${pointerPct}% - 7px)`,
                  width: 0,
                  height: 0,
                  borderLeft: '7px solid transparent',
                  borderRight: '7px solid transparent',
                  borderTop: `10px solid ${tempSafe ? '#113826' : '#C63B2D'}`,
                  transition: 'left 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
              <div className="temp-ruler" aria-hidden="true">
                <div className="temp-ruler__zone-frozen" />
                <div className="temp-ruler__zone-chilled" />
                <div className="temp-ruler__zone-danger" />
                <div className="temp-ruler__zone-hot" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '22% 22% 34% 22%', marginTop: 6, fontSize: '0.7rem', fontWeight: 700, color: 'var(--color-ink-600)', textAlign: 'center' }}>
                <span>Frozen (≤-18°C)</span>
                <span>Chilled (0–4°C)</span>
                <span style={{ color: 'var(--color-coral-600)' }}>Danger Zone</span>
                <span>Hot Hold (≥63°C)</span>
              </div>
            </div>
          </div>

          {/* Checklist Toggles */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {(
              [
                {
                  key: 'packagingSealed',
                  title: 'Packaging sealed & structurally intact',
                  hint: 'No torn film, crushed crates, leaking trays, or broken tamper seals.',
                },
                {
                  key: 'withinUseBy',
                  title: 'Within use-by / safe redistribution window',
                  hint: 'Prepared foods cooled quickly and within local health-code transfer window.',
                },
                {
                  key: 'allergensLabelled',
                  title: 'Allergens clearly identified on container',
                  hint: 'Gluten, dairy, nuts, soy, eggs, and sesame labelled prior to handover.',
                },
                {
                  key: 'noCrossContamination',
                  title: 'Zero cross-contamination indicators',
                  hint: 'Ready-to-eat items stored separately from raw ingredients.',
                },
                {
                  key: 'storedProperly',
                  title: 'Held in compliant storage prior to pickup',
                  hint: 'Refrigerated, frozen, dry-ambient, or hot-held continuously.',
                },
              ] as const
            ).map((item) => (
              <label
                key={item.key}
                className={`check-row ${draft[item.key] ? 'check-row--checked' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={draft[item.key]}
                  onChange={(e) => setDraft((prev) => ({ ...prev, [item.key]: e.target.checked }))}
                />
                <span>
                  <span style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-forest-900)' }}>
                    {item.title}
                  </span>
                  <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--color-ink-600)', marginTop: 2 }}>
                    {item.hint}
                  </span>
                </span>
              </label>
            ))}
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="verifier-name" className="field__label">Verified by</label>
              <input
                id="verifier-name"
                type="text"
                className="input"
                value={verifierName}
                onChange={(e) => setVerifierName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="safety-notes" className="field__label">Remediation / inspection note</label>
              <input
                id="safety-notes"
                type="text"
                className="input"
                value={draft.notes}
                onChange={(e) => setDraft((prev) => ({ ...prev, notes: e.target.value }))}
              />
            </div>
          </div>

          {!evalResult.isClear && (
            <div className="alert-strip" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
                <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                <div style={{ fontSize: '0.84rem' }}>
                  <strong>Cannot clear for matching yet.</strong> Missing:{' '}
                  {evalResult.failedItems.join(' · ')}
                </div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => handleSave('Held / Review')}
            >
              <AlertTriangle size={15} aria-hidden="true" />
              Hold for Review
            </button>
            <button
              type="button"
              className="btn btn--primary"
              disabled={!evalResult.isClear}
              onClick={() => handleSave('Safety Verified')}
            >
              <ShieldCheck size={16} aria-hidden="true" />
              Approve Safety Verified
            </button>
          </div>
        </section>

        {/* Right: Inspection Queue */}
        <aside className="panel" aria-label="Inspection queue">
          <div className="panel__header">
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Inspection Queue</h2>
            <span className="chip tabular">{donations.length} lots</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {donations.map((d) => {
              const isSelected = d.id === active.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedId(d.id)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.95rem 1.25rem',
                    border: 'none',
                    borderBottom: '1px solid var(--color-border)',
                    borderLeft: isSelected ? '4px solid var(--color-forest-900)' : '4px solid transparent',
                    backgroundColor: isSelected ? 'var(--color-forest-50)' : 'var(--color-surface)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span className="tabular" style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-ink-500)' }}>
                      {d.referenceCode}
                    </span>
                    <StatusBadge status={d.status} />
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-forest-900)' }}>
                    {d.title}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-ink-600)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    {d.safety.temperaturePass ? (
                      <CheckCircle2 size={13} color="var(--color-forest-700)" aria-hidden="true" />
                    ) : (
                      <AlertTriangle size={13} color="var(--color-coral-600)" aria-hidden="true" />
                    )}
                    <span className="tabular">
                      {d.safety.temperatureC !== null ? `${d.safety.temperatureC}°C` : 'Temp pending'} · {d.storageTier}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
