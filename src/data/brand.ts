export const BRAND = {
  name: 'Pizzaria Sabor da Família',
  shortName: 'SaborFamília',
  slogan: 'O sabor que reúne quem você ama!',
  specialty: 'Pizzas artesanais, calzones, sucos, refrigerantes e muito mais (Delivery e Presencial)',
  logoPath: '/logo.png',
  address: {
    street: 'Rua da Linha Velha da Muribeca, 1007',
    neighborhood: 'Guararapes',
    city: 'Jaboatão dos Guararapes',
    state: 'PE',
    zip: '54325-720',
    full: 'Rua da Linha Velha da Muribeca, 1007 — Guararapes, Jaboatão dos Guararapes - PE, CEP: 54325-720',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Rua+da+Linha+Velha+da+Muribeca+1007+Guararapes+Jaboatao+dos+Guararapes+PE+54325-720',
  },
  hours: {
    display: 'Todos os dias (segunda a segunda), das 18h às 00h',
    short: 'Todos os dias, 18h às 00h',
    openHour: 18,
    closeHour: 24, // 00:00
    timezone: 'America/Sao_Paulo',
  },
  whatsapp: {
    number: '558179164474',
    display: '(81) 97916-4474',
    url: 'https://wa.me/558179164474',
  },
  ifood: {
    url: 'https://www.ifood.com.br/delivery/jaboatao-dos-guararapes-pe/pizzaria-sabor-da-familia-guararapes/33a76159-3309-475a-a7be-9ba9ad6b2e2c?UTM_Medium=share',
  },
  instagram: {
    handle: '@pizzaria_sabordafamilia',
    url: 'https://instagram.com/pizzaria_sabordafamilia',
  },
  paymentMethods: ['Pix', 'Dinheiro', 'Cartão de Crédito', 'Cartão de Débito'] as const,
  verse: {
    text: 'Consagre ao Senhor tudo o que você faz, e os seus planos serão bem-sucedidos.',
    reference: 'Provérbios 16:3',
  },
} as const;

export const FAQ_ITEMS = [
  {
    question: 'Qual é o horário de funcionamento da Pizzaria Sabor da Família?',
    answer:
      'Funcionamos todos os dias da semana (de segunda a segunda), das 18h às 00h, tanto para delivery quanto para atendimento e retirada no local.',
  },
  {
    question: 'Como funciona a pizza Meio a Meio e qual valor é cobrado?',
    answer:
      'Você pode escolher até 2 sabores compatíveis com o tamanho da pizza: sabores Tradicionais e Especiais combinam entre si no Tamanho G (Grande), e os sabores Doces combinam entre si no Tamanho M (Média). Quando os dois sabores tiverem preços diferentes, vale automaticamente o maior valor.',
  },
  {
    question: 'Quais bordas recheadas vocês oferecem?',
    answer:
      'Você pode adicionar borda recheada em qualquer pizza por mais R$ 6,00, escolhendo entre Cream Cheese, Catupiry ou Cheddar.',
  },
  {
    question: 'Quais formas de pagamento são aceitas?',
    answer:
      'Aceitamos Pix, Dinheiro (com opção de informar troco no fechamento do pedido), Cartão de Crédito e Cartão de Débito.',
  },
  {
    question: 'Qual a diferença entre pedir pelo site (WhatsApp) ou pelo iFood?',
    answer:
      'Pelo nosso cardápio digital aqui no site, você monta toda a sacola com praticidade e envia o pedido pronto direto para o nosso delivery próprio no WhatsApp (81) 97916-4474, onde confirmamos a taxa de entrega conforme o seu endereço. Se preferir usar sua conta do iFood, basta clicar no botão oficial do iFood.',
  },
  {
    question: 'Posso pedir pelo site e retirar diretamente na pizzaria?',
    answer:
      'Sim! Na etapa de finalização dentro da sacola, basta selecionar "Retirada no Local" e informar seu nome. Estamos na Rua da Linha Velha da Muribeca, 1007 — Guararapes, Jaboatão dos Guararapes - PE.',
  },
] as const;
