import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Handshake,
  MapPin,
  ShieldCheck,
  Thermometer,
} from 'lucide-react';
import { ModalDialog } from '../components/ModalDialog';
import { RescueMap } from '../components/RescueMap';
import { StatusBadge } from '../components/StatusBadge';
import { useLarder } from '../context/LarderContext';
import type { Organisation } from '../types';
import { formatTimeRemaining, rankOrganisationsForDonation } from '../utils/matching';

export function MatchesPage() {
  const { donations, organisations, matchDonation } = useLarder();
  const matchable = useMemo(
    () =>
      donations.filter(
        (d) =>
          d.status === 'Safety Verified' ||
          d.status === 'Expiring Soon' ||
          d.status === 'Matched' ||
          d.status === 'In Transit'
      ),
    [donations]
  );

  const [selectedDonationId, setSelectedDonationId] = useState(matchable[0]?.id ?? '');
  const activeDonation = matchable.find((d) => d.id === selectedDonationId) ?? matchable[0];

  const ranked = useMemo(() => {
    if (!activeDonation) return [];
    return rankOrganisationsForDonation(activeDonation, organisations);
  }, [activeDonation, organisations]);

  const [selectedOrgId, setSelectedOrgId] = useState(ranked[0]?.org.id ?? organisations[0]?.id ?? '');
  const [confirmOrg, setConfirmOrg] = useState<Organisation | null>(null);
  const [pickupSlot, setPickupSlot] = useState('16:30 – 17:00');
  const [courier, setCourier] = useState('Maya Chen (Cargo E-Bike)');

  useEffect(() => {
    document.title = 'Organisation Matching & Map | Larder';
  }, []);

  useEffect(() => {
    if (activeDonation?.matchedOrgId) {
      setSelectedOrgId(activeDonation.matchedOrgId);
    } else if (ranked[0]) {
      setSelectedOrgId(ranked[0].org.id);
    }
  }, [activeDonation?.id]);

  if (!activeDonation) {
    return (
      <div className="panel empty-state">
        <div className="empty-state__icon">
          <Handshake size={22} />
        </div>
        <h1 style={{ fontSize: '1.3rem' }}>No match-ready donations right now</h1>
        <p>Verify a listed donation on the Safety Checklist page to unlock matching.</p>
      </div>
    );
  }

  const timer = formatTimeRemaining(activeDonation.pickupDeadline);

  return (
    <div>
      <div className="page-head">
        <div>
          <span className="eyebrow">Transparent Route &amp; Capacity Matching</span>
          <h1 className="page-head__title">Organisation Matching</h1>
          <p className="page-head__sub">
            Compare verified pantries by cold-chain support, distance, capacity, and dietary fit.
          </p>
        </div>
      </div>

      {/* Donation lot horizontal selector strip */}
      <div
        role="region"
        aria-label="Select a donation lot to match"
        style={{
          display: 'flex',
          gap: '0.6rem',
          overflowX: 'auto',
          paddingBottom: '0.75rem',
          marginBottom: 'var(--space-5)',
        }}
      >
        {matchable.map((d) => {
          const isActive = d.id === activeDonation.id;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelectedDonationId(d.id)}
              style={{
                flex: '0 0 auto',
                minWidth: 230,
                textAlign: 'left',
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius-md)',
                border: isActive
                  ? '2px solid var(--color-forest-900)'
                  : '1px solid var(--color-border)',
                backgroundColor: isActive ? 'var(--color-forest-50)' : 'var(--color-surface)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <span className="tabular" style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--color-ink-500)' }}>
                  {d.referenceCode}
                </span>
                <StatusBadge status={d.status} />
              </div>
              <div style={{ marginTop: 6, fontWeight: 700, fontSize: '0.88rem', color: 'var(--color-forest-900)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 220 }}>
                {d.title}
              </div>
              <div className="tabular" style={{ fontSize: '0.76rem', color: 'var(--color-ink-600)', marginTop: 2 }}>
                {d.quantityKg} kg · {d.storageTier}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Split: Ranked Orgs + Interactive Route Map */}
      <div className="dash-split">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {/* Active lot summary header */}
          <div className="panel panel--cream" style={{ padding: '1rem 1.2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <div style={{ fontWeight: 800, color: 'var(--color-forest-900)', fontSize: '1rem' }}>
                {activeDonation.title}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-ink-600)', marginTop: 2, display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <span>{activeDonation.donorName}</span>
                <span className="tabular" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Thermometer size={13} aria-hidden="true" />
                  {activeDonation.safety.temperatureC}°C ({activeDonation.storageTier})
                </span>
                <span className="tabular" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Clock size={13} aria-hidden="true" />
                  {timer.label}
                </span>
              </div>
            </div>
            <StatusBadge status={activeDonation.status} />
          </div>

          {ranked.map((item, idx) => {
            const isSelected = selectedOrgId === item.org.id;
            const isAlreadyMatched = activeDonation.matchedOrgId === item.org.id;
            const capPct = Math.round((item.org.currentLoadKg / item.org.maxCapacityKg) * 100);

            return (
              <article
                key={item.org.id}
                className="panel"
                style={{
                  padding: '1.15rem 1.25rem',
                  borderColor: isSelected ? 'var(--color-forest-900)' : undefined,
                  borderWidth: isSelected ? 2 : 1,
                  cursor: 'pointer',
                }}
                onClick={() => setSelectedOrgId(item.org.id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      {idx === 0 && <span className="chip chip--lime">Best Match</span>}
                      {isAlreadyMatched && (
                        <span className="status-badge status-badge--matched">
                          <CheckCircle2 size={12} aria-hidden="true" />
                          Confirmed Partner
                        </span>
                      )}
                      <span className="chip">{item.org.type}</span>
                    </div>
                    <h2 style={{ marginTop: 8, fontSize: '1.12rem', fontWeight: 800 }}>
                      {item.org.name}
                    </h2>
                    <div style={{ fontSize: '0.82rem', color: 'var(--color-ink-600)', marginTop: 3, display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <MapPin size={13} aria-hidden="true" />
                        {item.org.address} ({item.org.neighborhood})
                      </span>
                      <span className="tabular"><strong>{item.distanceKm} km</strong> · {item.etaMinutes} min ETA</span>
                    </div>
                  </div>

                  {/* Compatibility score pill */}
                  <div style={{ textAlign: 'right' }}>
                    <div className="tabular" style={{ fontFamily: 'var(--font-numeric)', fontSize: '1.7rem', fontWeight: 800, color: 'var(--color-forest-900)', lineHeight: 1 }}>
                      {item.totalScore}
                      <span style={{ fontSize: '0.85rem', color: 'var(--color-ink-500)', fontWeight: 600 }}>/100</span>
                    </div>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--color-forest-700)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 3 }}>
                      Match score
                    </div>
                  </div>
                </div>

                {/* Transparent reasons */}
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginTop: '0.85rem' }}>
                  {item.reasons.map((r) => (
                    <span key={r} className="chip chip--forest">
                      <ShieldCheck size={12} aria-hidden="true" />
                      {r}
                    </span>
                  ))}
                  {!item.storageFit && (
                    <span className="chip chip--orange">No {activeDonation.storageTier} rack</span>
                  )}
                </div>

                {/* Capacity bar + action */}
                <div style={{ marginTop: '1rem', paddingTop: '0.85rem', borderTop: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ flex: '1 1 200px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: 'var(--color-ink-600)', marginBottom: 4 }}>
                      <span>Intake capacity</span>
                      <span className="tabular" style={{ fontWeight: 700 }}>
                        {item.capacityRemainingKg} kg free ({capPct}% full)
                      </span>
                    </div>
                    <div className="meter" style={{ height: 6 }}>
                      <div
                        className={`meter__fill ${!item.capacityFit ? 'meter__fill--orange' : ''}`}
                        style={{ width: `${capPct}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    className={isAlreadyMatched ? 'btn btn--secondary btn--sm' : 'btn btn--primary btn--sm'}
                    disabled={isAlreadyMatched}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedOrgId(item.org.id);
                      setConfirmOrg(item.org);
                    }}
                  >
                    {isAlreadyMatched ? 'Already Matched' : 'Confirm Match'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Interactive Map Column */}
        <div style={{ position: 'sticky', top: 'calc(var(--topbar-height) + 1rem)' }}>
          <RescueMap
            donations={donations}
            organisations={organisations}
            selectedDonationId={activeDonation.id}
            selectedOrgId={selectedOrgId}
            onSelectDonation={(id) => {
              if (matchable.some((m) => m.id === id)) setSelectedDonationId(id);
            }}
            onSelectOrg={(id) => setSelectedOrgId(id)}
            height={500}
          />
        </div>
      </div>

      {/* Confirm Match Dialog */}
      <ModalDialog
        open={Boolean(confirmOrg)}
        onClose={() => setConfirmOrg(null)}
        title="Confirm match & pickup slot"
        subtitle={
          confirmOrg
            ? `${activeDonation.referenceCode} (${activeDonation.quantityKg} kg) → ${confirmOrg.name}`
            : ''
        }
        footer={
          <>
            <button type="button" className="btn btn--secondary" onClick={() => setConfirmOrg(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                if (!confirmOrg) return;
                matchDonation(activeDonation.id, confirmOrg.id, pickupSlot, courier);
                setConfirmOrg(null);
              }}
            >
              Lock Match &amp; Dispatch
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="field">
            <label htmlFor="match-slot" className="field__label">Handover window</label>
            <select
              id="match-slot"
              className="select"
              value={pickupSlot}
              onChange={(e) => setPickupSlot(e.target.value)}
            >
              <option value="16:00 – 16:30">16:00 – 16:30</option>
              <option value="16:30 – 17:00">16:30 – 17:00</option>
              <option value="17:15 – 17:45">17:15 – 17:45</option>
              <option value="18:00 – 18:30">18:00 – 18:30</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="match-courier" className="field__label">Assigned courier / transport</label>
            <select
              id="match-courier"
              className="select"
              value={courier}
              onChange={(e) => setCourier(e.target.value)}
            >
              <option value="Maya Chen (Cargo E-Bike)">Maya Chen (Cargo E-Bike)</option>
              <option value="Jonas Berg (Cold Van #4)">Jonas Berg (Cold Van #4)</option>
              <option value="Priya S. (Electric Van #2)">Priya S. (Electric Van #2)</option>
              <option value="Organisation Self-Pickup">Organisation Self-Pickup</option>
            </select>
          </div>
          {confirmOrg && (
            <div className="panel panel--cream" style={{ padding: '0.85rem 1rem', fontSize: '0.84rem', color: 'var(--color-ink-700)' }}>
              <strong>Receiving contact:</strong> {confirmOrg.contactName} · Open until {confirmOrg.openUntil}
            </div>
          )}
        </div>
      </ModalDialog>
    </div>
  );
}
