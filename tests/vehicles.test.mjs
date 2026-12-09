// The five reference cases for the vehicles card, agreed with the product owner (2026-12-09).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateVehicles, STATUS } from '../src/skills/vehicles/verdict.js';
import { resaleValue } from '../src/skills/vehicles/calculators.js';

const ids = (list) => list.map((x) => x.id);
const household = { existing_debt_monthly: 0, monthly_expenses: 8_000 };

test('Calculator — a new car keeps about 43% after 5 years (20% then 15% a year)', () => {
  const v = resaleValue(100, 0, 5);
  assert.ok(v > 41 && v < 43, `value ${v}`);
});

test('Case 1 — Egypt private sale, unverified POA, cash deposit before inspection → STOP', () => {
  const r = evaluateVehicles({
    ...household, subtype: 'used_private', payment_method: 'cash', price: 880_000, market_price: 1_000_000, car_age_years: 5,
    fuel_monthly: 3_000, insurance_annual: 15_000, net_income_monthly: 60_000, liquid_savings: 1_500_000,
    inspection: 'planned', vin_match: 'yes', damage: 'none', lien: 'clear', ownership: 'poa_unverified',
    deposit_before_inspection: 'yes', payment_to: 'cash_no_receipt', pressure: 'today',
  }, 'EG');
  assert.equal(r.status, STATUS.STOP);
  for (const id of ['V1_not_owner', 'V6_deposit_first']) assert.ok(ids(r.redLines).includes(id), id);
});

test('Case 2 — Saudi new car, cash, costs ~9% of income, fair price → GO', () => {
  const r = evaluateVehicles({
    ...household, subtype: 'new', payment_method: 'cash', price: 100_000, fuel_monthly: 900, insurance_annual: 4_000,
    net_income_monthly: 20_000, liquid_savings: 250_000, warranty: 'yes', pressure: 'none', alternatives_viewed: 4,
  }, 'SA');
  assert.ok(r.metrics.carShare < 0.1, `share ${r.metrics.carShare}`);
  assert.equal(r.status, STATUS.GO, JSON.stringify([ids(r.redLines), ids(r.yellowFlags), r.missing.map((q) => q.id)]));
});

test('Case 3 — UK dealer car, +12% over market, partial history, ~18% of income → GO WITH CONDITIONS', () => {
  const r = evaluateVehicles({
    ...household, monthly_expenses: 1_200, subtype: 'used_dealer', payment_method: 'cash', price: 11_200, market_price: 10_000,
    car_age_years: 4, fuel_monthly: 330, insurance_annual: 900, net_income_monthly: 2_500, liquid_savings: 30_000,
    inspection: 'independent', vin_match: 'yes', damage: 'none', service_history: 'partial', lien: 'clear',
    ownership: 'owner', deposit_before_inspection: 'no', payment_to: 'owner_account', warranty: 'yes',
    pressure: 'none', alternatives_viewed: 5,
  }, 'UK');
  assert.ok(r.metrics.carShare > 0.15 && r.metrics.carShare < 0.25, `share ${r.metrics.carShare}`);
  assert.equal(r.status, STATUS.GO_WITH_CONDITIONS, JSON.stringify(ids(r.yellowFlags)));
  for (const id of ['Y_overprice', 'Y_history', 'Y_car_share']) assert.ok(ids(r.yellowFlags).includes(id), id);
});

const egyptImport = {
  ...household, subtype: 'import', payment_method: 'cash', price: 900_000, market_price: 950_000, car_age_years: 2,
  fuel_monthly: 2_500, insurance_annual: 12_000, net_income_monthly: 70_000, liquid_savings: 2_000_000,
  inspection: 'independent', vin_match: 'yes', damage: 'none', lien: 'clear', deposit_before_inspection: 'no',
  payment_to: 'registry', pressure: 'none', alternatives_viewed: 4,
};

test('Case 4a — import with temporary customs clearance → STOP', () => {
  const r = evaluateVehicles({ ...egyptImport, customs_status: 'temporary' }, 'EG');
  assert.equal(r.status, STATUS.STOP);
  assert.deepEqual(ids(r.redLines), ['V9_customs']);
});

test('Case 4b — import with customs status left blank or unknown → CANNOT JUDGE YET', () => {
  for (const customs_status of [undefined, 'unknown']) {
    const r = evaluateVehicles({ ...egyptImport, customs_status }, 'EG');
    assert.equal(r.status, STATUS.INCOMPLETE, String(customs_status));
  }
});

test('Case 5 — UAE excavator: profitable as planned, loss-making at −30% work, no contracts → STOP FOR NOW', () => {
  const r = evaluateVehicles({
    ...household, subtype: 'equipment', equipment_condition: 'new', payment_method: 'cash', price: 300_000, fuel_monthly: 0, insurance_annual: 6_000,
    revenue_monthly: 30_000, operating_costs_monthly: 22_000, signed_contracts: 'no',
    net_income_monthly: 40_000, liquid_savings: 600_000, pressure: 'none', alternatives_viewed: 3,
  }, 'AE');
  assert.ok(r.metrics.equipmentNet > 0 && r.metrics.equipmentNetStressed <= 0);
  assert.equal(r.status, STATUS.STOP_FOR_NOW, JSON.stringify(ids(r.yellowFlags)));
});

test('Selling while in debt is not "unaffordable"; handing over first is a red line', () => {
  const r = evaluateVehicles({ ...household, existing_debt_monthly: 30_000, subtype: 'sell', price: 500_000, market_price: 520_000,
    net_income_monthly: 40_000, liquid_savings: 10_000, handover_before_transfer: 'yes' }, 'EG');
  assert.deepEqual(ids(r.redLines), ['V10_handover_first']);
});

const cleanUsedChecks = { inspection: 'independent', vin_match: 'yes', damage: 'none', lien: 'clear', deposit_before_inspection: 'no' };

test('Reviewer finding — an import sold under an unverified POA is a red line', () => {
  const r = evaluateVehicles({ ...egyptImport, customs_status: 'cleared', ownership: 'poa_unverified' }, 'EG');
  assert.ok(ids(r.redLines).includes('V1_not_owner'));
});

test('Reviewer finding — used equipment gets the lien and payment checks', () => {
  const r = evaluateVehicles({ subtype: 'equipment', equipment_condition: 'used', payment_method: 'cash', price: 200_000,
    car_age_years: 6, fuel_monthly: 0, insurance_annual: 5_000, revenue_monthly: 40_000, operating_costs_monthly: 10_000,
    signed_contracts: 'yes', liquid_savings: 500_000, ...cleanUsedChecks, lien: 'lien', ownership: 'owner', payment_to: 'personal' }, 'AE');
  for (const id of ['V2_lien', 'V7_payment_channel']) assert.ok(ids(r.redLines).includes(id), id);
});

test('Reviewer finding — equipment losing money even as planned → STOP', () => {
  const r = evaluateVehicles({ subtype: 'equipment', equipment_condition: 'new', payment_method: 'cash', price: 50_000,
    fuel_monthly: 0, insurance_annual: 1_000, revenue_monthly: 1_000, operating_costs_monthly: 5_000, signed_contracts: 'yes',
    liquid_savings: 500_000 }, 'AE');
  assert.ok(ids(r.redLines).includes('V11_equipment_loss'));
});

test('Reviewer finding — a seller is not asked for an unused personal budget', () => {
  const r = evaluateVehicles({ subtype: 'sell', price: 100, market_price: 100, handover_before_transfer: 'no' }, 'EG');
  assert.equal(r.status, STATUS.GO);
});
