import { BRAND } from '../data/brand';
import { MENU_ITEMS, STUFFED_CRUST_OPTIONS, type MenuItem } from '../data/menu';
import { formatBRL } from './order';
import { getStoreStatus, type StoreStatus } from './storeHours';

export interface AssistantAction {
  type: 'whatsapp' | 'ifood' | 'menu';
  label: string;
  href?: string;
}

export interface AssistantReply {
  text: string;
  actions: AssistantAction[];
}

export const QUICK_REPLY_CHIPS = [
  { id: 'sabores', label: 'Sabores e preços', query: 'Quais são os sabores e preços?' },
  { id: 'meio', label: 'Meio a meio', query: 'Como funciona a pizza meio a meio e borda recheada?' },
  { id: 'horario', label: 'Horário e local', query: 'Vocês estão abertos agora? Qual o horário e endereço?' },
  { id: 'pagamento', label: 'Pagamento e iFood', query: 'Quais formas de pagamento aceitam e qual o link do iFood?' },
] as const;

const SPELLING_SYNONYMS: [RegExp, string][] = [
  [/\bmucarela\b|\bmussarella\b|\bmozarela\b|\bmozzarella\b/g, 'mussarela'],
  [/\bcreme\s*che+se\b|\bcream\s*che+se\b|\bcrem\s*cheese\b/g, 'cream cheese'],
  [/\bcatupiri\b/g, 'catupiry'],
  [/\bchedar\b/g, 'cheddar'],
  [/\bcazone\b|\bcalzoni\b/g, 'calzone'],
  [/\brefri\b|\brefrigerantes\b/g, 'refrigerante'],
  [/\bguaran[a]\b/g, 'guarana'],
  [/\bzap\b|\bwpp\b|\bwhats\b/g, 'whatsapp'],
  [/\binsta\b/g, 'instagram'],
  [/\bend\b/g, 'endereco'],
];

export function normalizeQuery(input: string): string {
  let normalized = input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s/+.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  for (const [pattern, replacement] of SPELLING_SYNONYMS) {
    normalized = normalized.replace(pattern, replacement);
  }

  return normalized;
}

function makeWhatsAppAction(message: string, label = 'Falar no WhatsApp'): AssistantAction {
  return {
    type: 'whatsapp',
    label,
    href: `${BRAND.whatsapp.url}?text=${encodeURIComponent(message)}`,
  };
}

function makeIFoodAction(): AssistantAction {
  return {
    type: 'ifood',
    label: 'Abrir iFood',
    href: BRAND.ifood.url,
  };
}

function makeMenuAction(): AssistantAction {
  return {
    type: 'menu',
    label: 'Ir para o Cardápio',
  };
}

