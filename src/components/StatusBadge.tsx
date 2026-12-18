import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileEdit,
  Handshake,
  ShieldCheck,
  Timer,
  Truck,
} from 'lucide-react';
import type { DonationStatus } from '../types';

const STATUS_META: Record<
  DonationStatus,
  { className: string; Icon: typeof Clock }
> = {
  Draft: { className: 'status-badge--draft', Icon: FileEdit },
  Listed: { className: 'status-badge--listed', Icon: Clock },
  'Safety Verified': { className: 'status-badge--safety-verified', Icon: ShieldCheck },
  Matched: { className: 'status-badge--matched', Icon: Handshake },
  'In Transit': { className: 'status-badge--in-transit', Icon: Truck },
  Delivered: { className: 'status-badge--delivered', Icon: CheckCircle2 },
  'Expiring Soon': { className: 'status-badge--expiring-soon', Icon: Timer },
  'Held / Review': { className: 'status-badge--held', Icon: AlertTriangle },
};

export function StatusBadge({ status }: { status: DonationStatus }) {
  const meta = STATUS_META[status];
  const Icon = meta.Icon;
  return (
    <span className={`status-badge ${meta.className}`}>
      <Icon size={13} strokeWidth={2.3} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
