export interface IntakeSlaSnapshot {
  readonly snapshotId: string;
  readonly effectiveFrom: string;
  readonly effectiveTo: string;
  readonly highValueThresholdCents: bigint;
  readonly slaHoursByTier: Readonly<{ urgent: number; standard: number; low: number }>;
}

export interface LegalIntakeMatter {
  readonly matterId: string;
  readonly counterparty: string;
  readonly dealValueText: string;
  readonly conflictParties: readonly string[];
  readonly urgent?: boolean;
}

export interface IntakeTriageResult {
  readonly matterId: string;
  readonly conflictDetected: boolean;
  readonly priorityTier: 'urgent' | 'standard' | 'low';
  readonly slaHours: number;
  readonly dealValueFormatted: string;
}

export interface DomainResultV1<T> {
  readonly schemaVersion: 'DomainResult/v1';
  readonly domain: 'legal-intake';
  readonly pinnedSnapshotId: string;
  readonly disclaimer: string;
  readonly data: T;
  readonly warnings: readonly string[];
}

function parseCents(raw: string): bigint {
  const clean = raw.trim().replace(/[,_\s¥$]/g, '');
  if (!/^\d+(\.\d+)?$/.test(clean)) throw new Error(`Invalid deal value: ${raw}`);
  const [w, f = ''] = clean.split('.');
  return BigInt(w ?? '0') * 100n + BigInt(f.padEnd(2, '0').slice(0, 2));
}

function formatCents(v: bigint): string {
  return `${(v / 100n).toString()}.${(v % 100n).toString().padStart(2, '0')}`;
}

export function triageLegalIntakeV2(
  matter: LegalIntakeMatter,
  snapshot: IntakeSlaSnapshot,
  asOfDate: string,
): DomainResultV1<IntakeTriageResult> {
  const warnings: string[] = [];
  if (asOfDate < snapshot.effectiveFrom || asOfDate > snapshot.effectiveTo) {
    warnings.push(`Intake SLA snapshot ${snapshot.snapshotId} is outside effective dates.`);
  }
  const value = parseCents(matter.dealValueText);
  const conflictDetected = matter.conflictParties.some(
    (p) => p.trim().toLowerCase() === matter.counterparty.trim().toLowerCase(),
  );
  if (conflictDetected) {
    warnings.push(`Potential conflict of interest with counterparty: ${matter.counterparty}`);
  }
  const priorityTier =
    matter.urgent || value >= snapshot.highValueThresholdCents
      ? 'urgent'
      : value > 0n
        ? 'standard'
        : 'low';
  return {
    schemaVersion: 'DomainResult/v1',
    domain: 'legal-intake',
    pinnedSnapshotId: snapshot.snapshotId,
    disclaimer: 'Operational intake triage only; not formal legal advice or final conflict clearance.',
    data: {
      matterId: matter.matterId,
      conflictDetected,
      priorityTier,
      slaHours: snapshot.slaHoursByTier[priorityTier],
      dealValueFormatted: formatCents(value),
    },
    warnings,
  };
}
