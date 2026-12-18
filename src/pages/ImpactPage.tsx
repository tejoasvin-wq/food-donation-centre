import { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, Download, Globe2, Leaf } from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLarder } from '../context/LarderContext';
import {
  CATEGORY_BREAKDOWN,
  DISTRICT_METRICS,
  IMPACT_SERIES_12M,
} from '../data/seed';

type TimeRange = '3M' | '6M' | '12M';
type SortKey = 'rescuedKg' | 'avgPickupMin' | 'fulfillmentRate';

export function ImpactPage() {
  const { pushToast } = useLarder();
  const [range, setRange] = useState<TimeRange>('12M');
  const [sortKey, setSortKey] = useState<SortKey>('rescuedKg');
  const [sortAsc, setSortAsc] = useState(false);

  useEffect(() => {
    document.title = 'Impact Analytics | Larder';
  }, []);

  const visibleSeries = useMemo(() => {
    if (range === '3M') return IMPACT_SERIES_12M.slice(-3);
    if (range === '6M') return IMPACT_SERIES_12M.slice(-6);
    return IMPACT_SERIES_12M;
  }, [range]);

  const totals = useMemo(() => {
    const kg = visibleSeries.reduce((s, p) => s + p.rescuedKg, 0);
    const meals = visibleSeries.reduce((s, p) => s + p.mealsShared, 0);
    const co2 = visibleSeries.reduce((s, p) => s + p.co2AvoidedTonnes, 0);
    const waterKL = Math.round(kg * 1.15); // illustrative water footprint preserved
    return { kg, meals, co2, waterKL };
  }, [visibleSeries]);

  const sortedDistricts = useMemo(() => {
    return [...DISTRICT_METRICS].sort((a, b) =>
      sortAsc ? a[sortKey] - b[sortKey] : b[sortKey] - a[sortKey]
    );
  }, [sortKey, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((v) => !v);
    else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const handleExportCsv = () => {
    const header = 'Month,Rescued_kg,Meals_Shared,CO2e_Avoided_Tonnes\n';
    const rows = visibleSeries
      .map((r) => `${r.month},${r.rescuedKg},${r.mealsShared},${r.co2AvoidedTonnes}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `larder-impact-${range.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: 'Impact CSV downloaded',
      description: `Exported ${visibleSeries.length} monthly rows (${range}).`,
      tone: 'success',
    });
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <span className="eyebrow">
            <Leaf size={14} aria-hidden="true" />
            Sustainability Ledger · Simulated Data
          </span>
          <h1 className="page-head__title">Impact Analytics</h1>
          <p className="page-head__sub">
            Track food diversion volume, emissions avoided, and neighborhood fulfillment equity.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <div className="role-switcher" role="group" aria-label="Select time range">
            {(['3M', '6M', '12M'] as TimeRange[]).map((r) => (
              <button
                key={r}
                type="button"
                className="role-switcher__btn"
                aria-pressed={range === r}
                onClick={() => setRange(r)}
              >
                {r}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn--primary btn--sm" style={{ minHeight: 38 }} onClick={handleExportCsv}>
            <Download size={15} aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Editorial Impact Ribbon */}
      <div className="metric-ribbon">
        <div className="metric-ribbon__cell">
          <div className="metric-ribbon__label">Food rescued</div>
          <div className="metric-ribbon__value tabular">{(totals.kg / 1000).toFixed(1)} t</div>
          <div className="metric-ribbon__note tabular">{totals.kg.toLocaleString()} kg diverted</div>
        </div>
        <div className="metric-ribbon__cell">
          <div className="metric-ribbon__label">Meals routed</div>
          <div className="metric-ribbon__value tabular">{totals.meals.toLocaleString()}</div>
          <div className="metric-ribbon__note">~2.5 meals per kg average</div>
        </div>
        <div className="metric-ribbon__cell">
          <div className="metric-ribbon__label">CO₂e avoided</div>
          <div className="metric-ribbon__value tabular">{totals.co2.toFixed(1)} t</div>
          <div className="metric-ribbon__note">Diverted landfill methane</div>
        </div>
        <div className="metric-ribbon__cell">
          <div className="metric-ribbon__label">Water preserved</div>
          <div className="metric-ribbon__value tabular">{totals.waterKL.toLocaleString()} kL</div>
          <div className="metric-ribbon__note">Embedded agricultural water</div>
        </div>
      </div>

      <div className="dash-split" style={{ marginBottom: 'var(--space-5)' }}>
        {/* Composed Trend Chart */}
        <section className="panel panel__body">
          <div style={{ marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Rescued Weight &amp; Avoided Emissions</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-ink-500)' }}>
              Monthly food rescued (kg bars) paired with estimated CO₂e avoided (orange line)
            </p>
          </div>
          <div style={{ width: '100%', height: 290 }} aria-label="Composed chart of rescued kilograms and CO2e avoided by month">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={visibleSeries} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#CDE3D2" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#3D5D4D' }} />
                <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#3D5D4D' }} />
                <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#EA551B' }} />
                <Tooltip
                  contentStyle={{ borderRadius: 10, border: '1px solid #CDE3D2', fontSize: 12 }}
                />
                <Bar yAxisId="left" dataKey="rescuedKg" name="Rescued (kg)" fill="#0D4A30" radius={[6, 6, 0, 0]} />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="co2AvoidedTonnes"
                  name="CO₂e avoided (t)"
                  stroke="#EA551B"
                  strokeWidth={2.8}
                  dot={{ r: 3.5, fill: '#EA551B' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Category Mix & Annual Goal Progress */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <section className="panel panel__body">
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '0.9rem' }}>
              Rescue Mix by Category
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {CATEGORY_BREAKDOWN.map((cat) => (
                <div key={cat.category}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, color: 'var(--color-ink-900)' }}>{cat.category}</span>
                    <span className="tabular" style={{ color: 'var(--color-ink-600)' }}>
                      {cat.kg.toLocaleString()} kg ({cat.share}%)
                    </span>
                  </div>
                  <div className="meter" style={{ height: 9 }}>
                    <div className="meter__fill" style={{ width: `${cat.share}%`, backgroundColor: cat.color }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="panel panel__body on-dark" style={{ backgroundColor: 'var(--color-forest-950)', borderColor: 'var(--color-forest-950)', color: 'var(--color-cream-50)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-lime-300)', fontFamily: 'var(--font-display)', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
              <Globe2 size={15} aria-hidden="true" />
              Annual Rescue Goal
            </div>
            <div className="tabular" style={{ marginTop: 8, fontFamily: 'var(--font-numeric)', fontSize: '2rem', fontWeight: 800, color: 'var(--color-lime-400)', lineHeight: 1.1 }}>
              65.4%
            </div>
            <p style={{ marginTop: 4, fontSize: '0.84rem', color: 'rgba(245,239,228,0.82)' }}>
              Of the 100-tonne annual corridor diversion goal achieved this cycle.
            </p>
            <div className="meter" style={{ marginTop: '0.9rem', backgroundColor: 'rgba(255,255,255,0.16)', height: 10 }}>
              <div className="meter__fill meter__fill--lime" style={{ width: '65.4%' }} />
            </div>
          </section>
        </div>
      </div>

      {/* Neighborhood Equity Table */}
      <section className="panel">
        <div className="panel__header">
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Neighborhood Coverage &amp; Equity</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-ink-500)' }}>
              Sortable ledger monitoring turnaround speed across all five metro corridors
            </p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="ledger-table">
            <caption className="visually-hidden">
              Food rescue metrics by neighborhood district including active donors, organisations, rescued weight, pickup time, and fulfillment rate
            </caption>
            <thead>
              <tr>
                <th scope="col">District</th>
                <th scope="col">Donors</th>
                <th scope="col">Orgs</th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => toggleSort('rescuedKg')}
                    style={{ background: 'none', border: 'none', padding: 0, display: 'inline-flex', alignItems: 'center', gap: 4, font: 'inherit', textTransform: 'inherit', letterSpacing: 'inherit', color: 'inherit' }}
                  >
                    Rescued (kg)
                    <ArrowUpDown size={12} aria-hidden="true" />
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => toggleSort('avgPickupMin')}
                    style={{ background: 'none', border: 'none', padding: 0, display: 'inline-flex', alignItems: 'center', gap: 4, font: 'inherit', textTransform: 'inherit', letterSpacing: 'inherit', color: 'inherit' }}
                  >
                    Avg Pickup
                    <ArrowUpDown size={12} aria-hidden="true" />
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => toggleSort('fulfillmentRate')}
                    style={{ background: 'none', border: 'none', padding: 0, display: 'inline-flex', alignItems: 'center', gap: 4, font: 'inherit', textTransform: 'inherit', letterSpacing: 'inherit', color: 'inherit' }}
                  >
                    Fulfillment
                    <ArrowUpDown size={12} aria-hidden="true" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedDistricts.map((row) => (
                <tr key={row.district}>
                  <td style={{ fontWeight: 700, color: 'var(--color-forest-900)' }}>{row.district}</td>
                  <td className="tabular">{row.activeDonors}</td>
                  <td className="tabular">{row.activeOrgs}</td>
                  <td className="tabular"><strong>{row.rescuedKg.toLocaleString()} kg</strong></td>
                  <td className="tabular">{row.avgPickupMin} min</td>
                  <td style={{ minWidth: 130 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="meter" style={{ height: 6 }}>
                        <div className="meter__fill" style={{ width: `${row.fulfillmentRate}%` }} />
                      </div>
                      <span className="tabular" style={{ fontSize: '0.8rem', fontWeight: 700 }}>{row.fulfillmentRate}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
