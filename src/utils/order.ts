import { BRAND } from '../data/brand';
import type { MenuCategoryId, MenuItem, PizzaSize, StuffedCrustOption } from '../data/menu';

export type OrderType = 'delivery' | 'retirada';
export type PaymentMethod = 'Pix' | 'Dinheiro' | 'Cartão de Crédito' | 'Cartão de Débito';

export interface CartItem {
  uid: string;
  menuItemId: string;
  category: MenuCategoryId;
  name: string;
  secondFlavorId?: string;
  secondFlavorName?: string;
  isHalfAndHalf?: boolean;
  size?: PizzaSize;
  crustId?: StuffedCrustOption['id'];
  crustName?: string;
  crustPrice?: number;
  unitPrice: number;
  quantity: number;
  notes?: string;
  emoji: string;
}

export interface CheckoutFormData {
  orderType: OrderType;
  customerName: string;
  street: string;
  number: string;
  neighborhood: string;
  reference: string;
  paymentMethod: PaymentMethod;
  needsChange: boolean;
  changeFor: string;
  generalNotes: string;
}

export interface ValidationErrors {
  customerName?: string;
  street?: string;
  number?: string;
  neighborhood?: string;
  changeFor?: string;
}

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

const CATEGORY_SEARCH_TERMS: Record<MenuCategoryId, string> = {
  'pizzas-tradicionais': 'pizza pizzas tradicional tradicionais salgada salgadas',
  'pizzas-especiais': 'pizza pizzas especial especiais destaque salgada salgadas',
  'pizzas-doces': 'pizza pizzas doce doces sobremesa',
  calzones: 'calzone calzones',
  bebidas: 'bebida bebidas refrigerante refri',
  'sucos-jarras': 'suco sucos jarra jarras bebida bebidas',
};

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-/]+/g, ' ')
    .replace(/\bmucarela\b|\bmussarella\b|\bmozarela\b|\bmozzarella\b/g, 'mussarela')
    .replace(/\bcatupiri\b/g, 'catupiry')
    .replace(/\bchedar\b/g, 'cheddar')
    .replace(/\bcreme\s*cheese\b/g, 'cream cheese')
    .replace(/\s+/g, ' ')
    .trim();
}

export function filterMenuItems(
  items: MenuItem[],
  query: string,
  categoryFilter: string
): MenuItem[] {
  const normalizedQuery = normalizeText(query);

  return items.filter((item) => {
    const matchesCategory = categoryFilter === 'todas' || item.category === categoryFilter;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const haystack = normalizeText(
      `${item.name} ${item.description ?? ''} ${CATEGORY_SEARCH_TERMS[item.category]}`
    );
    return haystack.includes(normalizedQuery);
  });
}

export function formatSearchResultCount(count: number): string {
  return count === 1 ? '1 resultado' : `${count} resultados`;
}

/**
 * Calculates unit price of a pizza (whole or half-and-half) + optional stuffed crust.
 * For half-and-half pizzas, charges the higher price of the two flavors.
 */
export function calculatePizzaUnitPrice(
  primaryPrice: number,
  secondFlavorPrice: number | null,
  crustPrice: number
): number {
  const basePrice =
    secondFlavorPrice !== null ? Math.max(primaryPrice, secondFlavorPrice) : primaryPrice;
  return Math.round((basePrice + crustPrice) * 100) / 100;
}

export function calculateCartSubtotal(items: CartItem[]): number {
  const total = items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  return Math.round(total * 100) / 100;
}

export function calculateCartCount(items: CartItem[]): number {
  return items.reduce((acc, item) => acc + item.quantity, 0);
}

export function formatItemCountLabel(count: number): string {
  return count === 1 ? '1 item' : `${count} itens`;
}

