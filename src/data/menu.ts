export type MenuCategoryId =
  | 'pizzas-tradicionais'
  | 'pizzas-especiais'
  | 'pizzas-doces'
  | 'calzones'
  | 'bebidas'
  | 'sucos-jarras';

export type FilterCategoryId = 'todas' | MenuCategoryId;

export type PizzaSize = 'G' | 'M';

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  category: MenuCategoryId;
  size?: PizzaSize;
  emoji: string;
  featured?: boolean;
  notePlaceholder?: string;
}

export interface StuffedCrustOption {
  id: 'sem-borda' | 'cream-cheese' | 'catupiry' | 'cheddar';
  name: string;
  price: number;
}

export const STUFFED_CRUST_OPTIONS: StuffedCrustOption[] = [
  { id: 'sem-borda', name: 'Sem borda recheada', price: 0 },
  { id: 'cream-cheese', name: 'Borda de Cream Cheese', price: 6.0 },
  { id: 'catupiry', name: 'Borda de Catupiry', price: 6.0 },
  { id: 'cheddar', name: 'Borda de Cheddar', price: 6.0 },
];

export const CATEGORY_FILTERS: { id: FilterCategoryId; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'pizzas-tradicionais', label: 'Tradicionais' },
  { id: 'pizzas-especiais', label: 'Especiais' },
  { id: 'pizzas-doces', label: 'Doces' },
  { id: 'calzones', label: 'Calzones' },
  { id: 'bebidas', label: 'Bebidas' },
  { id: 'sucos-jarras', label: 'Sucos' },
];

export const CATEGORY_SECTIONS: {
  id: MenuCategoryId;
  anchorId: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  isPizza: boolean;
}[] = [
  {
    id: 'pizzas-tradicionais',
    anchorId: 'cat-tradicionais',
    shortLabel: 'Tradicionais',
    title: 'Pizzas Tradicionais',
    subtitle: 'Tam. G • Inteira ou Meio a Meio',
    isPizza: true,
  },
  {
    id: 'pizzas-especiais',
    anchorId: 'cat-especiais',
    shortLabel: 'Especiais',
    title: 'Pizzas Especiais',
    subtitle: 'Tam. G • Receitas exclusivas da casa',
    isPizza: true,
  },
  {
    id: 'pizzas-doces',
    anchorId: 'cat-doces',
    shortLabel: 'Doces',
    title: 'Pizzas Doces',
    subtitle: 'Tam. M • Sobremesas artesanais no forno',
    isPizza: true,
  },
  {
    id: 'calzones',
    anchorId: 'cat-calzones',
    shortLabel: 'Calzones',
    title: 'Calzones',
    subtitle: 'Massa artesanal dobrada e bem recheada',
    isPizza: false,
  },
  {
    id: 'bebidas',
    anchorId: 'cat-bebidas',
    shortLabel: 'Bebidas',
    title: 'Bebidas',
    subtitle: 'Refrigerantes gelados e água mineral',
    isPizza: false,
  },
  {
    id: 'sucos-jarras',
    anchorId: 'cat-sucos',
    shortLabel: 'Sucos',
    title: 'Sucos & Jarras',
    subtitle: 'Preparados na hora, com ou sem leite',
    isPizza: false,
  },
];

