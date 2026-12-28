import test from 'node:test';
import assert from 'node:assert/strict';
import { getStoreStatus } from './storeHours';

test('store is closed at 17:59 America/Sao_Paulo (UTC-3 = 20:59Z)', () => {
  const status = getStoreStatus(new Date('2026-06-15T20:59:00.000Z'));
  assert.equal(status.isOpen, false);
  assert.equal(status.compactLabel, 'Fechado');
  assert.equal(status.fullLabel, 'Fechado agora • Abre hoje às 18:00');
});

test('store is open at 18:00 America/Sao_Paulo (UTC-3 = 21:00Z)', () => {
  const status = getStoreStatus(new Date('2026-06-15T21:00:00.000Z'));
  assert.equal(status.isOpen, true);
  assert.equal(status.compactLabel, 'Aberto');
  assert.equal(status.fullLabel, 'Aberto agora • Fecha às 00:00');
});

test('store is open at 23:59 America/Sao_Paulo (UTC-3 = 02:59Z next day)', () => {
  const status = getStoreStatus(new Date('2026-06-16T02:59:00.000Z'));
  assert.equal(status.isOpen, true);
  assert.equal(status.compactLabel, 'Aberto');
});

test('store is closed at 00:00 America/Sao_Paulo (UTC-3 = 03:00Z)', () => {
  const status = getStoreStatus(new Date('2026-06-16T03:00:00.000Z'));
  assert.equal(status.isOpen, false);
  assert.equal(status.compactLabel, 'Fechado');
  assert.equal(status.fullLabel, 'Fechado agora • Abre hoje às 18:00');
});
