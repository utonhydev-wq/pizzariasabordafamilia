import test from 'node:test';
import assert from 'node:assert/strict';
import { MENU_ITEMS, getCompatibleSecondFlavors } from '../data/menu';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  calculateCartCount,
  calculateCartSubtotal,
  calculatePizzaUnitPrice,
  filterMenuItems,
  formatItemCountLabel,
  formatSearchResultCount,
  parseMoneyInput,
  validateCheckoutForm,
  type CartItem,
  type CheckoutFormData,
} from './order';

test('half-and-half pizza charges the higher flavor price plus optional stuffed crust', () => {
  // Mussarela (34.99) + Sabor da Família (44.99) + Catupiry crust (6.00) = 50.99
  assert.equal(calculatePizzaUnitPrice(34.99, 44.99, 6.0), 50.99);
  // Whole pizza without crust
  assert.equal(calculatePizzaUnitPrice(37.99, null, 0), 37.99);
});

test('compatible second flavors enforce size rules (G with G, M with M)', () => {
  const mussarela = MENU_ITEMS.find((i) => i.id === 'pizza-trad-mussarela')!;
  const gCompatible = getCompatibleSecondFlavors(mussarela);
  assert.ok(gCompatible.length > 0);
  assert.ok(gCompatible.every((item) => item.size === 'G' && item.id !== mussarela.id));

  const cartola = MENU_ITEMS.find((i) => i.id === 'pizza-doce-cartola')!;
  const mCompatible = getCompatibleSecondFlavors(cartola);
  assert.equal(mCompatible.length, 2);
  assert.ok(mCompatible.every((item) => item.size === 'M' && item.id !== cartola.id));
});

test('menu search normalizes accents, spelling variants, hyphens, and matches ingredients and categories', () => {
  const results = filterMenuItems(MENU_ITEMS, 'carne de sol', 'todas');
  const names = results.map((r) => r.name);
  assert.ok(names.includes('Nordestina'));
  assert.ok(names.includes('Nordestino'));

  const sweetResults = filterMenuItems(MENU_ITEMS, 'Doce', 'todas');
  assert.equal(sweetResults.length, 3);
  assert.ok(sweetResults.some((r) => r.name === 'Cartola'));

  const calzoneResults = filterMenuItems(MENU_ITEMS, 'Calzone', 'todas');
  assert.equal(calzoneResults.length, 12);

  const cocaResults = filterMenuItems(MENU_ITEMS, 'coca cola', 'todas');
  assert.ok(cocaResults.length >= 5);

  assert.equal(formatSearchResultCount(1), '1 resultado');
  assert.equal(formatSearchResultCount(4), '4 resultados');
});

test('cart subtotal, count, and pluralization calculate accurately', () => {
  const items: CartItem[] = [
    {
      uid: '1',
      menuItemId: 'pizza-esp-sabor-da-familia',
      category: 'pizzas-especiais',
      name: 'Sabor da Família',
      secondFlavorId: 'pizza-trad-mussarela',
      secondFlavorName: 'Mussarela',
      isHalfAndHalf: true,
      size: 'G',
      crustId: 'catupiry',
      crustName: 'Borda de Catupiry',
      crustPrice: 6.0,
      unitPrice: 50.99,
      quantity: 1,
      notes: 'Sem cebola',
      emoji: '🍕',
    },
    {
      uid: '2',
      menuItemId: 'bebida-coca-2l',
      category: 'bebidas',
      name: 'Coca-Cola 2 L',
      unitPrice: 15.0,
      quantity: 2,
      emoji: '🥤',
    },
  ];

  assert.equal(calculateCartCount(items), 3);
  assert.equal(calculateCartSubtotal(items), 80.99);
  assert.equal(formatItemCountLabel(1), '1 item');
  assert.equal(formatItemCountLabel(3), '3 itens');
});

test('checkout validation catches missing required delivery fields and invalid change', () => {
  const invalidForm: CheckoutFormData = {
    orderType: 'delivery',
    customerName: '',
    street: '',
    number: '',
    neighborhood: '',
    reference: '',
    paymentMethod: 'Dinheiro',
    needsChange: true,
    changeFor: '30',
    generalNotes: '',
  };

  const errors = validateCheckoutForm(invalidForm, 50.99);
  assert.ok(errors.customerName);
  assert.ok(errors.street);
  assert.ok(errors.number);
  assert.ok(errors.neighborhood);
  assert.ok(errors.changeFor);

  assert.equal(parseMoneyInput('100,50'), 100.5);
  assert.equal(parseMoneyInput(''), null);
});

test('WhatsApp order message and URL include full formatted details', () => {
  const items: CartItem[] = [
    {
      uid: '1',
      menuItemId: 'pizza-esp-nordestina',
      category: 'pizzas-especiais',
      name: 'Nordestina',
      secondFlavorId: 'pizza-esp-sertaneja',
      secondFlavorName: 'Sertaneja',
      isHalfAndHalf: true,
      size: 'G',
      crustId: 'cream-cheese',
      crustName: 'Borda de Cream Cheese',
      crustPrice: 6.0,
      unitPrice: 50.99,
      quantity: 1,
      notes: 'Bem assada',
      emoji: '🥩',
    },
  ];

  const form: CheckoutFormData = {
    orderType: 'delivery',
    customerName: 'Maria Silva',
    street: 'Rua da Linha Velha da Muribeca',
    number: '1007',
    neighborhood: 'Guararapes',
    reference: 'Próximo à praça',
    paymentMethod: 'Dinheiro',
    needsChange: true,
    changeFor: '100',
    generalNotes: 'Tocar a campainha',
  };

  const msg = buildWhatsAppOrderMessage(items, form);
  assert.ok(msg.includes('*NOVO PEDIDO — PIZZARIA SABOR DA FAMÍLIA*'));
  assert.ok(msg.includes('1/2 Nordestina + 1/2 Sertaneja (G)'));
  assert.ok(msg.includes('Borda de Cream Cheese'));
  assert.ok(msg.includes('Maria Silva'));
  assert.ok(msg.includes('Guararapes'));
  assert.ok(msg.includes('Troco para:'));
  assert.ok(msg.includes('Tocar a campainha'));

  const url = buildWhatsAppOrderUrl(msg);
  assert.ok(url.startsWith('https://wa.me/558179164474?text='));
});