export const MENU_ITEMS: MenuItem[] = [
  // Pizzas Tradicionais — Tamanho G (Grande)
  {
    id: 'pizza-trad-mussarela',
    name: 'Mussarela',
    description: 'Molho, mussarela e azeitona',
    price: 34.99,
    category: 'pizzas-tradicionais',
    size: 'G',
    emoji: '🍕',
  },
  {
    id: 'pizza-trad-calabresa',
    name: 'Calabresa',
    description: 'Molho, mussarela e calabresa',
    price: 34.99,
    category: 'pizzas-tradicionais',
    size: 'G',
    emoji: '🍕',
  },
  {
    id: 'pizza-trad-frango',
    name: 'Frango',
    description: 'Molho, mussarela, frango desfiado e orégano',
    price: 34.99,
    category: 'pizzas-tradicionais',
    size: 'G',
    emoji: '🍗',
  },
  {
    id: 'pizza-trad-presunto',
    name: 'Presunto',
    description: 'Molho, mussarela, presunto e azeitona',
    price: 37.99,
    category: 'pizzas-tradicionais',
    size: 'G',
    emoji: '🍕',
  },
  {
    id: 'pizza-trad-calabacon',
    name: 'Calabacon',
    description: 'Molho, mussarela, calabresa, bacon e cebola',
    price: 37.99,
    category: 'pizzas-tradicionais',
    size: 'G',
    emoji: '🥓',
  },
  {
    id: 'pizza-trad-frango-bacon',
    name: 'Frango com Bacon',
    description: 'Molho, mussarela, frango desfiado e bacon',
    price: 37.99,
    category: 'pizzas-tradicionais',
    size: 'G',
    emoji: '🥓',
  },
  {
    id: 'pizza-trad-frango-cheddar',
    name: 'Frango com Cheddar',
    description: 'Molho, mussarela, frango desfiado, cheddar e orégano',
    price: 37.99,
    category: 'pizzas-tradicionais',
    size: 'G',
    emoji: '🧀',
  },
  {
    id: 'pizza-trad-frango-cream-cheese',
    name: 'Frango com Creme Cheese',
    description: 'Molho, mussarela, frango desfiado e cream cheese',
    price: 37.99,
    category: 'pizzas-tradicionais',
    size: 'G',
    emoji: '🧀',
  },
  {
    id: 'pizza-trad-frango-catupiry',
    name: 'Frango com Catupiry',
    description: 'Molho, mussarela, frango desfiado e catupiry',
    price: 37.99,
    category: 'pizzas-tradicionais',
    size: 'G',
    emoji: '🍗',
  },
  {
    id: 'pizza-trad-portuguesa',
    name: 'Portuguesa',
    description: 'Molho, mussarela, presunto, ovo, cebola, tomate e azeitona',
    price: 37.99,
    category: 'pizzas-tradicionais',
    size: 'G',
    emoji: '🫒',
  },
  {
    id: 'pizza-trad-3-queijos',
    name: '3 Queijos',
    description: 'Molho, mussarela, cheddar e catupiry',
    price: 37.99,
    category: 'pizzas-tradicionais',
    size: 'G',
    emoji: '🧀',
  },
  {
    id: 'pizza-trad-batata-palha',
    name: 'Batata Palha',
    description: 'Molho, mussarela, batata palha, catupiry e orégano',
    price: 37.99,
    category: 'pizzas-tradicionais',
    size: 'G',
    emoji: '🥔',
  },
  {
    id: 'pizza-trad-calabresa-cream-cheese',
    name: 'Calabresa com Creme Cheese',
    description: 'Molho, mussarela, calabresa e cream cheese',
    price: 37.99,
    category: 'pizzas-tradicionais',
    size: 'G',
    emoji: '🍕',
  },

  // Pizzas Especiais — Tamanho G (Grande)
  {
    id: 'pizza-esp-sabor-da-familia',
    name: 'Sabor da Família',
    description: 'Molho, mussarela, presunto, calabresa, bacon, cebola, tomate, ovo, catupiry e orégano',
    price: 44.99,
    category: 'pizzas-especiais',
    size: 'G',
    emoji: '🍕',
    featured: true,
  },
  {
    id: 'pizza-esp-nordestina',
    name: 'Nordestina',
    description: 'Molho, mussarela, carne de sol, cebola, tomate e orégano',
    price: 44.99,
    category: 'pizzas-especiais',
    size: 'G',
    emoji: '🥩',
    featured: true,
  },
  {
    id: 'pizza-esp-sertaneja',
    name: 'Sertaneja',
    description: 'Molho, mussarela, charque, cebola, tomate e orégano',
    price: 44.99,
    category: 'pizzas-especiais',
    size: 'G',
    emoji: '🌶️',
    featured: true,
  },

  // Pizzas Doces — Tamanho M (Média)
  {
    id: 'pizza-doce-cartola',
    name: 'Cartola',
    description: 'Mussarela, banana, açúcar, canela e leite condensado',
    price: 37.99,
    category: 'pizzas-doces',
    size: 'M',
    emoji: '🍌',
  },
  {
    id: 'pizza-doce-brigadeiro',
    name: 'Brigadeiro',
    description: 'Mussarela, chocolate e granulado',
    price: 37.99,
    category: 'pizzas-doces',
    size: 'M',
    emoji: '🍫',
  },
  {
    id: 'pizza-doce-romeu-julieta',
    name: 'Romeu e Julieta',
    description: 'Mussarela, queijo coalho e goiabada',
    price: 37.99,
    category: 'pizzas-doces',
    size: 'M',
    emoji: '🍓',
  },

  // Calzones
  {
    id: 'calzone-mussarela',
    name: 'Mussarela',
    description: 'Mussarela e orégano',
    price: 16.99,
    category: 'calzones',
    emoji: '🥟',
  },
  {
    id: 'calzone-calabresa',
    name: 'Calabresa',
    description: 'Calabresa, cebola e mussarela',
    price: 16.99,
    category: 'calzones',
    emoji: '🥟',
  },
  {
    id: 'calzone-frango',
    name: 'Frango',
    description: 'Frango desfiado e mussarela',
    price: 16.99,
    category: 'calzones',
    emoji: '🥟',
  },
  {
    id: 'calzone-frango-bacon',
    name: 'Frango com Bacon',
    description: 'Frango desfiado, bacon e mussarela',
    price: 16.99,
    category: 'calzones',
    emoji: '🥓',
  },
  {
    id: 'calzone-frango-cheddar',
    name: 'Frango com Cheddar',
    description: 'Frango desfiado, cheddar e mussarela',
    price: 16.99,
    category: 'calzones',
    emoji: '🧀',
  },
  {
    id: 'calzone-frango-catupiry',
    name: 'Frango com Catupiry',
    description: 'Frango desfiado e catupiry',
    price: 16.99,
    category: 'calzones',
    emoji: '🥟',
  },
  {
    id: 'calzone-portuguesa',
    name: 'Portuguesa',
    description: 'Presunto, ovo, cebola, tomate e mussarela',
    price: 16.99,
    category: 'calzones',
    emoji: '🥟',
  },
  {
    id: 'calzone-3-queijos',
    name: '3 Queijos',
    description: 'Mussarela, cheddar e catupiry',
    price: 16.99,
    category: 'calzones',
    emoji: '🧀',
  },
  {
    id: 'calzone-calabresa-cream-cheese',
    name: 'Calabresa com Creme Cheese',
    description: 'Calabresa, cream cheese e cebola',
    price: 16.99,
    category: 'calzones',
    emoji: '🥟',
  },
  {
    id: 'calzone-romeu-julieta',
    name: 'Romeu e Julieta',
    description: 'Mussarela, queijo coalho e goiabada',
    price: 16.99,
    category: 'calzones',
    emoji: '🍓',
  },
  {
    id: 'calzone-sertanejo',
    name: 'Sertanejo',
    description: 'Charque, cebola, tomate e mussarela',
    price: 21.99,
    category: 'calzones',
    emoji: '🌶️',
  },
  {
    id: 'calzone-nordestino',
    name: 'Nordestino',
    description: 'Carne de sol, cebola, tomate, mussarela e orégano',
    price: 21.99,
    category: 'calzones',
    emoji: '🥩',
  },

  // Bebidas
  {
    id: 'bebida-coca-2l',
    name: 'Coca-Cola 2 L',
    price: 15.0,
    category: 'bebidas',
    emoji: '🥤',
  },
  {
    id: 'bebida-coca-1l',
    name: 'Coca-Cola 1 L',
    price: 11.0,
    category: 'bebidas',
    emoji: '🥤',
  },
  {
    id: 'bebida-coca-500ml',
    name: 'Coca-Cola 500 ml',
    price: 7.0,
    category: 'bebidas',
    emoji: '🥤',
  },
  {
    id: 'bebida-coca-ls-1l',
    name: 'Coca-Cola Ls 1 L',
    price: 8.0,
    category: 'bebidas',
    emoji: '🍾',
  },
  {
    id: 'bebida-coca-mini-250ml',
    name: 'Coca-Cola mini 250 ml',
    price: 4.0,
    category: 'bebidas',
    emoji: '🥤',
  },
  {
    id: 'bebida-guarana-2l',
    name: 'Guaraná Antarctica 2 L',
    price: 11.0,
    category: 'bebidas',
    emoji: '🥤',
  },
  {
    id: 'bebida-guarana-1l',
    name: 'Guaraná Antarctica 1 L',
    price: 8.0,
    category: 'bebidas',
    emoji: '🥤',
  },
  {
    id: 'bebida-sukita-2l',
    name: 'Sukita 2 L',
    price: 10.0,
    category: 'bebidas',
    emoji: '🍊',
  },
  {
    id: 'bebida-refri-lata',
    name: 'Refrigerante lata',
    price: 6.0,
    category: 'bebidas',
    emoji: '🥫',
    notePlaceholder: 'Ex.: Coca-Cola, Guaraná, Fanta...',
  },
  {
    id: 'bebida-refri-santa-joana-2l',
    name: 'Refri ou Santa Joana 2 L',
    price: 8.0,
    category: 'bebidas',
    emoji: '🥤',
    notePlaceholder: 'Ex.: Sabor desejado',
  },
  {
    id: 'bebida-refri-santa-joana-250ml',
    name: 'Refri ou Santa Joana mini 250 ml',
    price: 3.0,
    category: 'bebidas',
    emoji: '🥤',
    notePlaceholder: 'Ex.: Sabor desejado',
  },
  {
    id: 'bebida-h2o-limoneto',
    name: 'H2O ou Limoneto',
    price: 7.0,
    category: 'bebidas',
    emoji: '🍋',
    notePlaceholder: 'Ex.: H2O Limão ou Limoneto',
  },
  {
    id: 'bebida-agua-mineral',
    name: 'Água mineral',
    price: 2.0,
    category: 'bebidas',
    emoji: '💧',
  },

  // Sucos e Jarras
  {
    id: 'suco-com-leite',
    name: 'Suco com leite',
    price: 8.0,
    category: 'sucos-jarras',
    emoji: '🥛',
    notePlaceholder: 'Informe o sabor do suco (ex.: maracujá, goiaba...)',
  },
  {
    id: 'suco-sem-leite',
    name: 'Suco sem leite',
    price: 7.0,
    category: 'sucos-jarras',
    emoji: '🍹',
    notePlaceholder: 'Informe o sabor do suco (ex.: acerola, cajá...)',
  },
  {
    id: 'jarra-suco-com-leite',
    name: 'Jarra de suco com leite',
    price: 20.0,
    category: 'sucos-jarras',
    emoji: '🫗',
    notePlaceholder: 'Informe o sabor do suco da jarra',
  },
  {
    id: 'jarra-suco-sem-leite',
    name: 'Jarra de suco sem leite',
    price: 18.0,
    category: 'sucos-jarras',
    emoji: '🫗',
    notePlaceholder: 'Informe o sabor do suco da jarra',
  },
];

export function isPizzaCategory(category: MenuCategoryId): boolean {
  return (
    category === 'pizzas-tradicionais' ||
    category === 'pizzas-especiais' ||
    category === 'pizzas-doces'
  );
}

export function getCompatibleSecondFlavors(primaryPizza: MenuItem): MenuItem[] {
  if (!primaryPizza.size) return [];
  if (primaryPizza.size === 'M') {
    return MENU_ITEMS.filter(
      (item) => item.category === 'pizzas-doces' && item.id !== primaryPizza.id
    );
  }
  return MENU_ITEMS.filter(
    (item) =>
      (item.category === 'pizzas-tradicionais' || item.category === 'pizzas-especiais') &&
      item.id !== primaryPizza.id
  );
}

export function getFeaturedPizzas(): MenuItem[] {
  return MENU_ITEMS.filter((item) => item.featured);
}