function findMatchingMenuItems(normalizedQuery: string): MenuItem[] {
  const stopWords = new Set([
    'a', 'o', 'e', 'de', 'da', 'do', 'das', 'dos', 'com', 'sem', 'em', 'na', 'no',
    'tem', 'voce', 'voces', 'qual', 'quais', 'quanto', 'custa', 'valor', 'preco',
    'precos', 'pizza', 'pizzas', 'quero', 'pedir', 'gostaria', 'uma', 'um', 'sabor',
    'sabores', 'ver', 'me', 'fala', 'sobre', 'por', 'favor', 'oi', 'ola', 'boa', 'noite',
    'tarde', 'dia', 'cardapio', 'menu', 'tamanho',
  ]);

  const tokens = normalizedQuery
    .split(' ')
    .filter((t) => t.length >= 2 && !stopWords.has(t));

  if (tokens.length === 0) return [];

  // Score each menu item based on matches in name & description
  const scored: { item: MenuItem; score: number }[] = [];

  for (const item of MENU_ITEMS) {
    const normName = normalizeQuery(item.name);
    const normDesc = normalizeQuery(item.description ?? '');
    const normCat = normalizeQuery(item.category);

    let score = 0;

    // Direct full phrase match in item name
    if (normalizedQuery.includes(normName) && normName.length >= 4) {
      score += 10;
    }

    // Specific phrase ingredients (e.g. "carne de sol", "batata palha", "cream cheese", "romeu e julieta")
    if (normDesc && normalizedQuery.includes('carne de sol') && normDesc.includes('carne de sol')) {
      score += 8;
    }
    if (normName.includes('romeu') && normalizedQuery.includes('romeu')) {
      score += 8;
    }

    let tokenHits = 0;
    for (const token of tokens) {
      if (normName.includes(token)) {
        score += 3;
        tokenHits++;
      } else if (normDesc.includes(token)) {
        score += 1.5;
        tokenHits++;
      } else if (normCat.includes(token)) {
        score += 0.5;
      }
    }

    // Prefer items matching multiple user tokens
    if (tokens.length >= 2 && tokenHits >= 2) {
      score += 3;
    }

    if (score >= 3) {
      scored.push({ item, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((s) => s.item);
}

export function generateWelcomeMessage(status: StoreStatus = getStoreStatus()): AssistantReply {
  const statusLine = status.isOpen
    ? 'Estamos abertos agora até 00h!'
    : 'No momento estamos fechados (abrimos todos os dias às 18h).';

  return {
    text: `Olá! Sou o atendente da ${BRAND.name}. ${statusLine} Posso ajudar com sabores, preços, meio a meio, horários ou pagamento.`,
    actions: [],
  };
}

export function generateAssistantReply(
  rawInput: string,
  now: Date = new Date()
): AssistantReply {
  const q = normalizeQuery(rawInput);
  const status = getStoreStatus(now);

  if (!q) {
    return generateWelcomeMessage(status);
  }

  // 1. Greetings only
  if (/^(oi|ola|opa|eae|e ai|bom dia|boa tarde|boa noite|tudo bem|hello|hi)$/.test(q)) {
    const statusLine = status.isOpen
      ? 'Estamos abertos agora até 00h!'
      : 'Funcionamos todos os dias das 18h às 00h (fechados no momento).';
    return {
      text: `Olá! Bem-vindo à ${BRAND.name}. ${statusLine} Como posso ajudar no seu pedido hoje?`,
      actions: [makeMenuAction(), makeWhatsAppAction('Olá! Gostaria de fazer um pedido na Pizzaria Sabor da Família.')],
    };
  }

  // 2. Half-and-half & stuffed crust (check before generic "funciona" hours queries)
  const asksHalf = /\b(meio a meio|meia|metade|2 sabores|dois sabores)\b/.test(q);
  const asksCrust = /\b(borda|bordas|recheada|recheio na borda)\b/.test(q);

  if (asksHalf || asksCrust) {
    const crusts = STUFFED_CRUST_OPTIONS.filter((c) => c.price > 0)
      .map((c) => c.name.replace('Borda de ', ''))
      .join(', ');

    return {
      text: [
        '• Meio a Meio: escolha até 2 sabores compatíveis — Tradicionais e Especiais combinam no Tamanho G, e Doces combinam no Tamanho M.',
        '• Quando os dois sabores têm preços diferentes, vale automaticamente o maior valor.',
        `• Borda Recheada opcional (+ R$ 6,00): ${crusts}.`,
      ].join('\n'),
      actions: [
        makeMenuAction(),
        makeWhatsAppAction('Olá! Quero montar uma pizza Meio a Meio.'),
      ],
    };
  }

  // 3. Hours, open/closed status, and address/location
  const asksHours = /\b(aberto|aberta|abertos|abertas|fechado|fechada|fechados|fechadas|horario|horarios|horas|funcionamento|abre|abrem|fecha|fecham|hoje|domingo|segunda)\b/.test(q) ||
    /\b(que horas|quando)\s+funciona\b/.test(q);
  const asksLocation = /\b(endereco|onde fica|local|localizacao|bairro|guararapes|jaboatao|rua|cep|retirada|retirar|presencial)\b/.test(q);

  if (asksHours || asksLocation) {
    const liveStatus = status.isOpen
      ? 'Agora estamos ABERTOS (fechamos às 00:00).'
      : 'No momento estamos FECHADOS (abrimos hoje às 18:00).';

    const deliveryNote = /\b(taxa|frete|entrega|delivery)\b/.test(q)
      ? '\nA taxa de entrega é confirmada pelo WhatsApp conforme o seu endereço.'
      : '';

    return {
      text: `${liveStatus}\n• Horário: Todos os dias (segunda a segunda), das 18h às 00h.\n• Endereço: ${BRAND.address.full}\n• Atendemos delivery próprio e retirada/presencial.${deliveryNote}`,
      actions: [
        makeWhatsAppAction('Olá! Gostaria de confirmar o atendimento / entrega para o meu endereço.'),
        makeMenuAction(),
      ],
    };
  }

  // 4. Payment, Pix, Troco, iFood (also enriches with matched item if asked together)
  const asksPayment = /\b(pix|dinheiro|troco|cartao|credito|debito|pagamento|paga|pagar)\b/.test(q);
  const asksIFood = /\b(ifood|aplicativo|app)\b/.test(q);

  if (asksPayment || asksIFood) {
    const combinedItems = findMatchingMenuItems(q);
    const lines: string[] = [];

    if (combinedItems.length > 0) {
      const topItems = combinedItems
        .slice(0, 3)
        .map((item) => {
          const prefix = item.category === 'calzones' ? 'Calzone ' : item.size ? 'Pizza ' : '';
          const sizeInfo = item.size ? ` (${item.size})` : '';
          return `• ${prefix}${item.name}${sizeInfo}: ${formatBRL(item.price)}`;
        })
        .join('\n');
      lines.push(`Temos sim no cardápio:\n${topItems}`);
    }

    lines.push(
      `Formas de pagamento aceitas: ${BRAND.paymentMethods.join(', ')}.`,
      '• No Dinheiro, você pode informar se precisa de troco direto na sacola.',
      '• No Pix, confirmamos a chave oficial pelo WhatsApp ao receber seu pedido.',
      '• Você também pode pedir pelo nosso link oficial do iFood ou montar aqui no site e enviar pronto pro WhatsApp!'
    );

    return {
      text: lines.join('\n'),
      actions: [
        makeIFoodAction(),
        makeWhatsAppAction('Olá! Quero tirar uma dúvida sobre pagamento / fazer meu pedido.'),
        makeMenuAction(),
      ],
    };
  }

  // 5. Delivery fee / delivery inquiry
  if (/\b(taxa|frete|entrega|delivery)\b/.test(q)) {
    return {
      text: `Fazemos delivery próprio pelo WhatsApp ${BRAND.whatsapp.display} e também pelo iFood.\nA taxa de entrega do delivery próprio é confirmada no WhatsApp conforme o seu endereço (e você também pode retirar no local sem taxa).`,
      actions: [
        makeWhatsAppAction('Olá! Qual seria a taxa de entrega para o meu endereço?'),
        makeIFoodAction(),
      ],
    };
  }

  // 6. Instagram / Contact
  if (/\b(instagram|rede social|contato|telefone|numero|whatsapp)\b/.test(q)) {
    return {
      text: `Fale com a gente pelos canais oficiais:\n• WhatsApp Delivery: ${BRAND.whatsapp.display}\n• Instagram: ${BRAND.instagram.handle}\n• Endereço: ${BRAND.address.street} — Guararapes.`,
      actions: [
        makeWhatsAppAction('Olá, Pizzaria Sabor da Família! Vim pelo site.'),
        makeIFoodAction(),
      ],
    };
  }

  // 7. Category inquiries: Calzones
  if (/\b(calzone|calzones)\b/.test(q)) {
    const specificMatches = findMatchingMenuItems(q).filter((i) => i.category === 'calzones');
    if (specificMatches.length > 0 && q.split(' ').length > 1) {
      const list = specificMatches
        .map((i) => `• Calzone ${i.name} — ${formatBRL(i.price)}${i.description ? ` (${i.description})` : ''}`)
        .join('\n');
      return {
        text: `Encontrei estas opções de Calzone:\n${list}`,
        actions: [
          makeMenuAction(),
          makeWhatsAppAction(`Olá! Gostaria de pedir Calzone (${specificMatches[0].name}).`),
        ],
      };
    }

    return {
      text: [
        'Nossos Calzones artesanais:',
        '• Tradicionais e Romeu e Julieta — R$ 16,99 (Mussarela, Calabresa, Frango, Frango c/ Bacon, Cheddar ou Catupiry, Portuguesa, 3 Queijos, Calabresa c/ Creme Cheese e Romeu e Julieta)',
        '• Especiais — R$ 21,99 (Sertanejo de charque e Nordestino de carne de sol)',
      ].join('\n'),
      actions: [
        makeMenuAction(),
        makeWhatsAppAction('Olá! Gostaria de pedir um Calzone.'),
      ],
    };
  }

  // 8. Category inquiries: Sweet Pizzas
  if (/\b(doce|doces|sobremesa|chocolate)\b/.test(q) && !/\b(cartola|brigadeiro|romeu)\b/.test(q)) {
    const sweetItems = MENU_ITEMS.filter((i) => i.category === 'pizzas-doces');
    const list = sweetItems
      .map((i) => `• ${i.name} (Tam. M) — ${formatBRL(i.price)} (${i.description})`)
      .join('\n');
    return {
      text: `Nossas Pizzas Doces são Tamanho M (Média):\n${list}`,
      actions: [
        makeMenuAction(),
        makeWhatsAppAction('Olá! Gostaria de pedir uma Pizza Doce.'),
      ],
    };
  }

  // 9. Category inquiries: Special Pizzas
  if (/\b(especial|especiais|destaque|mais pedida)\b/.test(q)) {
    const specials = MENU_ITEMS.filter((i) => i.category === 'pizzas-especiais');
    const list = specials
      .map((i) => `• ${i.name} (Tam. G) — ${formatBRL(i.price)} (${i.description})`)
      .join('\n');
    return {
      text: `Nossas Pizzas Especiais da Casa (Tamanho G):\n${list}`,
      actions: [
        makeMenuAction(),
        makeWhatsAppAction('Olá! Gostaria de pedir uma Pizza Especial da Casa.'),
      ],
    };
  }

  // 10. Category inquiries: Drinks & Juices
  if (/\b(suco|sucos|jarra|jarras)\b/.test(q)) {
    const juices = MENU_ITEMS.filter((i) => i.category === 'sucos-jarras');
    const list = juices.map((i) => `• ${i.name} — ${formatBRL(i.price)}`).join('\n');
    return {
      text: `Sucos e Jarras preparados na hora:\n${list}\nVocê pode informar o sabor desejado nas observações da sacola!`,
      actions: [makeMenuAction(), makeWhatsAppAction('Olá! Quais sabores de suco vocês têm hoje?')],
    };
  }

  if (/\b(bebida|bebidas|refrigerante|coca|guarana|sukita|agua|limoneto|h2o|santa joana)\b/.test(q)) {
    const matchedDrinks = findMatchingMenuItems(q).filter(
      (i) => i.category === 'bebidas' || i.category === 'sucos-jarras'
    );
    if (matchedDrinks.length > 0 && !/\b(bebida|bebidas|refrigerante)\b/.test(q)) {
      const list = matchedDrinks.map((i) => `• ${i.name} — ${formatBRL(i.price)}`).join('\n');
      return {
        text: `Temos estas opções de bebida:\n${list}`,
        actions: [makeMenuAction()],
      };
    }

    return {
      text: [
        'Bebidas disponíveis:',
        '• Coca-Cola: 2L (R$ 15,00), 1L (R$ 11,00), Ls 1L (R$ 8,00), 500ml (R$ 7,00), mini 250ml (R$ 4,00)',
        '• Guaraná Antarctica: 2L (R$ 11,00) e 1L (R$ 8,00) · Sukita 2L (R$ 10,00)',
        '• Refri/Santa Joana 2L (R$ 8,00) ou mini (R$ 3,00) · Lata (R$ 6,00) · H2O/Limoneto (R$ 7,00) · Água mineral (R$ 2,00)',
        '• Sucos (R$ 7,00 a R$ 8,00) e Jarras (R$ 18,00 a R$ 20,00)',
      ].join('\n'),
      actions: [makeMenuAction()],
    };
  }

  // 11. Specific menu item / ingredient lookup (e.g., Mussarela, Nordestina, Carne de sol, Brigadeiro, Portuguesa...)
  const itemMatches = findMatchingMenuItems(q);
  if (itemMatches.length > 0) {
    const list = itemMatches
      .map((item) => {
        const prefix = item.category === 'calzones' ? 'Calzone ' : item.size ? 'Pizza ' : '';
        const sizeInfo = item.size ? ` (${item.size})` : '';
        const desc = item.description ? ` — ${item.description}` : '';
        return `• ${prefix}${item.name}${sizeInfo}: ${formatBRL(item.price)}${desc}`;
      })
      .join('\n');

    return {
      text: `Encontrei no nosso cardápio:\n${list}\nQuer montar na sacola ou tirar alguma dúvida?`,
      actions: [
        makeMenuAction(),
        makeWhatsAppAction(`Olá! Quero pedir: ${itemMatches[0].name}.`),
      ],
    };
  }

  // 12. General flavors & prices overview
  if (/\b(sabor|sabores|preco|precos|cardapio|menu|tradicional|tradicionais|valor|quanto|pizza|pizzas)\b/.test(q)) {
    return {
      text: [
        'Resumo do nosso Cardápio:',
        '• Pizzas Tradicionais (Tam. G): R$ 34,99 (Mussarela, Calabresa, Frango) e R$ 37,99 (demais sabores)',
        '• Pizzas Especiais (Tam. G): R$ 44,99 (Sabor da Família, Nordestina e Sertaneja)',
        '• Pizzas Doces (Tam. M): R$ 37,99 (Cartola, Brigadeiro, Romeu e Julieta)',
        '• Borda recheada opcional (+ R$ 6,00) · Calzones a partir de R$ 16,99 · Bebidas e Sucos.',
      ].join('\n'),
      actions: [
        makeMenuAction(),
        makeWhatsAppAction('Olá! Vi o cardápio no site e gostaria de fazer um pedido.'),
      ],
    };
  }

  // 13. Helpful fallback anchored in real brand data
  return {
    text: `Posso te ajudar com sabores e preços do cardápio, pizza Meio a Meio, bordas recheadas (+ R$ 6,00), horários (${BRAND.hours.short}), endereço em Guararapes ou formas de pagamento. Se preferir, fale direto no nosso WhatsApp!`,
    actions: [
      makeMenuAction(),
      makeWhatsAppAction(`Olá! Tenho uma dúvida: ${rawInput.trim()}`),
      makeIFoodAction(),
    ],
  };
}
