import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_DONATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORGANISATIONS,
} from '../data/seed';
import type {
  AppNotification,
  Donation,
  DonationStatus,
  Organisation,
  SafetyChecklist,
  ToastMessage,
  UserRole,
} from '../types';

const STORAGE_KEY = 'larder_state_v1';

interface PersistedState {
  donations: Donation[];
  organisations: Organisation[];
  notifications: AppNotification[];
  role: UserRole;
}

interface LarderContextValue {
  role: UserRole;
  setRole: (role: UserRole) => void;
  donations: Donation[];
  organisations: Organisation[];
  notifications: AppNotification[];
  unreadCount: number;
  toasts: ToastMessage[];
  addDonation: (donation: Omit<Donation, 'id' | 'referenceCode' | 'createdAt' | 'coordinates'>) => Donation;
  updateDonationStatus: (donationId: string, status: DonationStatus, courierName?: string) => void;
  updateSafetyChecklist: (
    donationId: string,
    safety: SafetyChecklist,
    newStatus: 'Safety Verified' | 'Held / Review'
  ) => void;
  matchDonation: (donationId: string, orgId: string, pickupSlot: string, courierName: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;
}

const LarderContext = createContext<LarderContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (Array.isArray(parsed.donations) && parsed.donations.length > 0 && Array.isArray(parsed.organisations)) {
        return {
          donations: parsed.donations,
          organisations: parsed.organisations,
          notifications: Array.isArray(parsed.notifications) ? parsed.notifications : INITIAL_NOTIFICATIONS,
          role: parsed.role ?? 'donor',
        };
      }
    }
  } catch {
    // Fallback cleanly to seed data
  }
  return {
    donations: INITIAL_DONATIONS,
    organisations: INITIAL_ORGANISATIONS,
    notifications: INITIAL_NOTIFICATIONS,
    role: 'donor',
  };
}

