import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Building2,
  ClipboardCheck,
  Compass,
  Handshake,
  LayoutDashboard,
  Plus,
  RotateCcw,
  ShieldCheck,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import { useLarder } from '../context/LarderContext';
import type { UserRole } from '../types';
import { BrandMark } from './BrandMark';
import '../styles/app.css';

interface AppShellProps {
  children: React.ReactNode;
}

const ROLE_META: Record<UserRole, { label: string; short: string; org: string }> = {
  donor: { label: 'Donor', short: 'Donor', org: 'Harborview Bakery & Kitchen' },
  organisation: { label: 'Organisation', short: 'Org', org: 'St. Jude Community Pantry' },
  coordinator: { label: 'Coordinator', short: 'Hub', org: 'Metro Rescue Dispatch' },
};

export function AppShell({ children }: AppShellProps) {
  const {
    role,
    setRole,
    donations,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    resetDemoData,
  } = useLarder();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const notifWrapRef = useRef<HTMLDivElement>(null);

  const safetyQueueCount = donations.filter(
    (d) => d.status === 'Listed' || d.status === 'Held / Review'
  ).length;
  const matchReadyCount = donations.filter(
    (d) => d.status === 'Safety Verified' || d.status === 'Expiring Soon'
  ).length;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifWrapRef.current && !notifWrapRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <div className="app-shell">
      <a href="#workspace-main" className="skip-link visually-hidden">
        Skip to workspace content
      </a>

      {/* Desktop Sidebar */}
      <aside className="app-sidebar on-dark" aria-label="Workspace navigation">
        <div className="app-sidebar__brand">
          <Link to="/" aria-label="Back to Larder landing page">
            <BrandMark tone="light" size="sm" />
          </Link>
        </div>

        <div className="app-sidebar__section-label">Operations</div>
        <nav className="app-sidebar__nav" aria-label="Primary workspace">
          <NavLink
            to="/app"
            end
            className={({ isActive }) =>
              `app-sidebar__link ${isActive ? 'app-sidebar__link--active' : ''}`
            }
          >
            <LayoutDashboard size={18} aria-hidden="true" />
            <span>Dashboard</span>
          </NavLink>
          <NavLink
            to="/app/donate"
            className={({ isActive }) =>
              `app-sidebar__link ${isActive ? 'app-sidebar__link--active' : ''}`
            }
          >
            <Plus size={18} aria-hidden="true" />
            <span>New Donation</span>
          </NavLink>
          <NavLink
            to="/app/safety"
            className={({ isActive }) =>
              `app-sidebar__link ${isActive ? 'app-sidebar__link--active' : ''}`
            }
          >
            <ShieldCheck size={18} aria-hidden="true" />
            <span>Safety Checklist</span>
            {safetyQueueCount > 0 && (
              <span className="app-sidebar__badge tabular">{safetyQueueCount}</span>
            )}
          </NavLink>
          <NavLink
            to="/app/matches"
            className={({ isActive }) =>
              `app-sidebar__link ${isActive ? 'app-sidebar__link--active' : ''}`
            }
          >
            <Handshake size={18} aria-hidden="true" />
            <span>Matching &amp; Map</span>
            {matchReadyCount > 0 && (
              <span
                className="app-sidebar__badge tabular"
                style={{ backgroundColor: 'var(--color-lime-400)', color: 'var(--color-forest-950)' }}
              >
                {matchReadyCount}
              </span>
            )}
          </NavLink>
        </nav>

        <div className="app-sidebar__section-label">Reporting</div>
        <nav className="app-sidebar__nav" aria-label="Reporting">
          <NavLink
            to="/app/impact"
            className={({ isActive }) =>
              `app-sidebar__link ${isActive ? 'app-sidebar__link--active' : ''}`
            }
          >
            <BarChart3 size={18} aria-hidden="true" />
            <span>Impact</span>
          </NavLink>
          <Link to="/" className="app-sidebar__link">
            <Compass size={18} aria-hidden="true" />
            <span>Public Website</span>
          </Link>
        </nav>

        <div className="app-sidebar__footer">
          <div className="app-sidebar__persona">
            <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--color-lime-300)' }}>
              Active Persona
            </div>
            <div style={{ marginTop: 3, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.86rem', color: 'var(--color-cream-50)' }}>
              {ROLE_META[role].org}
            </div>
          </div>
          <button
            type="button"
            className="btn btn--outline-light btn--sm"
            onClick={resetDemoData}
            style={{ width: '100%' }}
          >
            <RotateCcw size={13} aria-hidden="true" />
            Reset Demo Data
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="app-main-col">
        <header className="app-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/" className="app-topbar__brand-mobile" aria-label="Larder home">
              <BrandMark size="sm" />
            </Link>

            <div className="role-switcher" role="group" aria-label="Switch user role view">
              {(['donor', 'organisation', 'coordinator'] as UserRole[]).map((r) => {
                const Icon =
                  r === 'donor' ? UtensilsCrossed : r === 'organisation' ? Building2 : Truck;
                return (
                  <button
                    key={r}
                    type="button"
                    className="role-switcher__btn"
                    aria-pressed={role === r}
                    onClick={() => {
                      setRole(r);
                      navigate('/app');
                    }}
                  >
                    <Icon size={13} aria-hidden="true" />
                    <span>{ROLE_META[r].label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            {/* Notifications Popover */}
            <div className="notif-wrap" ref={notifWrapRef}>
              <button
                type="button"
                className="btn btn--secondary btn--icon"
                aria-label={`Notifications (${unreadCount} unread)`}
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((v) => !v)}
                style={{ position: 'relative' }}
              >
                <Bell size={18} />
                {unreadCount > 0 && <span className="notif-dot tabular">{unreadCount}</span>}
              </button>

              {notifOpen && (
                <div className="notif-panel" role="region" aria-label="Notifications">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.8rem 1rem',
                      borderBottom: '1px solid var(--color-border)',
                      backgroundColor: 'var(--color-cream-50)',
                    }}
                  >
                    <strong style={{ fontFamily: 'var(--font-display)', fontSize: '0.88rem', color: 'var(--color-forest-900)' }}>
                      Activity Alerts
                    </strong>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        style={{ minHeight: 28, fontSize: '0.75rem' }}
                        onClick={markAllNotificationsRead}
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div style={{ maxHeight: 330, overflowY: 'auto' }}>
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        className={`notif-item ${!n.read ? 'notif-item--unread' : ''}`}
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                          if (n.link) navigate(n.link);
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            width: 8,
                            height: 8,
                            marginTop: 6,
                            borderRadius: '50%',
                            flexShrink: 0,
                            backgroundColor:
                              n.type === 'urgent'
                                ? 'var(--color-orange-600)'
                                : n.type === 'safety'
                                  ? 'var(--color-coral-500)'
                                  : n.type === 'delivery'
                                    ? 'var(--color-forest-700)'
                                    : 'var(--color-lime-500)',
                          }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '0.83rem', fontWeight: 700, color: 'var(--color-forest-900)' }}>
                            {n.title}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--color-ink-600)', marginTop: 2 }}>
                            {n.body}
                          </div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--color-ink-400)', marginTop: 4 }}>
                            {n.timestamp}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link to="/app/donate" className="btn btn--primary btn--sm" style={{ minHeight: 38 }}>
              <Plus size={15} aria-hidden="true" />
              <span>Log Surplus</span>
            </Link>
          </div>
        </header>

        <main id="workspace-main" tabIndex={-1} className="app-content">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Navigation */}
      <nav className="app-bottom-nav on-dark" aria-label="Mobile workspace">
        <NavLink
          to="/app"
          end
          className={({ isActive }) =>
            `app-bottom-nav__link ${isActive ? 'app-bottom-nav__link--active' : ''}`
          }
        >
          <LayoutDashboard size={19} aria-hidden="true" />
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/app/donate"
          className={({ isActive }) =>
            `app-bottom-nav__link ${isActive ? 'app-bottom-nav__link--active' : ''}`
          }
        >
          <Plus size={20} aria-hidden="true" />
          <span>Donate</span>
        </NavLink>
        <NavLink
          to="/app/safety"
          className={({ isActive }) =>
            `app-bottom-nav__link ${isActive ? 'app-bottom-nav__link--active' : ''}`
          }
        >
          <ClipboardCheck size={19} aria-hidden="true" />
          <span>Safety</span>
        </NavLink>
        <NavLink
          to="/app/matches"
          className={({ isActive }) =>
            `app-bottom-nav__link ${isActive ? 'app-bottom-nav__link--active' : ''}`
          }
        >
          <Handshake size={19} aria-hidden="true" />
          <span>Match</span>
        </NavLink>
        <NavLink
          to="/app/impact"
          className={({ isActive }) =>
            `app-bottom-nav__link ${isActive ? 'app-bottom-nav__link--active' : ''}`
          }
        >
          <BarChart3 size={19} aria-hidden="true" />
          <span>Impact</span>
        </NavLink>
      </nav>
    </div>
  );
}
