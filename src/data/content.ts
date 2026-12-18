export const treatments = [
  {
    id: 'limpeza',
    title: 'Limpeza e prevenção',
    description: 'Mesmo sem dor, você pode marcar uma consulta para revisar a saúde dos dentes e da gengiva e saber quando fazer a limpeza.',
  },
  {
    id: 'aparelho',
    title: 'Aparelho dentário',
    description: 'Quer alinhar os dentes ou avaliar a mordida? Na consulta, a equipe explica as opções de aparelho e quais exames podem ser necessários.',
  },
  {
    id: 'implantes',
    title: 'Implantes e próteses',
    description: 'Se você perdeu um ou mais dentes, converse com a equipe sobre as alternativas para voltar a mastigar com mais conforto.',
  },
  {
    id: 'clareamento',
    title: 'Clareamento e facetas',
    description: 'Conte o que gostaria de mudar na cor ou no formato dos dentes. A avaliação ajuda a entender a diferença entre clareamento e facetas.',
  },
  {
    id: 'canal',
    title: 'Tratamento de canal',
    description: 'Dor ou sensibilidade podem ter causas diferentes. O dentista examina o dente e explica se há indicação de tratar o canal.',
  },
  {
    id: 'infantil',
    title: 'Atendimento infantil',
    description: 'Na consulta da criança, a família pode tirar dúvidas sobre a escovação, a troca dos dentes e os cuidados em casa.',
  },
] as const;

export const interests = [
  { id: 'geral', title: 'Avaliação geral' },
  ...treatments,
  { id: 'exames', title: 'Exames e documentação' },
] as const;

export const benefits = [
  {
    photo: 'consulta',
    alt: 'Dra. Nazaré Soares de jaleco branco na entrada do consultório',
    title: 'Conversa na consulta',
    description: 'Conte o que está incomodando e tire suas dúvidas. A equipe explica o que encontrou e conversa com você sobre as opções de tratamento.',
  },
  {
    photo: 'marituba',
    alt: 'Símbolo da clínica ao lado de uma fotografia da antiga Marituba',
    title: 'Aqui em Marituba',
    description: 'Na Rua Decouville, você encontra atendimento para crianças e adultos. Na hora de marcar, avise à recepção para quem é a consulta.',
  },
  {
    photo: 'espera',
    alt: 'Cadeiras verdes com iluminação linear na sala de espera',
    title: 'Exames na clínica',
    description: 'Se você precisa de radiografia ou de documentação para colocar aparelho, consulte a equipe sobre os horários para fazer os exames aqui.',
  },
] as const;

export const rooms = [
  { photo: 'recepcao', alt: 'Recepção com o símbolo da clínica e cadeiras verdes', width: 494, height: 585 },
  { photo: 'sala', alt: 'Sala de atendimento com mesa e painel de madeira', width: 485, height: 582 },
  { photo: 'apoio', alt: 'Espaço de apoio com mesa redonda e cadeiras', width: 800, height: 586 },
] as const;

export const information = [
  { id: 'agenda', title: 'Agendamento', description: 'Recomendamos marcar um horário antes de vir à clínica.' },
  { id: 'acessibilidade', title: 'Acessibilidade', description: 'A entrada, o banheiro e os assentos têm recursos de acessibilidade para pessoas em cadeira de rodas.' },
  { id: 'pagamento', title: 'Pagamento', description: 'Para informações sobre pagamento, fale com a recepção.' },
] as const;

export const questions = [
  {
    question: 'Como sei se meu horário está marcado?',
    answer: 'O formulário prepara uma mensagem. Envie pelo WhatsApp e aguarde a recepção confirmar o dia e o horário.',
  },
  {
    question: 'Posso entrar em contato só para fazer um exame?',
    answer: 'Sim. Escolha Exames e documentação no formulário. A recepção orienta você sobre o agendamento e o que levar.',
  },
  {
    question: 'E se eu não souber qual tratamento escolher?',
    answer: 'Selecione Avaliação geral. Na consulta, você pode explicar o que está sentindo e conversar com o dentista sobre os próximos passos.',
  },
  {
    question: 'Como posso consultar o valor de um tratamento?',
    answer: 'Fale com a recepção sobre o procedimento que procura. Quando o valor depender da avaliação, a equipe explica o que precisa ser examinado antes do orçamento.',
  },
] as const;
