// Every selectable country has researched real-estate figures (GENERAL uses the generic fallback).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JURISDICTIONS } from '../src/data/translations.js';
import { COUNTRIES } from '../src/skills/real_estate/constants.js';
import { evaluateRealEstate } from '../src/skills/real_estate/verdict.js';

test('each jurisdiction except GENERAL has country constants', () => {
  const missing = JURISDICTIONS.map((j) => j.id).filter((id) => id !== 'GENERAL' && !COUNTRIES[id]);
  assert.deepEqual(missing, []);
});

test('US and Europe are selectable', () => {
  const ids = JURISDICTIONS.map((j) => j.id);
  for (const id of ['US', 'UK', 'DE', 'FR', 'ES', 'IT', 'NL', 'EU']) assert.ok(ids.includes(id), id);
});

test('France: 40% payments exceed the verified 35% cap → STOP', () => {
  const r = evaluateRealEstate({
    subtype: 'ready', financing: 'mortgage', price: 300_000, down_payment: 60_000, mortgage_rate: 3.5, mortgage_years: 25,
    net_income_monthly: 3_000, income_stability: 'stable', monthly_expenses: 800, liquid_savings: 90_000,
    title_status: 'registered', seller_is_owner: 'yes', payment_to: 'owner', deposit_before_docs: 'no',
  }, 'FR');
  assert.ok(r.metrics.dti > 0.35 && r.metrics.dti < 0.45, `dti ${r.metrics.dti}`);
  assert.ok(r.redLines.some((x) => x.id === 'R5_dti_over_cap'));
});
