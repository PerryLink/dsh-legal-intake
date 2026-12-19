import test from 'node:test';
import assert from 'node:assert/strict';
import { triageLegalIntakeV2 } from '../lib/v2-domain-ops.js';

test('triageLegalIntakeV2 detects conflict and escalates high-value deals', () => {
  const res = triageLegalIntakeV2(
    {
      matterId: 'M-101',
      counterparty: 'Acme Corp',
      dealValueText: '2,500,000.00',
      conflictParties: ['acme corp'],
    },
    {
      snapshotId: 'intake-2026',
      effectiveFrom: '2026-01-01',
      effectiveTo: '2026-12-31',
      highValueThresholdCents: 100_000_000n,
      slaHoursByTier: { urgent: 4, standard: 24, low: 72 },
    },
    '2026-06-01',
  );
  assert.equal(res.schemaVersion, 'DomainResult/v1');
  assert.equal(res.data.conflictDetected, true);
  assert.equal(res.data.priorityTier, 'urgent');
  assert.equal(res.data.slaHours, 4);
});
