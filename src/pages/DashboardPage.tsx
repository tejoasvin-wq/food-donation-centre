import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  Plus,
  ShieldCheck,
  Thermometer,
  Truck,
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { ModalDialog } from '../components/ModalDialog';
import { RescueMap } from '../components/RescueMap';
import { StatusBadge } from '../components/StatusBadge';
import { useLarder } from '../context/LarderContext';
import { RECURRING_SCHEDULES } from '../data/seed';
import type { Donation, FoodCategory, StorageTier } from '../types';
import { estimateCo2Kg, formatTimeRemaining } from '../utils/matching';

const WEEKLY_DONOR_BARS = [
  { day: 'Mon', kg: 34 },
  { day: 'Tue', kg: 48 },
  { day: 'Wed', kg: 29 },
  { day: 'Thu', kg: 62 },
  { day: 'Fri', kg: 54 },
  { day: 'Sat', kg: 71 },
  { day: 'Sun', kg: 41 },
];

export function DashboardPage() {
  const { role, donations, organisations, updateDonationStatus, matchDonation } = useLarder();
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<FoodCategory | 'All'>('All');
  const [storageFilter, setStorageFilter] = useState<StorageTier | 'All'>('All');
  const [mapFocusId, setMapFocusId] = useState<string>(donations[0]?.id ?? '');
  const [claimTarget, setClaimTarget] = useState<Donation | null>(null);
  const [claimSlot, setClaimSlot] = useState('16:30 – 17:00');
  const [claimMode, setClaimMode] = useState('Pantry Van #2');

  useEffect(() => {
    const titles = {
      donor: 'Donor Dashboard | Larder',
      organisation: 'Organisation Feed | Larder',
      coordinator: 'Coordinator Dispatch | Larder',
    };
    document.title = titles[role];
  }, [role]);

  const urgentLots = useMemo(
    () =>
      donations.filter(
        (d) =>
          (d.status === 'Expiring Soon' || d.status === 'Safety Verified') &&
          formatTimeRemaining(d.pickupDeadline).urgency === 'critical'
      ),
    [donations]
  );

  const heldLots = useMemo(() => donations.filter((d) => d.status === 'Held / Review'), [donations]);
  const totalRescuedKg = useMemo(
    () => donations.reduce((sum, d) => sum + d.quantityKg, 0),
    [donations]
  );
  const deliveredKg = useMemo(
    () =>
      donations.filter((d) => d.status === 'Delivered').reduce((sum, d) => sum + d.quantityKg, 0),
    [donations]
  );

  const filteredAvailable = useMemo(() => {
    return donations.filter((d) => {
      if (d.status === 'Delivered' || d.status === 'Held / Review' || d.status === 'Draft') {
        return false;
      }
      if (categoryFilter !== 'All' && d.category !== categoryFilter) return false;
      if (storageFilter !== 'All' && d.storageTier !== storageFilter) return false;
      return true;
    });
  }, [donations, categoryFilter, storageFilter]);

  /* ---------------- ROLE 1: DONOR DASHBOARD ---------------- */
  if (role === 'donor') {
    const activeCount = donations.filter((d) => d.status !== 'Delivered').length;
    const verifiedCount = donations.filter((d) => d.safety.verifiedBy).length;

    return (
      <div>
        <div className="page-head">
          <div>
            <span className="eyebrow">Donor Kitchen Console</span>
            <h1 className="page-head__title">Harborview Bakery &amp; Kitchen</h1>
            <p className="page-head__sub">
              Track active surplus crates, expiry countdowns, and pickup confirmations.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Link to="/app/safety" className="btn btn--secondary">
              <ShieldCheck size={16} aria-hidden="true" />
              Safety Check
            </Link>
            <Link to="/app/donate" className="btn btn--primary">
              <Plus size={16} aria-hidden="true" />
              Create Donation
            </Link>
          </div>
        </div>

        {urgentLots.length > 0 && (
          <div className="alert-strip alert-strip--orange" role="status">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
              <Clock size={18} aria-hidden="true" />
              <div>
                <strong>
                  {urgentLots.length} donation lot{urgentLots.length > 1 ? 's' : ''} expiring in under 2.5 hours.
                </strong>{' '}
                <span>{urgentLots[0].referenceCode} ({urgentLots[0].quantityKg} kg) needs match confirmation.</span>
              </div>
            </div>
            <Link to="/app/matches" className="btn btn--accent btn--sm">
              Match now
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        )}

        <div className="metric-ribbon">
          <div className="metric-ribbon__cell">
            <div className="metric-ribbon__label">Active lots</div>
            <div className="metric-ribbon__value tabular">{activeCount}</div>
            <div className="metric-ribbon__note">Awaiting pickup or transit</div>
          </div>
          <div className="metric-ribbon__cell">
            <div className="metric-ribbon__label">Total logged</div>
            <div className="metric-ribbon__value tabular">{totalRescuedKg} kg</div>
            <div className="metric-ribbon__note">{estimateCo2Kg(totalRescuedKg)} kg CO₂e avoided</div>
          </div>
          <div className="metric-ribbon__cell">
            <div className="metric-ribbon__label">Safety verified</div>
            <div className="metric-ribbon__value tabular">
              {verifiedCount}/{donations.length}
            </div>
            <div className="metric-ribbon__note">{heldLots.length} held for temp review</div>
          </div>
          <div className="metric-ribbon__cell">
            <div className="metric-ribbon__label">Handed off</div>
            <div className="metric-ribbon__value tabular">{deliveredKg} kg</div>
            <div className="metric-ribbon__note">Receipts issued automatically</div>
          </div>
        </div>

        <div className="dash-split">
          {/* Active Surplus Ledger */}
          <section className="panel" aria-label="Active donation ledger">
            <div className="panel__header">
              <div>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Live Surplus Ledger</h2>
                <p style={{ fontSize: '0.8rem', color: 'var(--color-ink-500)' }}>
                  Click any row to inspect temperature logs or advance handover status
                </p>
              </div>
              <Link to="/app/matches" className="btn btn--ghost btn--sm">
                Open route map
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <div className="table-wrap">
              <table className="ledger-table">
                <caption className="visually-hidden">
                  Current surplus food donations with quantity, window remaining, status, and actions
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Lot / Item</th>
                    <th scope="col">Volume</th>
                    <th scope="col">Window</th>
                    <th scope="col">Status</th>
                    <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {donations.map((d) => {
                    const timer = formatTimeRemaining(d.pickupDeadline);
                    return (
                      <tr key={d.id}>
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--color-forest-900)' }}>{d.title}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--color-ink-500)', marginTop: 2 }}>
                            <span className="tabular">{d.referenceCode}</span> · {d.category} · {d.storageTier}
                          </div>
                        </td>
                        <td className="tabular" style={{ whiteSpace: 'nowrap' }}>
                          <strong>{d.quantityKg} kg</strong>
                          <div style={{ fontSize: '0.74rem', color: 'var(--color-ink-500)' }}>
                            ~{d.estimatedServings} meals
                          </div>
                        </td>
                        <td style={{ minWidth: 118 }}>
                          {d.status === 'Delivered' ? (
                            <span style={{ fontSize: '0.78rem', color: 'var(--color-forest-700)', fontWeight: 600 }}>
                              Completed
                            </span>
                          ) : (
                            <>
                              <div
                                className="tabular"
                                style={{
                                  fontSize: '0.78rem',
                                  fontWeight: 700,
                                  color:
                                    timer.urgency === 'critical'
                                      ? 'var(--color-orange-700)'
                                      : 'var(--color-ink-700)',
                                  marginBottom: 4,
                                }}
                              >
                                {timer.label}
                              </div>
                              <div className="meter" style={{ height: 5 }}>
                                <div
                                  className={`meter__fill ${timer.urgency === 'critical' ? 'meter__fill--orange' : 'meter__fill--lime'}`}
                                  style={{ width: `${timer.progressPct}%` }}
                                />
                              </div>
                            </>
                          )}
                        </td>
                        <td>
                          <StatusBadge status={d.status} />
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn--secondary btn--sm"
                            onClick={() => setSelectedDonation(d)}
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Right rail: Weekly chart + Recurring schedule */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
            <section className="panel panel__body">
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Weekly Rescue Rhythm</h2>
                  <p style={{ fontSize: '0.78rem', color: 'var(--color-ink-500)' }}>Kilograms donated (simulated week)</p>
                </div>
                <span className="chip chip--forest tabular">339 kg</span>
              </div>
              <div style={{ width: '100%', height: 175 }} aria-label="Weekly bar chart of kilograms donated">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={WEEKLY_DONOR_BARS} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#4A5850' }} />
                    <Tooltip
                      cursor={{ fill: '#F5EFE4' }}
                      contentStyle={{ borderRadius: 8, border: '1px solid #DFD6C6', fontSize: 12 }}
                    />
                    <Bar dataKey="kg" name="Rescued (kg)" fill="#0D4A30" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="panel">
              <div className="panel__header" style={{ paddingBlock: '1rem' }}>
                <h2 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CalendarClock size={17} color="var(--color-forest-700)" aria-hidden="true" />
                  Recurring Pickups
                </h2>
              </div>
              <div style={{ padding: '0.4rem 1.25rem 1rem' }}>
                {RECURRING_SCHEDULES.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      padding: '0.85rem 0',
                      borderBottom: '1px solid var(--color-border)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 700, color: 'var(--color-forest-800)' }}>
                      <span>{item.day}</span>
                      <span className="tabular">{item.time}</span>
                    </div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--color-ink-900)', marginTop: 3 }}>
                      {item.item}
                    </div>
                    <div style={{ fontSize: '0.77rem', color: 'var(--color-ink-500)', marginTop: 2 }}>
                      Paired with {item.org}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        <DonationInspectDialog
          donation={selectedDonation}
          onClose={() => setSelectedDonation(null)}
          onAdvance={(id, next) => {
            updateDonationStatus(id, next);
            setSelectedDonation(null);
          }}
        />
      </div>
    );
  }

  /* ---------------- ROLE 2: ORGANISATION DASHBOARD ---------------- */
  if (role === 'organisation') {
    const myOrg = organisations[0]; // St. Jude Community Pantry
    const capacityPct = Math.round((myOrg.currentLoadKg / myOrg.maxCapacityKg) * 100);
    const openKg = Math.max(0, myOrg.maxCapacityKg - myOrg.currentLoadKg);

    return (
      <div>
        <div className="page-head">
          <div>
            <span className="eyebrow eyebrow--orange">Receiving Pantry Console</span>
            <h1 className="page-head__title">{myOrg.name}</h1>
            <p className="page-head__sub">
              Claim nearby safety-verified surplus matched to your cold-chain capacity.
            </p>
          </div>
          <Link to="/app/matches" className="btn btn--primary">
            Full matching view
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {/* Receiving Capacity Strip */}
        <div className="panel panel__body" style={{ marginBottom: 'var(--space-5)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.75rem', marginBottom: 10 }}>
            <div>
              <strong style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', color: 'var(--color-forest-900)' }}>
                Tonight&apos;s Intake Capacity
              </strong>
              <span style={{ marginLeft: 10, fontSize: '0.84rem', color: 'var(--color-ink-600)' }}>
                {myOrg.storageSupport.join(' · ')} racks active · Open until {myOrg.openUntil}
              </span>
            </div>
            <span className="tabular" style={{ fontFamily: 'var(--font-numeric)', fontWeight: 800, color: 'var(--color-forest-900)' }}>
              {openKg} kg open / {myOrg.maxCapacityKg} kg max
            </span>
          </div>
          <div className="meter" style={{ height: 10 }}>
            <div
              className={`meter__fill ${capacityPct > 80 ? 'meter__fill--orange' : ''}`}
              style={{ width: `${capacityPct}%` }}
            />
          </div>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: 'var(--space-5)' }}>
          {(['All', 'Fresh Produce', 'Baked Goods', 'Prepared Meals', 'Dairy & Chilled'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              className="filter-pill"
              aria-pressed={categoryFilter === cat}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
          <select
            aria-label="Filter by storage requirement"
            className="select"
            style={{ width: 'auto', minHeight: 36, fontSize: '0.82rem', paddingBlock: 0 }}
            value={storageFilter}
            onChange={(e) => setStorageFilter(e.target.value as StorageTier | 'All')}
          >
            <option value="All">All storage tiers</option>
            <option value="Ambient">Ambient</option>
            <option value="Chilled">Chilled</option>
            <option value="Frozen">Frozen</option>
            <option value="Hot Hold">Hot Hold</option>
          </select>
        </div>

        <div className="dash-split">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {filteredAvailable.length === 0 ? (
              <div className="panel empty-state">
                <div className="empty-state__icon">
                  <CheckCircle2 size={22} />
                </div>
                <strong>No donations match your current filter.</strong>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => {
                    setCategoryFilter('All');
                    setStorageFilter('All');
                  }}
                >
                  Clear filters
                </button>
              </div>
            ) : (
              filteredAvailable.map((d) => {
                const timer = formatTimeRemaining(d.pickupDeadline);
                const isClaimable = d.status === 'Safety Verified' || d.status === 'Expiring Soon';
                return (
                  <article
                    key={d.id}
                    className="panel"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(0, 130px) minmax(0, 1fr)',
                      overflow: 'hidden',
                      borderColor: mapFocusId === d.id ? 'var(--color-forest-900)' : undefined,
                      cursor: 'pointer',
                    }}
                    onClick={() => setMapFocusId(d.id)}
                  >
                    <img
                      src={d.imageUrl}
                      alt={d.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', minHeight: 140 }}
                    />
                    <div style={{ padding: '1rem 1.15rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.65rem' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <StatusBadge status={d.status} />
                          <span className="tabular" style={{ fontSize: '0.77rem', fontWeight: 700, color: timer.urgency === 'critical' ? 'var(--color-orange-700)' : 'var(--color-ink-500)' }}>
                            {timer.label}
                          </span>
                        </div>
                        <h2 style={{ marginTop: 8, fontSize: '1.05rem', fontWeight: 800 }}>{d.title}</h2>
                        <div style={{ fontSize: '0.82rem', color: 'var(--color-ink-600)', marginTop: 3 }}>
                          {d.donorName} · {d.donorNeighborhood} · <strong className="tabular">{d.quantityKg} kg</strong> (~{d.estimatedServings} meals)
                        </div>
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: 8 }}>
                          <span className="chip">{d.storageTier}</span>
                          {d.dietaryTags.slice(0, 2).map((t) => (
                            <span key={t} className="chip chip--forest">{t}</span>
                          ))}
                          {d.allergens[0] !== 'None' && (
                            <span className="chip chip--orange">Allergens: {d.allergens.join(', ')}</span>
                          )}
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDonation(d);
                          }}
                        >
                          Safety details
                        </button>
                        {isClaimable && (
                          <button
                            type="button"
                            className="btn btn--primary btn--sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setClaimTarget(d);
                            }}
                          >
                            Reserve &amp; Claim
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          <div style={{ position: 'sticky', top: 'calc(var(--topbar-height) + 1rem)' }}>
            <RescueMap
              donations={donations}
              organisations={organisations}
              selectedDonationId={mapFocusId}
              selectedOrgId={myOrg.id}
              onSelectDonation={(id) => setMapFocusId(id)}
              height={460}
            />
          </div>
        </div>

        {/* Claim Confirmation Dialog */}
        <ModalDialog
          open={Boolean(claimTarget)}
          onClose={() => setClaimTarget(null)}
          title={claimTarget ? `Reserve ${claimTarget.referenceCode}` : 'Reserve donation'}
          subtitle={claimTarget ? `${claimTarget.quantityKg} kg from ${claimTarget.donorName}` : ''}
          footer={
            <>
              <button type="button" className="btn btn--secondary" onClick={() => setClaimTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  if (!claimTarget) return;
                  matchDonation(claimTarget.id, myOrg.id, claimSlot, claimMode);
                  setClaimTarget(null);
                }}
              >
                Confirm Match
              </button>
            </>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="field">
              <label htmlFor="claim-slot" className="field__label">Pickup Window</label>
              <select
                id="claim-slot"
                className="select"
                value={claimSlot}
                onChange={(e) => setClaimSlot(e.target.value)}
              >
                <option value="16:00 – 16:30">16:00 – 16:30 (Immediate)</option>
                <option value="16:30 – 17:00">16:30 – 17:00</option>
                <option value="17:30 – 18:00">17:30 – 18:00</option>
                <option value="18:30 – 19:00">18:30 – 19:00</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="claim-courier" className="field__label">Transport Mode</label>
              <select
                id="claim-courier"
                className="select"
                value={claimMode}
                onChange={(e) => setClaimMode(e.target.value)}
              >
                <option value="Pantry Van #2">Pantry Van #2 (Chilled capable)</option>
                <option value="Maya Chen (Cargo E-Bike)">Maya Chen (Cargo E-Bike)</option>
                <option value="Self-pickup Volunteer">Self-pickup Volunteer</option>
              </select>
            </div>
          </div>
        </ModalDialog>

        <DonationInspectDialog
          donation={selectedDonation}
          onClose={() => setSelectedDonation(null)}
          onAdvance={(id, next) => {
            updateDonationStatus(id, next);
            setSelectedDonation(null);
          }}
        />
      </div>
    );
  }

  /* ---------------- ROLE 3: COORDINATOR DISPATCH BOARD ---------------- */
  const lanes: { key: string; title: string; items: Donation[]; accent: string }[] = [
    {
      key: 'check',
      title: 'Check / Hold',
      items: donations.filter((d) => d.status === 'Listed' || d.status === 'Held / Review' || d.status === 'Draft'),
      accent: 'var(--color-coral-500)',
    },
    {
      key: 'ready',
      title: 'Match Ready',
      items: donations.filter((d) => d.status === 'Safety Verified' || d.status === 'Expiring Soon'),
      accent: 'var(--color-lime-500)',
    },
    {
      key: 'matched',
      title: 'Matched / Transit',
      items: donations.filter((d) => d.status === 'Matched' || d.status === 'In Transit'),
      accent: 'var(--color-sky-600)',
    },
    {
      key: 'done',
      title: 'Delivered',
      items: donations.filter((d) => d.status === 'Delivered'),
      accent: 'var(--color-forest-900)',
    },
  ];

  return (
    <div>
      <div className="page-head">
        <div>
          <span className="eyebrow">Hub Logistics Coordinator</span>
          <h1 className="page-head__title">Live Dispatch Pipeline</h1>
          <p className="page-head__sub">
            Monitor safety holds, active corridors, and advance courier handoffs across the metro grid.
          </p>
        </div>
        <Link to="/app/matches" className="btn btn--primary">
          Match Queue
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>

      {heldLots.length > 0 && (
        <div className="alert-strip" role="status">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
            <AlertTriangle size={18} aria-hidden="true" />
            <div>
              <strong>{heldLots.length} lot quarantined on safety hold.</strong>{' '}
              <span>{heldLots[0].referenceCode}: {heldLots[0].safety.notes}</span>
            </div>
          </div>
          <Link to="/app/safety" className="btn btn--danger btn--sm">
            Review safety log
          </Link>
        </div>
      )}

      <div className="pipeline-board">
        {lanes.map((lane) => (
          <section key={lane.key} className="pipeline-lane" aria-label={lane.title}>
            <div className="pipeline-lane__head">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: lane.accent }} />
                <h2 style={{ fontSize: '0.88rem', fontWeight: 800 }}>{lane.title}</h2>
              </div>
              <span className="chip tabular">{lane.items.length}</span>
            </div>

            {lane.items.map((d) => (
              <article key={d.id} className="pipeline-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span className="tabular" style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--color-ink-500)' }}>
                    {d.referenceCode}
                  </span>
                  <StatusBadge status={d.status} />
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-forest-900)', lineHeight: 1.3 }}>
                  {d.title}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--color-ink-600)' }}>
                  <strong className="tabular">{d.quantityKg} kg</strong> · {d.storageTier} · {d.donorNeighborhood}
                </div>
                {d.matchedOrgName && (
                  <div style={{ fontSize: '0.76rem', color: 'var(--color-forest-800)', fontWeight: 600 }}>
                    → {d.matchedOrgName}
                  </div>
                )}
                {d.courierName && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.75rem', color: 'var(--color-ink-500)' }}>
                    <Truck size={13} aria-hidden="true" />
                    {d.courierName}
                  </div>
                )}
                <div style={{ display: 'flex', gap: '0.4rem', marginTop: 4, flexWrap: 'wrap' }}>
                  {d.status === 'Matched' && (
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      style={{ flex: 1 }}
                      onClick={() => updateDonationStatus(d.id, 'In Transit', d.courierName ?? 'Cargo Van #1')}
                    >
                      Mark In Transit
                    </button>
                  )}
                  {d.status === 'In Transit' && (
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      style={{ flex: 1 }}
                      onClick={() => updateDonationStatus(d.id, 'Delivered')}
                    >
                      Confirm Delivery
                    </button>
                  )}
                  {(d.status === 'Listed' || d.status === 'Held / Review') && (
                    <Link to="/app/safety" className="btn btn--secondary btn--sm" style={{ flex: 1 }}>
                      Safety Check
                    </Link>
                  )}
                  {(d.status === 'Safety Verified' || d.status === 'Expiring Soon') && (
                    <Link to="/app/matches" className="btn btn--primary btn--sm" style={{ flex: 1 }}>
                      Match Org
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

function DonationInspectDialog({
  donation,
  onClose,
  onAdvance,
}: {
  donation: Donation | null;
  onClose: () => void;
  onAdvance: (id: string, next: Donation['status']) => void;
}) {
  if (!donation) return null;
  return (
    <ModalDialog
      open={Boolean(donation)}
      onClose={onClose}
      title={donation.title}
      subtitle={`${donation.referenceCode} · ${donation.donorName}`}
      footer={
        <>
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            Close
          </button>
          {donation.status === 'Matched' && (
            <button type="button" className="btn btn--primary" onClick={() => onAdvance(donation.id, 'In Transit')}>
              Mark In Transit
            </button>
          )}
          {donation.status === 'In Transit' && (
            <button type="button" className="btn btn--primary" onClick={() => onAdvance(donation.id, 'Delivered')}>
              Mark Delivered
            </button>
          )}
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <img
          src={donation.imageUrl}
          alt={donation.title}
          style={{ width: '100%', height: 190, objectFit: 'cover', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <StatusBadge status={donation.status} />
          <span className="chip tabular">{donation.quantityKg} kg</span>
          <span className="chip">{donation.storageTier}</span>
          <span className="chip">{donation.packaging}</span>
        </div>
        <div className="panel panel--cream" style={{ padding: '0.9rem 1rem', fontSize: '0.86rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: 'var(--color-forest-900)' }}>
            <Thermometer size={16} aria-hidden="true" />
            Safety Record
          </div>
          <p style={{ marginTop: 4, color: 'var(--color-ink-700)' }}>
            Measured temp:{' '}
            <strong className="tabular">
              {donation.safety.temperatureC !== null ? `${donation.safety.temperatureC}°C` : 'Pending reading'}
            </strong>
            {donation.safety.verifiedBy ? ` · Verified by ${donation.safety.verifiedBy}` : ' · Pending sign-off'}
          </p>
          <p style={{ marginTop: 4, color: 'var(--color-ink-600)' }}>{donation.safety.notes}</p>
        </div>
        <div style={{ fontSize: '0.86rem', color: 'var(--color-ink-700)' }}>
          <strong>Pickup Instructions:</strong> {donation.pickupNotes}
        </div>
        <div style={{ fontSize: '0.86rem', color: 'var(--color-ink-700)' }}>
          <strong>Allergens:</strong> {donation.allergens.join(', ')}
        </div>
      </div>
    </ModalDialog>
  );
}