export function LarderProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const setRole = useCallback(
    (role: UserRole) => {
      setState((prev) => ({ ...prev, role }));
      const labelMap: Record<UserRole, string> = {
        donor: 'Donor Workspace (Harborview Bakery)',
        organisation: 'Organisation Feed (St. Jude Pantry)',
        coordinator: 'Coordinator Dispatch Board',
      };
      pushToast({
        title: `Switched to ${labelMap[role]}`,
        description: 'Dashboard views and quick actions updated.',
        tone: 'info',
      });
    },
    [pushToast]
  );

  const addDonation = useCallback(
    (payload: Omit<Donation, 'id' | 'referenceCode' | 'createdAt' | 'coordinates'>) => {
      const num = 1043 + Math.floor(Math.random() * 90);
      const created: Donation = {
        ...payload,
        id: `don-${Date.now()}`,
        referenceCode: `LRD-${num}`,
        createdAt: new Date().toISOString(),
        coordinates: {
          x: 290 + Math.floor(Math.random() * 380),
          y: 210 + Math.floor(Math.random() * 250),
        },
      };

      const notif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: `New donation logged: ${created.referenceCode}`,
        body: `${created.quantityKg} kg ${created.title} (${created.status}).`,
        timestamp: 'Just now',
        type: created.status === 'Held / Review' ? 'safety' : 'match',
        read: false,
        link: created.status === 'Held / Review' ? '/app/safety' : '/app/matches',
      };

      setState((prev) => ({
        ...prev,
        donations: [created, ...prev.donations],
        notifications: [notif, ...prev.notifications],
      }));

      pushToast({
        title: created.status === 'Held / Review' ? 'Donation saved on safety hold' : 'Donation published',
        description: `${created.referenceCode} · ${created.quantityKg} kg ${created.title}`,
        tone: created.status === 'Held / Review' ? 'warning' : 'success',
      });
      return created;
    },
    [pushToast]
  );

  const updateDonationStatus = useCallback(
    (donationId: string, status: DonationStatus, courierName?: string) => {
      setState((prev) => {
        const target = prev.donations.find((d) => d.id === donationId);
        const nextDonations = prev.donations.map((d) =>
          d.id === donationId
            ? {
                ...d,
                status,
                courierName: courierName ?? d.courierName,
                deliveredAt: status === 'Delivered' ? new Date().toISOString() : d.deliveredAt,
              }
            : d
        );
        const nextNotif: AppNotification | null = target
          ? {
              id: `notif-${Date.now()}`,
              title: `${target.referenceCode} moved to ${status}`,
              body: courierName ? `Assigned to ${courierName}.` : target.title,
              timestamp: 'Just now',
              type: status === 'Delivered' ? 'delivery' : status === 'Held / Review' ? 'safety' : 'match',
              read: false,
              link: '/app',
            }
          : null;
        return {
          ...prev,
          donations: nextDonations,
          notifications: nextNotif ? [nextNotif, ...prev.notifications] : prev.notifications,
        };
      });

      pushToast({
        title: `Status updated to ${status}`,
        tone: status === 'Held / Review' ? 'warning' : 'success',
      });
    },
    [pushToast]
  );

  const updateSafetyChecklist = useCallback(
    (donationId: string, safety: SafetyChecklist, newStatus: 'Safety Verified' | 'Held / Review') => {
      setState((prev) => {
        const target = prev.donations.find((d) => d.id === donationId);
        const nextDonations = prev.donations.map((d) =>
          d.id === donationId ? { ...d, safety, status: newStatus } : d
        );
        const notif: AppNotification | null = target
          ? {
              id: `notif-${Date.now()}`,
              title:
                newStatus === 'Safety Verified'
                  ? `Safety cleared: ${target.referenceCode}`
                  : `Safety hold active: ${target.referenceCode}`,
              body:
                newStatus === 'Safety Verified'
                  ? 'Ready for instant organisation matching.'
                  : safety.notes || 'Checklist requires corrective action before routing.',
              timestamp: 'Just now',
              type: 'safety',
              read: false,
              link: newStatus === 'Safety Verified' ? '/app/matches' : '/app/safety',
            }
          : null;
        return {
          ...prev,
          donations: nextDonations,
          notifications: notif ? [notif, ...prev.notifications] : prev.notifications,
        };
      });

      pushToast({
        title: newStatus === 'Safety Verified' ? 'Safety checklist approved' : 'Lot placed on hold',
        description:
          newStatus === 'Safety Verified'
            ? 'This donation is now eligible for matching.'
            : 'Resolve flagged items before releasing for pickup.',
        tone: newStatus === 'Safety Verified' ? 'success' : 'warning',
      });
    },
    [pushToast]
  );

  const matchDonation = useCallback(
    (donationId: string, orgId: string, pickupSlot: string, courierName: string) => {
      setState((prev) => {
        const org = prev.organisations.find((o) => o.id === orgId);
        const target = prev.donations.find((d) => d.id === donationId);
        if (!org || !target) return prev;

        const nextDonations = prev.donations.map((d) =>
          d.id === donationId
            ? {
                ...d,
                status: 'Matched' as DonationStatus,
                matchedOrgId: org.id,
                matchedOrgName: org.name,
                pickupSlot,
                courierName,
              }
            : d
        );
        const nextOrgs = prev.organisations.map((o) =>
          o.id === orgId
            ? { ...o, currentLoadKg: Math.min(o.maxCapacityKg, o.currentLoadKg + target.quantityKg) }
            : o
        );
        const notif: AppNotification = {
          id: `notif-${Date.now()}`,
          title: `Match confirmed: ${target.referenceCode}`,
          body: `${org.name} reserved pickup slot ${pickupSlot}.`,
          timestamp: 'Just now',
          type: 'match',
          read: false,
          link: '/app/matches',
        };
        return {
          ...prev,
          donations: nextDonations,
          organisations: nextOrgs,
          notifications: [notif, ...prev.notifications],
        };
      });

      pushToast({
        title: 'Organisation match confirmed',
        description: `Pickup window locked for ${pickupSlot}.`,
        tone: 'success',
      });
    },
    [pushToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      donations: INITIAL_DONATIONS,
      organisations: INITIAL_ORGANISATIONS,
      notifications: INITIAL_NOTIFICATIONS,
      role: 'donor',
    });
    pushToast({
      title: 'Workspace reset to default seed data',
      tone: 'info',
    });
  }, [pushToast]);

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const value = useMemo<LarderContextValue>(
    () => ({
      role: state.role,
      setRole,
      donations: state.donations,
      organisations: state.organisations,
      notifications: state.notifications,
      unreadCount,
      toasts,
      addDonation,
      updateDonationStatus,
      updateSafetyChecklist,
      matchDonation,
      markNotificationRead,
      markAllNotificationsRead,
      pushToast,
      dismissToast,
      resetDemoData,
    }),
    [
      state,
      setRole,
      unreadCount,
      toasts,
      addDonation,
      updateDonationStatus,
      updateSafetyChecklist,
      matchDonation,
      markNotificationRead,
      markAllNotificationsRead,
      pushToast,
      dismissToast,
      resetDemoData,
    ]
  );

  return <LarderContext.Provider value={value}>{children}</LarderContext.Provider>;
}

export function useLarder() {
  const ctx = useContext(LarderContext);
  if (!ctx) throw new Error('useLarder must be used within LarderProvider');
  return ctx;
}