export function parseMoneyInput(raw: string): number | null {
  const cleaned = raw.trim().replace(/[^\d.,]/g, '');
  if (!cleaned) return null;
  // Support Brazilian decimal comma or dot
  const normalized = cleaned.includes(',')
    ? cleaned.replace(/\./g, '').replace(',', '.')
    : cleaned;
  const parsed = Number.parseFloat(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return Math.round(parsed * 100) / 100;
}

export function validateCheckoutForm(
  form: CheckoutFormData,
  subtotal: number
): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!form.customerName.trim()) {
    errors.customerName = 'Informe seu nome para identificarmos o pedido.';
  }

  if (form.orderType === 'delivery') {
    if (!form.street.trim()) {
      errors.street = 'Informe a rua para entrega.';
    }
    if (!form.number.trim()) {
      errors.number = 'Informe o número (ou S/N).';
    }
    if (!form.neighborhood.trim()) {
      errors.neighborhood = 'Informe o bairro.';
    }
  }

  if (form.paymentMethod === 'Dinheiro' && form.needsChange) {
    const parsedChange = parseMoneyInput(form.changeFor);
    if (parsedChange === null) {
      errors.changeFor = 'Informe para qual valor precisa de troco.';
    } else if (parsedChange < subtotal) {
      errors.changeFor = `O valor para troco deve ser maior ou igual ao subtotal (${formatBRL(subtotal)}).`;
    }
  }

  return errors;
}

export function buildWhatsAppOrderMessage(
  items: CartItem[],
  form: CheckoutFormData
): string {
  const subtotal = calculateCartSubtotal(items);
  const lines: string[] = [];

  lines.push('*NOVO PEDIDO — PIZZARIA SABOR DA FAMÍLIA*');
  lines.push('');
  lines.push('*ITENS DO PEDIDO:*');

  items.forEach((item, index) => {
    const itemTotal = formatBRL(item.unitPrice * item.quantity);
    const sizeLabel = item.size ? ` (${item.size})` : '';
    const prefix =
      item.category === 'calzones'
        ? 'Calzone '
        : item.category === 'pizzas-tradicionais' ||
            item.category === 'pizzas-especiais' ||
            item.category === 'pizzas-doces'
          ? 'Pizza '
          : '';

    const title = item.isHalfAndHalf && item.secondFlavorName
      ? `${prefix}Meio a Meio: 1/2 ${item.name} + 1/2 ${item.secondFlavorName}${sizeLabel}`
      : `${prefix}${item.name}${sizeLabel}`;

    lines.push(`${index + 1}. ${item.quantity}x ${title} — ${itemTotal}`);

    if (item.crustId && item.crustId !== 'sem-borda' && item.crustName) {
      lines.push(`   • ${item.crustName} (+ ${formatBRL(item.crustPrice ?? 6)})`);
    }
    if (item.notes && item.notes.trim()) {
      lines.push(`   • Obs.: ${item.notes.trim()}`);
    }
  });

  lines.push('');
  lines.push(`*Subtotal dos itens:* ${formatBRL(subtotal)}`);
  if (form.orderType === 'delivery') {
    lines.push('_Taxa de entrega a confirmar conforme o endereço._');
  }

  lines.push('');
  lines.push('*DADOS DO CLIENTE:*');
  lines.push(`• Nome: ${form.customerName.trim()}`);

  if (form.orderType === 'delivery') {
    lines.push('• Tipo: Delivery (Entrega)');
    lines.push(
      `• Endereço: ${form.street.trim()}, nº ${form.number.trim()} — ${form.neighborhood.trim()}`
    );
    if (form.reference.trim()) {
      lines.push(`• Referência / Complemento: ${form.reference.trim()}`);
    }
  } else {
    lines.push('• Tipo: Retirada no Local');
  }

  lines.push('');
  lines.push('*PAGAMENTO:*');
  lines.push(`• Forma: ${form.paymentMethod}`);
  if (form.paymentMethod === 'Dinheiro') {
    if (form.needsChange) {
      const parsed = parseMoneyInput(form.changeFor);
      const formattedChange = parsed !== null ? formatBRL(parsed) : form.changeFor.trim();
      lines.push(`• Troco para: ${formattedChange}`);
    } else {
      lines.push('• Troco: Não precisa de troco');
    }
  } else if (form.paymentMethod === 'Pix') {
    lines.push('• Chave Pix: Aguardando confirmação no WhatsApp');
  }

  if (form.generalNotes.trim()) {
    lines.push('');
    lines.push(`*Observações gerais:* ${form.generalNotes.trim()}`);
  }

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(message: string): string {
  return `${BRAND.whatsapp.url}?text=${encodeURIComponent(message)}`;
}
