import { useState } from 'react';
import { Building2, MapPin, Navigation } from 'lucide-react';
import type { Donation, Organisation } from '../types';

interface RescueMapProps {
  donations: Donation[];
  organisations: Organisation[];
  selectedDonationId?: string;
  selectedOrgId?: string;
  onSelectDonation?: (id: string) => void;
  onSelectOrg?: (id: string) => void;
  height?: number;
}

export function RescueMap({
  donations,
  organisations,
  selectedDonationId,
  selectedOrgId,
  onSelectDonation,
  onSelectOrg,
  height = 420,
}: RescueMapProps) {
  const [showRadius, setShowRadius] = useState(true);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  const selectedDonation = donations.find((d) => d.id === selectedDonationId) ?? donations[0];
  const selectedOrg = organisations.find((o) => o.id === selectedOrgId);

  // Curved route path between selected donor and selected org
  const routePath =
    selectedDonation && selectedOrg
      ? (() => {
          const x1 = selectedDonation.coordinates.x;
          const y1 = selectedDonation.coordinates.y;
          const x2 = selectedOrg.coordinates.x;
          const y2 = selectedOrg.coordinates.y;
          const cx = (x1 + x2) / 2;
          const cy = (y1 + y2) / 2 - 42;
          return `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
        })()
      : null;

  return (
    <div
      className="panel"
      style={{
        overflow: 'hidden',
        backgroundColor: '#E9F5ED',
        position: 'relative',
      }}
    >
      {/* Top map toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          padding: '0.75rem 1rem',
          borderBottom: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-surface)',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', fontSize: '0.78rem', fontWeight: 600 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--color-ink-700)' }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--color-orange-600)' }} />
            Donors
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--color-ink-700)' }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--color-forest-900)' }} />
            Verified Orgs
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--color-ink-700)' }}>
            <span style={{ width: 14, height: 3, borderRadius: 2, background: 'var(--color-lime-500)' }} />
            Route
          </span>
        </div>
        <button
          type="button"
          className="filter-pill"
          style={{ minHeight: 30, fontSize: '0.74rem', paddingInline: '0.65rem' }}
          aria-pressed={showRadius}
          onClick={() => setShowRadius((v) => !v)}
        >
          <Navigation size={12} aria-hidden="true" />
          4 km corridor
        </button>
      </div>

      {/* Stylized SVG City Corridor Map */}
      <div style={{ position: 'relative', width: '100%', height }}>
        <svg
          role="img"
          aria-label="Interactive neighborhood food rescue route map showing donor kitchens and verified receiving organisations"
          viewBox="0 0 1000 640"
          preserveAspectRatio="xMidYMid slice"
          style={{ width: '100%', height: '100%', display: 'block', background: '#EFECE3' }}
        >
          {/* Green parklands */}
          <path d="M 0 0 L 220 0 Q 250 120 140 185 L 0 210 Z" fill="#DDE6D5" />
          <path d="M 730 0 L 1000 0 L 1000 220 Q 860 200 790 120 Z" fill="#DCE6D3" />
          <ellipse cx="520" cy="545" rx="145" ry="62" fill="#DCE6D3" />

          {/* River band */}
          <path
            d="M -20 530 C 180 490, 290 365, 480 430 C 660 492, 810 350, 1020 390"
            fill="none"
            stroke="#CFE0DF"
            strokeWidth="36"
            strokeLinecap="round"
          />

          {/* Subtle street grid */}
          <g stroke="#E3DDD0" strokeWidth="2.5">
            <line x1="0" y1="160" x2="1000" y2="160" />
            <line x1="0" y1="295" x2="1000" y2="295" />
            <line x1="0" y1="430" x2="1000" y2="430" />
            <line x1="210" y1="0" x2="210" y2="640" />
            <line x1="395" y1="0" x2="395" y2="640" />
            <line x1="590" y1="0" x2="590" y2="640" />
            <line x1="780" y1="0" x2="780" y2="640" />
          </g>

          {/* Primary arterial roads */}
          <g stroke="#FAF7F1" strokeWidth="8" strokeLinecap="round">
            <path d="M 100 620 L 420 265 L 910 140" fill="none" />
            <path d="M 180 85 L 625 250 L 940 530" fill="none" />
            <path d="M 0 315 Q 480 280 1000 325" fill="none" />
          </g>

          {/* Neighborhood watermark labels */}
          <g
            fill="#8D978F"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="13"
            fontWeight="700"
            letterSpacing="0.12em"
          >
            <text x="270" y="135">HARBORVIEW</text>
            <text x="645" y="145">EASTSIDE</text>
            <text x="480" y="610">SOUTHPARK</text>
            <text x="115" y="455">RIVERFRONT</text>
            <text x="785" y="540">OAKRIDGE</text>
          </g>

          {/* Pickup corridor radius around active donor */}
          {showRadius && selectedDonation && (
            <circle
              cx={selectedDonation.coordinates.x}
              cy={selectedDonation.coordinates.y}
              r="210"
              fill="rgba(163, 230, 53, 0.11)"
              stroke="#65A30D"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
          )}

          {/* Active matched or preview route curve */}
          {routePath && (
            <>
              <path
                d={routePath}
                fill="none"
                stroke="#113826"
                strokeWidth="5"
                strokeLinecap="round"
                opacity="0.25"
              />
              <path
                d={routePath}
                fill="none"
                stroke="#84CC16"
                strokeWidth="3.5"
                strokeDasharray="10 7"
                strokeLinecap="round"
              />
            </>
          )}

          {/* Active existing route lines for in-transit / matched donations */}
          {donations
            .filter((d) => d.matchedOrgId && (d.status === 'Matched' || d.status === 'In Transit'))
            .map((d) => {
              const target = organisations.find((o) => o.id === d.matchedOrgId);
              if (!target) return null;
              if (selectedDonation?.id === d.id && selectedOrg?.id === target.id) return null;
              return (
                <line
                  key={`route-${d.id}`}
                  x1={d.coordinates.x}
                  y1={d.coordinates.y}
                  x2={target.coordinates.x}
                  y2={target.coordinates.y}
                  stroke="#2D6E4F"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                  opacity="0.45"
                />
              );
            })}

          {/* Receiving Organisation Pins */}
          {organisations.map((org) => {
            const isSelected = selectedOrg?.id === org.id;
            return (
              <g
                key={org.id}
                transform={`translate(${org.coordinates.x}, ${org.coordinates.y})`}
                style={{ cursor: onSelectOrg ? 'pointer' : 'default' }}
                onClick={() => onSelectOrg?.(org.id)}
                onMouseEnter={() => setHoveredLabel(`${org.name} · ${org.maxCapacityKg - org.currentLoadKg} kg open`)}
                onMouseLeave={() => setHoveredLabel(null)}
              >
                {isSelected && (
                  <circle r="24" fill="rgba(17, 56, 38, 0.16)" stroke="#113826" strokeWidth="2" />
                )}
                <circle r={isSelected ? 15 : 12} fill="#113826" stroke="#FCF9F4" strokeWidth="3" />
                <circle r="3.5" fill="#A3E635" />
                <text
                  y={isSelected ? -24 : -19}
                  textAnchor="middle"
                  fill="#0B2418"
                  fontSize="11.5"
                  fontWeight="700"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  style={{ paintOrder: 'stroke', stroke: '#FCF9F4', strokeWidth: 4 }}
                >
                  {org.name.split(' ')[0]} {org.name.split(' ')[1]}
                </text>
              </g>
            );
          })}

          {/* Donor Pins */}
          {donations
            .filter((d) => d.status !== 'Delivered')
            .map((d) => {
              const isSelected = selectedDonation?.id === d.id;
              return (
                <g
                  key={d.id}
                  transform={`translate(${d.coordinates.x}, ${d.coordinates.y})`}
                  style={{ cursor: onSelectDonation ? 'pointer' : 'default' }}
                  onClick={() => onSelectDonation?.(d.id)}
                  onMouseEnter={() => setHoveredLabel(`${d.referenceCode} · ${d.quantityKg} kg ${d.category}`)}
                  onMouseLeave={() => setHoveredLabel(null)}
                >
                  {isSelected && (
                    <circle r="23" fill="rgba(217, 78, 20, 0.18)" stroke="#D94E14" strokeWidth="2" />
                  )}
                  <rect
                    x={isSelected ? -11 : -9}
                    y={isSelected ? -11 : -9}
                    width={isSelected ? 22 : 18}
                    height={isSelected ? 22 : 18}
                    rx="6"
                    fill={d.status === 'Held / Review' ? '#C63B2D' : '#D94E14'}
                    stroke="#FCF9F4"
                    strokeWidth="2.5"
                  />
                  <circle r="3" fill="#FCF9F4" />
                </g>
              );
            })}
        </svg>

        {/* Bottom crisp status caption inside map */}
        <div
          style={{
            position: 'absolute',
            left: 12,
            right: 12,
            bottom: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
            flexWrap: 'wrap',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.45rem 0.75rem',
              backgroundColor: 'rgba(255,255,255,0.96)',
              border: '1.5px solid var(--color-forest-900)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.77rem',
              fontWeight: 600,
              color: 'var(--color-forest-900)',
            }}
          >
            {hoveredLabel ? (
              <>
                <MapPin size={13} color="var(--color-orange-600)" aria-hidden="true" />
                <span>{hoveredLabel}</span>
              </>
            ) : selectedDonation && selectedOrg ? (
              <>
                <Building2 size={13} color="var(--color-forest-800)" aria-hidden="true" />
                <span>
                  {selectedDonation.referenceCode} → {selectedOrg.name}
                </span>
              </>
            ) : (
              <span>Simulated Metro Dispatch Grid · Click pins to inspect</span>
            )}
          </div>
          <span
            style={{
              padding: '0.32rem 0.6rem',
              borderRadius: 'var(--radius-xs)',
              backgroundColor: 'rgba(11, 36, 24, 0.85)',
              color: 'var(--color-cream-50)',
              fontSize: '0.7rem',
              fontWeight: 600,
            }}
          >
            Illustrative Map
          </span>
        </div>
      </div>
    </div>
  );
}
