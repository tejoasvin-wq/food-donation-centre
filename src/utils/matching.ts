import { STORAGE_TEMP_RULES } from '../data/seed';
import type { Donation, Organisation, SafetyChecklist, StorageTier } from '../types';

export interface MatchBreakdown {
  org: Organisation;
  totalScore: number;
  distanceKm: number;
  etaMinutes: number;
  storageFit: boolean;
  categoryFit: boolean;
  capacityRemainingKg: number;
  capacityFit: boolean;
  dietaryOverlap: string[];
  reasons: string[];
}

export function isTemperatureSafe(tier: StorageTier, tempC: number | null): boolean {
  if (tempC === null || Number.isNaN(tempC)) return false;
  const rule = STORAGE_TEMP_RULES[tier];
  if (rule.min !== null && tempC < rule.min) return false;
  if (rule.max !== null && tempC > rule.max) return false;
  return true;
}

export function evaluateSafetyScore(safety: SafetyChecklist, tier: StorageTier): {
  passedCount: number;
  totalChecks: number;
  isClear: boolean;
  failedItems: string[];
} {
  const tempOk = isTemperatureSafe(tier, safety.temperatureC);
  const checks = [
    { key: 'temp', label: `Safe ${tier.toLowerCase()} temperature reading`, pass: tempOk },
    { key: 'seal', label: 'Packaging sealed & intact', pass: safety.packagingSealed },
    { key: 'useBy', label: 'Within use-by / safe serving window', pass: safety.withinUseBy },
    { key: 'allergen', label: 'Allergens clearly labelled', pass: safety.allergensLabelled },
    { key: 'cross', label: 'No cross-contamination risk', pass: safety.noCrossContamination },
    { key: 'stored', label: 'Maintained in compliant storage', pass: safety.storedProperly },
  ];
  const passedCount = checks.filter((c) => c.pass).length;
  const failedItems = checks.filter((c) => !c.pass).map((c) => c.label);
  return {
    passedCount,
    totalChecks: checks.length,
    isClear: passedCount === checks.length,
    failedItems,
  };
}

export function rankOrganisationsForDonation(
  donation: Donation,
  organisations: Organisation[]
): MatchBreakdown[] {
  return organisations
    .map((org) => {
      const dx = (org.coordinates.x - donation.coordinates.x) / 95;
      const dy = (org.coordinates.y - donation.coordinates.y) / 95;
      const distanceKm = Math.max(0.6, Math.round(Math.hypot(dx, dy) * 10) / 10);
      const etaMinutes = Math.max(7, Math.round(distanceKm * 5.6 + 4));

      const storageFit = org.storageSupport.includes(donation.storageTier);
      const categoryFit = org.acceptedCategories.includes(donation.category);
      const capacityRemainingKg = Math.max(0, org.maxCapacityKg - org.currentLoadKg);
      const capacityFit = capacityRemainingKg >= donation.quantityKg;
      const dietaryOverlap = donation.dietaryTags.filter((tag) =>
        org.dietaryPriority.some((p) => p.toLowerCase() === tag.toLowerCase())
      );

      let score = 0;
      const reasons: string[] = [];

      if (storageFit) {
        score += 34;
        reasons.push(`${donation.storageTier} storage ready`);
      }
      if (categoryFit) {
        score += 22;
        reasons.push(`Accepts ${donation.category.toLowerCase()}`);
      }
      if (capacityFit) {
        score += 20;
        reasons.push(`${capacityRemainingKg} kg rack space free`);
      } else {
        score += Math.round((capacityRemainingKg / Math.max(1, donation.quantityKg)) * 12);
      }

      // Distance reward up to 18 points
      score += Math.max(2, Math.round(18 - distanceKm * 2.6));
      if (distanceKm <= 2.5) reasons.push('Under 2.5 km corridor');

      // Dietary alignment up to 6 points
      if (dietaryOverlap.length > 0) {
        score += Math.min(6, dietaryOverlap.length * 3);
        reasons.push(`Matches ${dietaryOverlap[0]}`);
      }

      return {
        org,
        totalScore: Math.min(99, score),
        distanceKm,
        etaMinutes,
        storageFit,
        categoryFit,
        capacityRemainingKg,
        capacityFit,
        dietaryOverlap,
        reasons: reasons.slice(0, 3),
      };
    })
    .sort((a, b) => b.totalScore - a.totalScore);
}

export function formatTimeRemaining(deadlineIso: string): {
  label: string;
  urgency: 'critical' | 'soon' | 'comfortable' | 'past';
  progressPct: number;
} {
  const diffMs = new Date(deadlineIso).getTime() - Date.now();
  if (diffMs <= 0) {
    return { label: 'Window closed', urgency: 'past', progressPct: 100 };
  }
  const totalMin = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  const label = hours > 0 ? `${hours}h ${mins}m left` : `${mins}m left`;

  // Progress bar shows time elapsed against an 8-hour reference window
  const remainingPct = Math.min(100, Math.max(6, (totalMin / (8 * 60)) * 100));
  if (hours < 2 || (hours === 2 && mins <= 30)) {
    return { label, urgency: 'critical', progressPct: remainingPct };
  }
  if (hours < 4) {
    return { label, urgency: 'soon', progressPct: remainingPct };
  }
  return { label, urgency: 'comfortable', progressPct: remainingPct };
}

export function formatShortTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function estimateCo2Kg(foodKg: number): number {
  return Math.round(foodKg * 2.5 * 10) / 10; // ~2.5 kg CO2e saved per kg rescued food
}
