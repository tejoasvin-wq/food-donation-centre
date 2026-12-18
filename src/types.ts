export type UserRole = 'donor' | 'organisation' | 'coordinator';

export type FoodCategory =
  | 'Fresh Produce'
  | 'Baked Goods'
  | 'Prepared Meals'
  | 'Dairy & Chilled'
  | 'Pantry Staples'
  | 'Beverages';

export type StorageTier = 'Ambient' | 'Chilled' | 'Frozen' | 'Hot Hold';

export type DonationStatus =
  | 'Draft'
  | 'Listed'
  | 'Safety Verified'
  | 'Matched'
  | 'In Transit'
  | 'Delivered'
  | 'Expiring Soon'
  | 'Held / Review';

export interface SafetyChecklist {
  temperatureC: number | null;
  temperaturePass: boolean;
  packagingSealed: boolean;
  withinUseBy: boolean;
  allergensLabelled: boolean;
  noCrossContamination: boolean;
  storedProperly: boolean;
  notes: string;
  verifiedBy?: string;
  verifiedAt?: string;
}

export interface Donation {
  id: string;
  referenceCode: string;
  title: string;
  donorId: string;
  donorName: string;
  donorNeighborhood: string;
  category: FoodCategory;
  quantityKg: number;
  estimatedServings: number;
  storageTier: StorageTier;
  packaging: string;
  dietaryTags: string[];
  allergens: string[];
  readyFrom: string;
  pickupDeadline: string; // ISO string
  pickupNotes: string;
  imageUrl: string;
  status: DonationStatus;
  safety: SafetyChecklist;
  matchedOrgId?: string;
  matchedOrgName?: string;
  pickupSlot?: string;
  courierName?: string;
  createdAt: string;
  deliveredAt?: string;
  coordinates: { x: number; y: number }; // 0..1000 SVG map space
}

export interface Organisation {
  id: string;
  name: string;
  type: 'Community Pantry' | 'Family Shelter' | 'Soup Kitchen' | 'Campus Hub' | 'Mutual Aid Center';
  neighborhood: string;
  address: string;
  distanceKm: number;
  etaMinutes: number;
  maxCapacityKg: number;
  currentLoadKg: number;
  storageSupport: StorageTier[];
  acceptedCategories: FoodCategory[];
  dietaryPriority: string[];
  openUntil: string;
  contactName: string;
  verified: boolean;
  ratingNote: string;
  coordinates: { x: number; y: number };
  imageUrl: string;
  weeklyMealsServed: number;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  type: 'match' | 'safety' | 'delivery' | 'urgent';
  read: boolean;
  link?: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'warning' | 'error' | 'info';
}

export interface ImpactMonthlyPoint {
  month: string;
  rescuedKg: number;
  mealsShared: number;
  co2AvoidedTonnes: number;
}

export interface DistrictMetric {
  district: string;
  activeDonors: number;
  activeOrgs: number;
  rescuedKg: number;
  avgPickupMin: number;
  fulfillmentRate: number;
}
