import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Leaf,
  Menu,
  Sparkles,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BrandMark } from '../components/BrandMark';
import { StatusBadge } from '../components/StatusBadge';
import { useLarder } from '../context/LarderContext';
import {
  CATEGORY_BREAKDOWN,
  IMPACT_SERIES_12M,
  PLACEHOLDER_TESTIMONIALS,
} from '../data/seed';
import '../styles/landing.css';

export function LandingPage() {
  const navigate = useNavigate();
  const { setRole, pushToast } = useLarder();
  const drawerRef = useRef<HTMLDialogElement>(null);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    document.title = 'Larder — Surplus Food, Routed With Care';
  }, []);

  const enterAs = (role: 'donor' | 'organisation' | 'coordinator', path = '/app') => {
    setRole(role);
    navigate(path);
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError('Please enter a valid work or community email address.');
      return;
    }
    setEmailError('');
    setSubscribed(true);
    setEmail('');
    pushToast({
      title: 'Added to dispatch digest',
      description: 'Monthly food-rescue updates simulated for this demo.',
      tone: 'success',
    });
  };

  const totalKgYear = IMPACT_SERIES_12M.reduce((acc, p) => acc + p.rescuedKg, 0);
  const totalMealsYear = IMPACT_SERIES_12M.reduce((acc, p) => acc + p.mealsShared, 0);
  const totalCo2Year = IMPACT_SERIES_12M.reduce((acc, p) => acc + p.co2AvoidedTonnes, 0);

  return (
    <div>
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      {/* Navigation Bar */}
      <header className="site-header on-dark">
        <div className="container site-header__inner">
          <Link to="/" aria-label="Larder home">
            <BrandMark tone="light" />
          </Link>

          <nav className="site-nav" aria-label="Primary">
            <a href="#how-it-works">How it works</a>
            <a href="#impact">Impact</a>
            <Link to="/app/matches">Live matching</Link>
          </nav>

          <div className="site-header__actions">
            <button
              type="button"
              className="btn btn--outline-light"
              onClick={() => enterAs('organisation', '/app')}
            >
              Org Portal
            </button>
            <button
              type="button"
              className="btn btn--lime"
              onClick={() => enterAs('donor', '/app/donate')}
            >
              List Surplus
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            className="btn btn--icon site-menu-btn"
            aria-label="Open navigation menu"
            onClick={() => drawerRef.current?.showModal()}
          >
            <Menu size={20} />
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <dialog
        ref={drawerRef}
        className="mobile-drawer"
        aria-label="Mobile navigation"
        onClick={(e) => {
          if (e.target === drawerRef.current) drawerRef.current?.close();
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <BrandMark size="sm" />
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            aria-label="Close navigation menu"
            onClick={() => drawerRef.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <nav className="mobile-drawer__nav" aria-label="Mobile menu">
          <a href="#how-it-works" onClick={() => drawerRef.current?.close()}>
            How it works
          </a>
          <a href="#impact" onClick={() => drawerRef.current?.close()}>
            Project impact
          </a>
          <Link to="/app" onClick={() => drawerRef.current?.close()}>
            Enter Workspace
          </Link>
          <Link to="/app/safety" onClick={() => drawerRef.current?.close()}>
            Safety Checklist
          </Link>
          <Link to="/app/matches" onClick={() => drawerRef.current?.close()}>
            Matching &amp; Map
          </Link>
        </nav>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: 'auto' }}>
          <button
            type="button"
            className="btn btn--primary btn--lg"
            onClick={() => {
              drawerRef.current?.close();
              enterAs('donor', '/app/donate');
            }}
          >
            Donate Surplus Food
          </button>
          <button
            type="button"
            className="btn btn--secondary btn--lg"
            onClick={() => {
              drawerRef.current?.close();
              enterAs('organisation', '/app');
            }}
          >
            Receive for Your Org
          </button>
        </div>
      </dialog>

      <main id="main-content" tabIndex={-1}>
        {/* Hero Section */}
        <section className="hero on-dark">
          <div className="container hero__grid">
            <div>
              <h1 className="hero__title">
                Good food belongs on tables,{' '}
                <span className="hero__title-accent">not in landfills.</span>
              </h1>
              <p className="hero__lead">
                Larder connects commercial kitchens, bakeries, and grocers with verified community
                pantries in real time—pairing fast 90-second safety checks with cold-chain routing
                before fresh surplus expires.
              </p>

              <div className="hero__ctas">
                <button
                  type="button"
                  className="btn btn--accent btn--lg"
                  onClick={() => enterAs('donor', '/app/donate')}
                >
                  <UtensilsCrossed size={17} aria-hidden="true" />
                  Donate Surplus Food
                </button>
                <button
                  type="button"
                  className="btn btn--outline-light btn--lg"
                  onClick={() => enterAs('organisation', '/app')}
                >
                  <Building2 size={17} aria-hidden="true" />
                  Receive for Your Org
                </button>
              </div>

              <div className="hero__facts" aria-label="Sample platform highlights">
                <div>
                  <div className="hero__fact-value tabular">38 min</div>
                  <div className="hero__fact-label">Median match-to-pickup window</div>
                </div>
                <div>
                  <div className="hero__fact-value tabular">6-point</div>
                  <div className="hero__fact-label">Digital safety &amp; temp checklist</div>
                </div>
                <div>
                  <div className="hero__fact-value tabular">100%</div>
                  <div className="hero__fact-label">Traceable donor handoff receipts</div>
                </div>
              </div>
            </div>

            <div className="hero__media">
              <div className="hero__frame">
                <img
                  src="/images/hero-harvest.jpg"
                  alt="Kitchen staff in dark green aprons packing rescued kale, carrots, citrus, and sourdough loaves into wooden crates in a sunlit room"
                />
              </div>

              <div className="hero__dispatch-card">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span className="tabular" style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--color-ink-500)' }}>
                      LRD-1042
                    </span>
                    <StatusBadge status="Safety Verified" />
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.94rem', color: 'var(--color-forest-900)' }}>
                    48 kg fresh produce · Greenline Co-op → St. Jude Pantry
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-orange-600)' }}>
                  <Clock size={14} aria-hidden="true" />
                  <span className="tabular">2h 12m window</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Partner Archetypes Strip */}
        <div className="partner-strip">
          <div className="container partner-strip__inner">
            <span className="partner-strip__label">Built for every food corridor</span>
            <ul className="partner-strip__list">
              <li>Artisan Bakeries</li>
              <li>Campus Dining Halls</li>
              <li>Produce Wholesalers</li>
              <li>Independent Grocers</li>
              <li>Community Pantries</li>
              <li>Family Shelters</li>
            </ul>
          </div>
        </div>

        {/* How It Works — Alternating Editorial Rows */}
        <section id="how-it-works" className="section">
          <div className="container">
            <div className="section-header">
              <span className="eyebrow">
                <Sparkles size={14} aria-hidden="true" />
                How it works
              </span>
              <h2 className="section-header__title">
                Three calm steps from surplus counter to shared meal.
              </h2>
              <p className="section-header__sub">
                Designed around busy shift handovers—zero spreadsheet juggling, clear temperature
                accountability, and instant route confirmation.
              </p>
            </div>

            <div className="steps-list">
              <article className="step-row">
                <div>
                  <span className="step-row__num">01</span>
                  <h3 className="step-row__title">Log surplus &amp; pass the safety check in 90 seconds.</h3>
                  <p className="step-row__body">
                    Kitchen staff select food category, storage tier, and pickup deadline, then
                    record a quick 6-point safety &amp; temperature verification before any pantry
                    sees the lot.
                  </p>
                  <ul className="step-row__bullets">
                    <li>
                      <Check size={17} color="var(--color-forest-700)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                      <span>Automatic safe-zone alerts for Chilled (0–4°C), Frozen, and Hot Hold (≥63°C)</span>
                    </li>
                    <li>
                      <Check size={17} color="var(--color-forest-700)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                      <span>Clear allergen tagging so receiving teams distribute safely</span>
                    </li>
                  </ul>
                  <div style={{ marginTop: '1.5rem' }}>
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={() => enterAs('donor', '/app/donate')}
                    >
                      Try the donation composer
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className="step-row__media">
                  <img
                    src="/images/donor-kitchen.jpg"
                    alt="Chef sealing eco-friendly compostable meal trays of roasted vegetables and grain bowls for food donation"
                  />
                </div>
              </article>

              <article className="step-row step-row--reverse">
                <div>
                  <span className="step-row__num">02</span>
                  <h3 className="step-row__title">Match with the closest organisation equipped to receive it.</h3>
                  <p className="step-row__body">
                    Our transparent matching engine ranks nearby community pantries and kitchens by
                    distance, open rack capacity, cold-storage equipment, and dietary priorities—never
                    black-box guesses.
                  </p>
                  <ul className="step-row__bullets">
                    <li>
                      <Check size={17} color="var(--color-forest-700)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                      <span>Live route preview on an interactive neighborhood corridor map</span>
                    </li>
                    <li>
                      <Check size={17} color="var(--color-forest-700)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                      <span>One-click pickup slot reservation &amp; courier assignment</span>
                    </li>
                  </ul>
                  <div style={{ marginTop: '1.5rem' }}>
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={() => enterAs('organisation', '/app/matches')}
                    >
                      Explore matching &amp; map
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className="step-row__media">
                  <img
                    src="/images/courier-handoff.jpg"
                    alt="Volunteer courier handing an insulated dark green delivery crate of fresh food to a community shelter coordinator"
                  />
                </div>
              </article>

              <article className="step-row">
                <div>
                  <span className="step-row__num">03</span>
                  <h3 className="step-row__title">Confirm handoff and turn every rescue into verified impact.</h3>
                  <p className="step-row__body">
                    Once crates land on pantry shelves, Larder logs meal equivalents, avoided
                    emissions, and turnaround speed into an exportable ledger ready for sustainability
                    reporting and donor tax receipts.
                  </p>
                  <ul className="step-row__bullets">
                    <li>
                      <Check size={17} color="var(--color-forest-700)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                      <span>Audit-ready CSV export for monthly sustainability reporting</span>
                    </li>
                    <li>
                      <Check size={17} color="var(--color-forest-700)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                      <span>Neighborhood equity metrics to highlight underserved corridors</span>
                    </li>
                  </ul>
                  <div style={{ marginTop: '1.5rem' }}>
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={() => enterAs('coordinator', '/app/impact')}
                    >
                      View impact analytics
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className="step-row__media">
                  <img
                    src="/images/community-table.jpg"
                    alt="Diverse community volunteers placing wooden crates of fresh produce and bread onto oak pantry shelves"
                  />
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Project Impact Section */}
        <section id="impact" className="section section--peach">
          <div className="container">
            <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', maxWidth: '100%', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ maxWidth: 640 }}>
                <span className="eyebrow eyebrow--orange">
                  <Leaf size={14} aria-hidden="true" />
                  Project impact · Simulated 12-month dataset
                </span>
                <h2 className="section-header__title">
                  Measurable food recovery, neighborhood by neighborhood.
                </h2>
              </div>
              <Link to="/app/impact" className="btn btn--primary">
                Open full impact ledger
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="impact-layout">
              <div>
                <div className="impact-headline-stat tabular">
                  {totalMealsYear.toLocaleString()}
                </div>
                <p style={{ marginTop: 8, fontSize: '1rem', fontWeight: 600, color: 'var(--color-forest-800)' }}>
                  Estimated nutritious meals routed across 5 districts
                </p>

                <div className="impact-rows">
                  <div className="impact-row">
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--color-forest-900)' }}>Surplus diverted</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-ink-500)' }}>Edible food kept out of landfill</div>
                    </div>
                    <div className="impact-row__val tabular">{(totalKgYear / 1000).toFixed(1)} t</div>
                  </div>
                  <div className="impact-row">
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--color-forest-900)' }}>Emissions avoided</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-ink-500)' }}>Estimated at 2.5 kg CO₂e / kg food</div>
                    </div>
                    <div className="impact-row__val tabular">{totalCo2Year.toFixed(0)} t CO₂e</div>
                  </div>
                  <div className="impact-row">
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--color-forest-900)' }}>Safety clearance rate</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-ink-500)' }}>Cold-chain &amp; allergen checks passed</div>
                    </div>
                    <div className="impact-row__val tabular">96.4%</div>
                  </div>
                </div>
              </div>

              <div className="panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Monthly surplus rescued (kg)</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--color-ink-500)' }}>
                      Steady growth as bakeries &amp; produce co-ops onboard recurring pickups
                    </p>
                  </div>
                  <span className="chip chip--lime">+119% YoY growth</span>
                </div>

                <div style={{ width: '100%', height: 240 }} aria-label="Area chart of monthly kilograms of surplus food rescued from January to December">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={IMPACT_SERIES_12M} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#CDE3D2" vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#3D5D4D' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12, fill: '#3D5D4D' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 10,
                          border: '1.5px solid #0D4A30',
                          backgroundColor: '#FFFFFF',
                          fontSize: 13,
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="rescuedKg"
                        name="Rescued (kg)"
                        stroke="#0D4A30"
                        strokeWidth={3}
                        fill="#DCF4E6"
                        fillOpacity={0.85}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Category proportion strip */}
                <div>
                  <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-ink-500)', marginBottom: 8 }}>
                    Category mix
                  </div>
                  <div style={{ display: 'flex', height: 10, borderRadius: 999, overflow: 'hidden', gap: 2 }}>
                    {CATEGORY_BREAKDOWN.map((item) => (
                      <div
                        key={item.category}
                        style={{ width: `${item.share}%`, backgroundColor: item.color }}
                        title={`${item.category}: ${item.share}%`}
                      />
                    ))}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginTop: 10 }}>
                    {CATEGORY_BREAKDOWN.map((item) => (
                      <span key={item.category} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: 'var(--color-ink-700)', fontWeight: 500 }}>
                        <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: item.color }} />
                        {item.category} ({item.share}%)
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials — Explicitly Labelled as Illustrative Placeholders */}
        <section className="section">
          <div className="container">
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.25rem' }}>
              <div style={{ maxWidth: 620 }}>
                <span className="eyebrow">Community voices</span>
                <h2 className="section-header__title">
                  Designed alongside real kitchen and pantry workflows.
                </h2>
              </div>
              <span className="chip chip--orange">
                Illustrative placeholder quotes — replace with verified partners
              </span>
            </div>

            <div className="quotes-grid">
              {PLACEHOLDER_TESTIMONIALS.map((item) => (
                <article key={item.id} className="quote-card">
                  <div>
                    <span className="chip" style={{ marginBottom: '1rem' }}>
                      Sample Quote · Placeholder
                    </span>
                    <blockquote className="quote-card__text" style={{ margin: 0 }}>
                      “{item.quote}”
                    </blockquote>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <img
                        src={item.image}
                        alt=""
                        style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--color-border)' }}
                      />
                      <div>
                        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.92rem', color: 'var(--color-forest-900)' }}>
                          {item.author}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-ink-500)' }}>{item.role}</div>
                      </div>
                    </div>
                    <span className="chip chip--forest tabular">{item.metric}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Dual Role Call-to-Action Strip */}
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container split-cta">
            <div className="split-cta__pane split-cta__pane--donor on-dark">
              <div>
                <span className="eyebrow eyebrow--lime">For food donors</span>
                <h2 style={{ marginTop: '0.75rem', fontSize: 'clamp(1.5rem, 2.4vw, 2rem)', fontWeight: 800, color: 'var(--color-cream-50)' }}>
                  Turn end-of-shift surplus into documented community impact.
                </h2>
                <p style={{ marginTop: '0.75rem', color: 'rgba(245,239,228,0.82)', lineHeight: 1.6 }}>
                  Log a donation in under two minutes, schedule recurring weekly pickups, and
                  download clean monthly sustainability reports.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  className="btn btn--lime btn--lg"
                  onClick={() => enterAs('donor', '/app/donate')}
                >
                  Open Donor Workspace
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="split-cta__pane split-cta__pane--org on-dark">
              <div>
                <span className="eyebrow" style={{ color: '#FFF0D6' }}>For receiving organisations</span>
                <h2 style={{ marginTop: '0.75rem', fontSize: 'clamp(1.5rem, 2.4vw, 2rem)', fontWeight: 800, color: '#FFFFFF' }}>
                  Claim safe, fresh deliveries matched to your storage capacity.
                </h2>
                <p style={{ marginTop: '0.75rem', color: 'rgba(255,248,242,0.92)', lineHeight: 1.6 }}>
                  Filter available crates by cold-chain needs, dietary tags, and travel distance—then
                  reserve handoff slots directly on the corridor map.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  className="btn btn--lg"
                  style={{ backgroundColor: '#FFFFFF', color: 'var(--color-forest-950)' }}
                  onClick={() => enterAs('organisation', '/app')}
                >
                  Open Organisation Feed
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Architectural Footer */}
      <footer className="site-footer on-dark">
        <div className="container">
          <div className="site-footer__grid">
            <div>
              <BrandMark tone="light" />
              <p style={{ marginTop: '1rem', fontSize: '0.9rem', lineHeight: 1.6, color: 'rgba(245,239,228,0.78)', maxWidth: '30ch' }}>
                Modern surplus food routing built for commercial kitchens, community pantries, and
                local neighborhoods reducing daily food waste.
              </p>
            </div>

            <div>
              <div className="site-footer__heading">Platform</div>
              <ul className="site-footer__links">
                <li><Link to="/app">Role Dashboards</Link></li>
                <li><Link to="/app/donate">Create Donation</Link></li>
                <li><Link to="/app/safety">Safety Checklist</Link></li>
                <li><Link to="/app/matches">Matching &amp; Map</Link></li>
              </ul>
            </div>

            <div>
              <div className="site-footer__heading">Impact</div>
              <ul className="site-footer__links">
                <li><a href="#impact">Monthly Metrics</a></li>
                <li><Link to="/app/impact">Impact Ledger</Link></li>
                <li><a href="#how-it-works">Cold-Chain Protocol</a></li>
              </ul>
            </div>

            <div>
              <div className="site-footer__heading">Personas</div>
              <ul className="site-footer__links">
                <li><button type="button" className="btn--ghost" style={{ padding: 0, minHeight: 0, border: 'none', color: 'rgba(245,239,228,0.82)', fontSize: '0.9rem', fontWeight: 400 }} onClick={() => enterAs('donor')}>Donor Kitchen</button></li>
                <li><button type="button" className="btn--ghost" style={{ padding: 0, minHeight: 0, border: 'none', color: 'rgba(245,239,228,0.82)', fontSize: '0.9rem', fontWeight: 400 }} onClick={() => enterAs('organisation')}>Receiving Pantry</button></li>
                <li><button type="button" className="btn--ghost" style={{ padding: 0, minHeight: 0, border: 'none', color: 'rgba(245,239,228,0.82)', fontSize: '0.9rem', fontWeight: 400 }} onClick={() => enterAs('coordinator')}>Hub Coordinator</button></li>
              </ul>
            </div>

            <div>
              <div className="site-footer__heading">Corridor Digest</div>
              <p style={{ fontSize: '0.84rem', color: 'rgba(245,239,228,0.74)', marginBottom: '0.75rem' }}>
                Receive monthly surplus rescue benchmarks and safety updates.
              </p>
              {subscribed ? (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--color-lime-300)', fontSize: '0.88rem', fontWeight: 600 }}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Subscribed (demo mode)
                </div>
              ) : (
                <form onSubmit={handleSubscribe} noValidate>
                  <label htmlFor="footer-email" className="visually-hidden">
                    Email address
                  </label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      id="footer-email"
                      type="email"
                      autoComplete="email"
                      className="input"
                      placeholder="you@kitchen.org"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (emailError) setEmailError('');
                      }}
                      aria-invalid={Boolean(emailError)}
                      aria-describedby={emailError ? 'footer-email-err' : undefined}
                      style={{
                        backgroundColor: 'rgba(255,255,255,0.08)',
                        borderColor: 'rgba(252,249,244,0.22)',
                        color: '#FCF9F4',
                        minHeight: 42,
                      }}
                    />
                    <button type="submit" className="btn btn--lime">
                      Join
                    </button>
                  </div>
                  {emailError && (
                    <p id="footer-email-err" style={{ marginTop: 6, fontSize: '0.76rem', color: '#FCA5A5' }}>
                      {emailError}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>

          <div className="site-footer__bottom">
            <span>© 2026 Larder Food Rescue Platform — Startup product prototype using illustrative demo data.</span>
            <span>Fresh surplus, routed with care.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
