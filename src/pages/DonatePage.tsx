import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ShieldCheck,
  Thermometer,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { useLarder } from '../context/LarderContext';
import { PHOTO_PRESETS, STORAGE_TEMP_RULES } from '../data/seed';
import type { FoodCategory, SafetyChecklist, StorageTier } from '../types';
import {
  estimateCo2Kg,
  evaluateSafetyScore,
  isTemperatureSafe,
} from '../utils/matching';

const CATEGORIES: FoodCategory[] = [
  'Fresh Produce',
  'Baked Goods',
  'Prepared Meals',
  'Dairy & Chilled',
  'Pantry Staples',
  'Beverages',
];

const DIETARY_OPTIONS = ['Vegetarian', 'Vegan', 'Halal', 'Gluten-Free', 'Dairy-Free', 'Organic', 'Nut-Free', 'High-Protein'];
const ALLERGEN_OPTIONS = ['None', 'Gluten', 'Dairy', 'Eggs', 'Soy', 'Nuts', 'Sesame'];

const STEPS = [
  { id: 1, label: 'Food Details' },
  { id: 2, label: 'Quantity & Window' },
  { id: 3, label: 'Safety Check' },
  { id: 4, label: 'Pickup & Publish' },
];

export function DonatePage() {
  const navigate = useNavigate();
  const { addDonation, organisations } = useLarder();
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Step 1
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<FoodCategory>('Fresh Produce');
  const [dietaryTags, setDietaryTags] = useState<string[]>(['Vegetarian']);
  const [allergens, setAllergens] = useState<string[]>(['None']);
  const [imageUrl, setImageUrl] = useState(PHOTO_PRESETS[0].url);

  // Step 2
  const [quantityKg, setQuantityKg] = useState<number>(24);
  const [storageTier, setStorageTier] = useState<StorageTier>('Chilled');
  const [packaging, setPackaging] = useState('2 sealed food-safe crates');
  const [hoursWindow, setHoursWindow] = useState<number>(4);

  // Step 3 — Safety
  const [safety, setSafety] = useState<SafetyChecklist>({
    temperatureC: 3.4,
    temperaturePass: true,
    packagingSealed: true,
    withinUseBy: true,
    allergensLabelled: true,
    noCrossContamination: true,
    storedProperly: true,
    notes: 'Packed clean during closing inspection.',
  });

  // Step 4 — Pickup
  const [donorName, setDonorName] = useState('Harborview Bakery & Kitchen');
  const [neighborhood, setNeighborhood] = useState('Harborview');
  const [pickupNotes, setPickupNotes] = useState('Side service entrance on Canal Street. Ring bell for shift lead.');

  useEffect(() => {
    document.title = 'Log Surplus Donation | Larder';
  }, []);

  const estimatedServings = Math.max(1, Math.round(quantityKg * 2.5));
  const safetySummary = useMemo(
    () => evaluateSafetyScore(safety, storageTier),
    [safety, storageTier]
  );
  const tempSafe = isTemperatureSafe(storageTier, safety.temperatureC);
  const topMatchOrg = useMemo(() => {
    return organisations.find((o) => o.storageSupport.includes(storageTier)) ?? organisations[0];
  }, [organisations, storageTier]);

  const toggleTag = (list: string[], setList: (v: string[]) => void, value: string, exclusiveNone = false) => {
    if (exclusiveNone && value === 'None') {
      setList(['None']);
      return;
    }
    const base = exclusiveNone ? list.filter((i) => i !== 'None') : list;
    if (base.includes(value)) {
      const next = base.filter((i) => i !== value);
      setList(exclusiveNone && next.length === 0 ? ['None'] : next);
    } else {
      setList([...base, value]);
    }
  };

  const validateStep = (targetStep: number): boolean => {
    const next: Record<string, string> = {};
    if (targetStep === 1) {
      if (title.trim().length < 4) {
        next.title = 'Enter a clear donation title (at least 4 characters).';
      }
    }
    if (targetStep === 2) {
      if (!quantityKg || quantityKg <= 0) {
        next.quantityKg = 'Weight must be greater than 0 kg.';
      }
      if (packaging.trim().length < 3) {
        next.packaging = 'Describe the container or crate type.';
      }
    }
    if (targetStep === 4) {
      if (donorName.trim().length < 2) next.donorName = 'Enter the donor site name.';
      if (pickupNotes.trim().length < 6) next.pickupNotes = 'Add concise pickup instructions for couriers.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const goNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(4, s + 1));
    }
  };

  const handleStorageChange = (nextTier: StorageTier) => {
    setStorageTier(nextTier);
    const defaults: Record<StorageTier, number> = {
      Ambient: 19,
      Chilled: 3.2,
      Frozen: -19,
      'Hot Hold': 66,
    };
    setSafety((prev) => ({
      ...prev,
      temperatureC: defaults[nextTier],
      temperaturePass: true,
    }));
  };

  const handlePublish = () => {
    if (!validateStep(1) || !validateStep(2) || !validateStep(4)) return;

    const status = safetySummary.isClear ? 'Safety Verified' : 'Held / Review';
    const created = addDonation({
      title: title.trim(),
      donorId: 'donor-harbor',
      donorName: donorName.trim(),
      donorNeighborhood: neighborhood,
      category,
      quantityKg,
      estimatedServings,
      storageTier,
      packaging: packaging.trim(),
      dietaryTags,
      allergens,
      readyFrom: new Date().toISOString(),
      pickupDeadline: new Date(Date.now() + hoursWindow * 3600 * 1000).toISOString(),
      pickupNotes: pickupNotes.trim(),
      imageUrl,
      status,
      safety: {
        ...safety,
        temperaturePass: tempSafe,
        verifiedBy: safetySummary.isClear ? 'Shift Lead (Self-Verified)' : undefined,
        verifiedAt: safetySummary.isClear ? new Date().toISOString() : undefined,
      },
    });

    if (created.status === 'Held / Review') {
      navigate('/app/safety');
    } else {
      navigate('/app/matches');
    }
  };

  const previewStatus = safetySummary.isClear ? 'Safety Verified' : 'Held / Review';

  return (
    <div>
      <div className="page-head">
        <div>
          <span className="eyebrow">Surplus Composer</span>
          <h1 className="page-head__title">Log a Food Donation</h1>
          <p className="page-head__sub">
            Clear details and temperature checks help nearby pantries claim your lot in minutes.
          </p>
        </div>
        <StatusBadge status={previewStatus} />
      </div>

      {/* Stepper */}
      <nav aria-label="Donation creation steps" className="stepper">
        {STEPS.map((s) => {
          const isDone = step > s.id;
          const isActive = step === s.id;
          return (
            <button
              key={s.id}
              type="button"
              className={`stepper__item ${isActive ? 'stepper__item--active' : ''} ${isDone ? 'stepper__item--done' : ''}`}
              aria-current={isActive ? 'step' : undefined}
              onClick={() => {
                if (s.id < step || validateStep(step)) setStep(s.id);
              }}
            >
              <span className="stepper__num tabular">
                {isDone ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : s.id}
              </span>
              <span className="stepper__label" style={{ fontFamily: 'var(--font-display)', fontSize: '0.84rem', fontWeight: 700, color: 'var(--color-forest-900)' }}>
                {s.label}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="dash-split">
        {/* Form Column */}
        <section className="panel panel__body">
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>1. Food details &amp; allergens</h2>

              <div className="field">
                <label htmlFor="don-title" className="field__label">Listing title</label>
                <span id="don-title-hint" className="field__hint">Be specific about items so pantries can plan distribution.</span>
                <input
                  id="don-title"
                  type="text"
                  className="input"
                  placeholder="e.g., Fresh sourdough loaves & herb focaccia"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
                  }}
                  aria-invalid={Boolean(errors.title)}
                  aria-describedby={errors.title ? 'don-title-err' : 'don-title-hint'}
                />
                {errors.title && (
                  <span id="don-title-err" className="field__error">
                    <AlertTriangle size={13} aria-hidden="true" />
                    {errors.title}
                  </span>
                )}
              </div>

              <div className="field">
                <label htmlFor="don-category" className="field__label">Food category</label>
                <select
                  id="don-category"
                  className="select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as FoodCategory)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="field">
                <span className="field__label">Dietary attributes</span>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  {DIETARY_OPTIONS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className="filter-pill"
                      aria-pressed={dietaryTags.includes(tag)}
                      onClick={() => toggleTag(dietaryTags, setDietaryTags, tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <span className="field__label">Declared allergens</span>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  {ALLERGEN_OPTIONS.map((alg) => (
                    <button
                      key={alg}
                      type="button"
                      className="filter-pill"
                      aria-pressed={allergens.includes(alg)}
                      onClick={() => toggleTag(allergens, setAllergens, alg, true)}
                    >
                      {alg}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <span className="field__label">Listing photo preset</span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '0.5rem' }}>
                  {PHOTO_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={imageUrl === preset.url}
                      onClick={() => setImageUrl(preset.url)}
                      style={{
                        padding: 0,
                        borderRadius: 'var(--radius-sm)',
                        overflow: 'hidden',
                        border:
                          imageUrl === preset.url
                            ? '2.5px solid var(--color-forest-900)'
                            : '1px solid var(--color-border)',
                        background: 'var(--color-surface)',
                      }}
                    >
                      <img
                        src={preset.url}
                        alt={preset.label}
                        style={{ width: '100%', height: 64, objectFit: 'cover' }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>2. Quantity, storage &amp; pickup window</h2>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="don-kg" className="field__label">Total estimated weight (kg)</label>
                  <input
                    id="don-kg"
                    type="number"
                    min={1}
                    max={2000}
                    className="input tabular"
                    value={quantityKg}
                    onChange={(e) => setQuantityKg(Number(e.target.value))}
                    aria-invalid={Boolean(errors.quantityKg)}
                    aria-describedby={errors.quantityKg ? 'don-kg-err' : undefined}
                  />
                  {errors.quantityKg && (
                    <span id="don-kg-err" className="field__error">{errors.quantityKg}</span>
                  )}
                  <span className="field__hint tabular">
                    ≈ {estimatedServings} meals · {estimateCo2Kg(quantityKg)} kg CO₂e saved
                  </span>
                </div>

                <div className="field">
                  <label htmlFor="don-window" className="field__label">Pickup deadline</label>
                  <select
                    id="don-window"
                    className="select"
                    value={hoursWindow}
                    onChange={(e) => setHoursWindow(Number(e.target.value))}
                  >
                    <option value={2}>Within 2 hours (Urgent)</option>
                    <option value={4}>Within 4 hours</option>
                    <option value={6}>Within 6 hours</option>
                    <option value={12}>Within 12 hours</option>
                    <option value={24}>Within 24 hours</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <span className="field__label">Storage requirement</span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))', gap: '0.5rem' }}>
                  {(['Ambient', 'Chilled', 'Frozen', 'Hot Hold'] as StorageTier[]).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      className="filter-pill"
                      style={{ justifyContent: 'center', minHeight: 44 }}
                      aria-pressed={storageTier === tier}
                      onClick={() => handleStorageChange(tier)}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
                <span className="field__hint">{STORAGE_TEMP_RULES[storageTier].guide}</span>
              </div>

              <div className="field">
                <label htmlFor="don-pack" className="field__label">Packaging description</label>
                <input
                  id="don-pack"
                  type="text"
                  className="input"
                  value={packaging}
                  onChange={(e) => setPackaging(e.target.value)}
                  placeholder="e.g., 3 sealed thermal totes, 20 kraft trays"
                  aria-invalid={Boolean(errors.packaging)}
                />
                {errors.packaging && <span className="field__error">{errors.packaging}</span>}
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>3. Safety &amp; cold-chain checklist</h2>
                <span className={`chip tabular ${safetySummary.isClear ? 'chip--lime' : 'chip--orange'}`}>
                  {safetySummary.passedCount} / {safetySummary.totalChecks} passed
                </span>
              </div>

              <div className="panel panel--cream" style={{ padding: '1rem' }}>
                <div className="field">
                  <label htmlFor="don-temp" className="field__label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Thermometer size={15} aria-hidden="true" />
                    Measured temperature (°C) — {STORAGE_TEMP_RULES[storageTier].label}
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <input
                      id="don-temp"
                      type="number"
                      step="0.1"
                      className="input tabular"
                      style={{ maxWidth: 160 }}
                      value={safety.temperatureC ?? ''}
                      onChange={(e) => {
                        const val = e.target.value === '' ? null : Number(e.target.value);
                        setSafety((prev) => ({
                          ...prev,
                          temperatureC: val,
                          temperaturePass: isTemperatureSafe(storageTier, val),
                        }));
                      }}
                    />
                    {tempSafe ? (
                      <span className="status-badge status-badge--safety-verified">
                        <CheckCircle2 size={13} aria-hidden="true" />
                        Within safe zone
                      </span>
                    ) : (
                      <span className="status-badge status-badge--held">
                        <AlertTriangle size={13} aria-hidden="true" />
                        Outside safe range — will place on hold
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {(
                [
                  { key: 'packagingSealed', label: 'Packaging is clean, sealed, and leak-free' },
                  { key: 'withinUseBy', label: 'Items are within safe use-by / serving duration' },
                  { key: 'allergensLabelled', label: 'Major allergens are visibly tagged on crates' },
                  { key: 'noCrossContamination', label: 'No raw/cooked cross-contamination risk' },
                  { key: 'storedProperly', label: 'Held continuously in compliant storage until pickup' },
                ] as const
              ).map((item) => (
                <label
                  key={item.key}
                  className={`check-row ${safety[item.key] ? 'check-row--checked' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={safety[item.key]}
                    onChange={(e) =>
                      setSafety((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                  />
                  <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-forest-900)' }}>
                    {item.label}
                  </span>
                </label>
              ))}

              <div className="field">
                <label htmlFor="don-safety-notes" className="field__label">Inspector notes (optional)</label>
                <textarea
                  id="don-safety-notes"
                  className="textarea"
                  value={safety.notes}
                  onChange={(e) => setSafety((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Cooling time, packaging condition, or handling notes..."
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>4. Pickup logistics &amp; publish</h2>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="don-org" className="field__label">Donor site name</label>
                  <input
                    id="don-org"
                    type="text"
                    className="input"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    aria-invalid={Boolean(errors.donorName)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="don-hood" className="field__label">Neighborhood corridor</label>
                  <select
                    id="don-hood"
                    className="select"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                  >
                    <option value="Harborview">Harborview</option>
                    <option value="Eastside Market">Eastside Market</option>
                    <option value="Southpark">Southpark</option>
                    <option value="Riverfront">Riverfront</option>
                    <option value="Oakridge">Oakridge</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label htmlFor="don-pickup-notes" className="field__label">Courier handover instructions</label>
                <textarea
                  id="don-pickup-notes"
                  className="textarea"
                  value={pickupNotes}
                  onChange={(e) => setPickupNotes(e.target.value)}
                  aria-invalid={Boolean(errors.pickupNotes)}
                />
                {errors.pickupNotes && <span className="field__error">{errors.pickupNotes}</span>}
              </div>

              <div className="panel panel--cream" style={{ padding: '1rem' }}>
                <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-forest-700)' }}>
                  Suggested top match on publish
                </div>
                <div style={{ marginTop: 6, fontWeight: 800, color: 'var(--color-forest-900)' }}>
                  {topMatchOrg.name}
                </div>
                <div style={{ fontSize: '0.83rem', color: 'var(--color-ink-600)', marginTop: 2 }}>
                  {topMatchOrg.neighborhood} · Supports {storageTier} · Open until {topMatchOrg.openUntil}
                </div>
              </div>
            </div>
          )}

          {/* Step navigation controls */}
          <div
            style={{
              marginTop: '1.75rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid var(--color-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
          >
            {step > 1 ? (
              <button type="button" className="btn btn--secondary" onClick={() => setStep((s) => s - 1)}>
                <ArrowLeft size={15} aria-hidden="true" />
                Back
              </button>
            ) : (
              <span />
            )}

            {step < 4 ? (
              <button type="button" className="btn btn--primary" onClick={goNext}>
                Continue
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                className={safetySummary.isClear ? 'btn btn--primary' : 'btn btn--accent'}
                onClick={handlePublish}
              >
                <ShieldCheck size={16} aria-hidden="true" />
                {safetySummary.isClear ? 'Publish Verified Donation' : 'Save to Safety Review'}
              </button>
            )}
          </div>
        </section>

        {/* Live Listing Preview Rail */}
        <aside className="panel" style={{ overflow: 'hidden', position: 'sticky', top: 'calc(var(--topbar-height) + 1rem)' }} aria-label="Live donation preview">
          <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-cream-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-ink-600)' }}>
              Live Organisation Preview
            </span>
            <StatusBadge status={previewStatus} />
          </div>
          <img
            src={imageUrl}
            alt="Preview of donation lot"
            style={{ width: '100%', height: 185, objectFit: 'cover' }}
          />
          <div style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>
              {title.trim() || 'Untitled surplus donation'}
            </h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--color-ink-600)' }}>
              {donorName} · {neighborhood}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              <span className="chip chip--forest tabular">{quantityKg} kg · ~{estimatedServings} meals</span>
              <span className="chip">{category}</span>
              <span className="chip">{storageTier}</span>
            </div>
            <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--color-border)', fontSize: '0.8rem', color: 'var(--color-ink-600)', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div>
                <strong>Pickup window:</strong> Next {hoursWindow} hours
              </div>
              <div>
                <strong>Safety check:</strong> {safetySummary.passedCount}/{safetySummary.totalChecks} checks passed
              </div>
              <div>
                <strong>Allergens:</strong> {allergens.join(', ')}
              </div>
              <div>
                <strong>Impact estimate:</strong> {estimateCo2Kg(quantityKg)} kg CO₂e avoided
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
