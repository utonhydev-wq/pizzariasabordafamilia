import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAssistantReply, normalizeQuery } from './assistantEngine';

test('normalizes accents, uppercase, and common Portuguese spelling variants', () => {
  assert.equal(normalizeQuery('Tem Pizza de Muçarela?'), 'tem pizza de mussarela');
  assert.equal(normalizeQuery('Borda de catupiri ou chedar'), 'borda de catupiry ou cheddar');
  assert.equal(normalizeQuery('Creme Cheese'), 'cream cheese');
});

test('uses live America/Sao_Paulo hours when asked if open or closed', () => {
  const openReply = generateAssistantReply(
    'Vocês estão abertos agora?',
    new Date('2026-06-15T22:00:00.000Z') // 19:00 Sao Paulo
  );
  assert.ok(openReply.text.includes('ABERTOS'));
  assert.ok(openReply.text.includes('Rua da Linha Velha da Muribeca, 1007'));

  const closedReply = generateAssistantReply(
    'Qual o horário de funcionamento?',
    new Date('2026-06-15T18:00:00.000Z') // 15:00 Sao Paulo
  );
  assert.ok(closedReply.text.includes('FECHADOS'));
  assert.ok(closedReply.text.includes('18h às 00h'));
});

test('answers specific flavor and ingredient questions with exact menu prices', () => {
  const mussarelaReply = generateAssistantReply('Quanto custa muçarela?');
  assert.ok(mussarelaReply.text.includes('34,99'));
  assert.ok(mussarelaReply.text.includes('Mussarela'));

  const carneSolReply = generateAssistantReply('Tem pizza de carne de sol?');
  assert.ok(carneSolReply.text.includes('Nordestina'));
  assert.ok(carneSolReply.text.includes('44,99'));
});

test('explains half-and-half rule and stuffed crust price accurately', () => {
  const reply = generateAssistantReply('Como funciona meio a meio e borda?');
  assert.ok(reply.text.includes('maior valor'));
  assert.ok(reply.text.includes('R$ 6,00'));
  assert.ok(reply.text.includes('Cream Cheese'));
});

test('answers payment methods and iFood with clickable actions', () => {
  const reply = generateAssistantReply('Aceita pix e tem iFood?');
  assert.ok(reply.text.includes('Pix'));
  assert.ok(reply.text.includes('Cartão de Crédito'));
  assert.ok(reply.actions.some((a) => a.type === 'ifood'));
  assert.ok(reply.actions.some((a) => a.type === 'whatsapp'));
});

test('answers calzone, beverage, and juice inquiries with real prices', () => {
  const calzoneReply = generateAssistantReply('Quais calzones vocês têm?');
  assert.ok(calzoneReply.text.includes('16,99'));
  assert.ok(calzoneReply.text.includes('21,99'));

  const juiceReply = generateAssistantReply('Tem jarra de suco?');
  assert.ok(juiceReply.text.includes('20,00'));
  assert.ok(juiceReply.text.includes('18,00'));
});
