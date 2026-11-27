export type ServicePillar = "aquisicao" | "marca" | "tecnologia";

export interface ServiceItem {
  id: string;
  number: string;
  pillar: ServicePillar;
  category: string;
  title: string;
  description: string;
  timeline: string;
  deliverables: string[];
  featured?: boolean;
}

export interface CaseStudyItem {
  id: string;
  clientType: string;
  title: string;
  focusLabel: string;
  focusContext: string;
  beforeState: string;
  outcome: string;
  imageSrc: string;
  imageAlt: string;
  featured?: boolean;
}

export interface EngagementModelItem {
  id: string;
  tag: string;
  title: string;
  summary: string;
  bestFor: string;
  deliverableHighlight: string;
}

export interface ProcessStep {
  stepNumber: string;
  title: string;
  detail: string;
  description: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface SocialProofMetric {
  id: string;
  prefix?: string;
  value: number;
  suffix?: string;
  label: string;
  context: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  authorName: string;
  role: string;
  company: string;
  location: string;
  segment: string;
  metricPrefix?: string;
  metricValue: number;
  metricSuffix?: string;
  resultDetail: string;
  featured?: boolean;
}

export const WHATSAPP_BASE_URL = "https://wa.me/message/BAL6NTNPPSWAA1";

export const SERVICES: ServiceItem[] = [
  {
    id: "trafego-pago",
    number: "01",
    pillar: "aquisicao",
    category: "Aquisição & Mídia",
    title: "Gestão de Tráfego Pago",
    description:
      "Estruturação e otimização de campanhas em Meta Ads e Google Ads com foco na atração de contatos qualificados, testes de criativos e leitura recorrente de desempenho.",
    timeline: "Escopo definido em diagnóstico",
    deliverables: [
      "Estruturação de campanhas e públicos por intenção",
      "Testes contínuos de criativos e anúncios",
      "Acompanhamento periódico de CAC, CPL e métricas",
    ],
    featured: true,
  },
  {
    id: "conteudo",
    number: "02",
    pillar: "marca",
    category: "Marca & Autoridade",
    title: "Marketing de Conteúdo",
    description:
      "Narrativas estratégicas e conteúdos pensados para educar o público, fortalecer o posicionamento da marca e apoiar o trabalho comercial.",
    timeline: "Planejamento editorial contínuo",
    deliverables: [
      "Linha editorial alinhada à oferta principal",
      "Roteiros para vídeos curtos e materiais de apoio",
      "Diretrizes de distribuição orgânica e consistência",
    ],
  },
  {
    id: "branding",
    number: "03",
    pillar: "marca",
    category: "Identidade Visual",
    title: "Branding & Identidade Visual",
    description:
      "Construção de marca, sistemas visuais, tipografia e peças sob medida para comunicar o valor da empresa com clareza e personalidade.",
    timeline: "Etapas definidas em briefing",
    deliverables: [
      "Sistema visual, paleta e guia de aplicação",
      "Direção de arte para campanhas digitais",
      "Padronização dos pontos de contato da marca",
    ],
  },
  {
    id: "paginas-web",
    number: "04",
    pillar: "tecnologia",
    category: "Produto Digital",
    title: "Páginas e Aplicações Web",
    description:
      "Landing pages, sites institucionais e aplicações web rápidas, responsivas e estruturadas para facilitar a apresentação da oferta e o contato.",
    timeline: "Prazo conforme complexidade",
    deliverables: [
      "Copywriting e arquitetura orientados à clareza",
      "Performance mobile-first e boas práticas de SEO",
      "Configuração de eventos e pixels de mensuração",
    ],
    featured: true,
  },
  {
    id: "consultoria-comercial",
    number: "05",
    pillar: "aquisicao",
    category: "Receita & Funil",
    title: "Consultoria Comercial",
    description:
      "Alinhamento entre oferta, jornada do cliente e rotina de atendimento para dar mais organização e clareza ao processo comercial.",
    timeline: "Formato consultivo sob medida",
    deliverables: [
      "Mapeamento de gargalos no atendimento atual",
      "Sugestões de roteiro para triagem no WhatsApp",
      "Organização de etapas e cadência de follow-up",
    ],
  },
  {
    id: "ecossistema-digital",
    number: "06",
    pillar: "tecnologia",
    category: "Integração",
    title: "Ecossistema Digital",
    description:
      "Conexão entre páginas, formulários, WhatsApp e presença local para organizar o caminho do visitante entre o clique e o atendimento.",
    timeline: "Implementação conforme canais",
    deliverables: [
      "Integração entre página, formulários e WhatsApp",
      "Ajuste e organização do Google Perfil da Empresa",
      "Fluxo estruturado para encaminhamento de contatos",
    ],
  },
];

export const CASE_STUDIES: CaseStudyItem[] = [
  {
    id: "case-performance-media",
    clientType: "Comércio & Serviços Locais · PME",
    title: "Tráfego pago conectado a página objetiva e triagem comercial",
    focusLabel: "Google & Meta Ads",
    focusContext: "Alinhamento entre segmentação, página e atendimento",
    beforeState:
      "Cenário comum: anúncios impulsionados direto para o perfil ou WhatsApp sem filtro, gerando volume de curiosos e desperdício de verba.",
    outcome:
      "Estruturamos campanhas por intenção de busca no Google e criativos direcionados no Meta Ads, com testes contínuos e encaminhamento para uma página clara antes do contato.",
    imageSrc: "/src/assets/images/case_performance_growth_1795805809612.jpg",
    imageAlt:
      "Monitor exibindo análise de desempenho digital com linhas em azul e violeta",
    featured: true,
  },
  {
    id: "case-clinica-estetica",
    clientType: "Saúde, Estética & Clínicas · PME",
    title: "Reestruturação visual, página mobile e roteiro no WhatsApp",
    focusLabel: "Marca + Captação",
    focusContext: "Clareza de valor percebido desde o primeiro clique",
    beforeState:
      "Cenário comum: comunicação visual genérica que fazia o cliente comparar apenas por preço, além de páginas lentas no celular.",
    outcome:
      "Atualizamos o sistema visual, publicamos uma página enxuta para mobile com explicação objetiva dos procedimentos e organizamos perguntas iniciais para o atendimento.",
    imageSrc: "/src/assets/images/case_branding_studio_1795805710384.jpg",
    imageAlt:
      "Sistema de identidade visual e papelaria editorial desenvolvido em estúdio sobre pedra escura",
  },
  {
    id: "case-servicos-tecnicos",
    clientType: "Serviços Técnicos & Manutenção · PME",
    title: "Site de serviços rápido, Google local e triagem de orçamento",
    focusLabel: "Web + Busca Local",
    focusContext: "Presença estruturada para quem precisa contratar rápido",
    beforeState:
      "Cenário comum: site antigo pesado no celular, lista confusa de especialidades e perda de pedidos de orçamento fora do horário comercial.",
    outcome:
      "Reorganizamos a página por tipo de serviço técnico, integramos formulário com pré-triagem para o WhatsApp e ajustamos o Google Perfil da Empresa para buscas regionais.",
    imageSrc: "/src/assets/images/case_digital_architecture_1795805710353.jpg",
    imageAlt:
      "Ambiente de arquitetura digital exibindo interfaces e wireframes estratégicos em monitor widescreen",
  },
];

export const ENGAGEMENT_MODELS: EngagementModelItem[] = [
  {
    id: "modelo-pontual",
    tag: "Escopo fechado",
    title: "Projeto Pontual",
    summary:
      "Ideal para quem precisa tirar do papel uma página rápida, reestruturar o site atual ou construir a identidade visual da empresa.",
    bestFor: "Páginas web, landing pages e branding",
    deliverableHighlight: "Entrega por etapas com valor fechado",
  },
  {
    id: "modelo-continuo",
    tag: "Recorrência mensal",
    title: "Acompanhamento Contínuo",
    summary:
      "Voltado para PMEs que buscam constância em anúncios no Google/Meta Ads, planejamento de conteúdo e leitura mensal de resultados.",
    bestFor: "Tráfego pago, conteúdo e otimização",
    deliverableHighlight: "Sem multas abusivas nem burocracia",
  },
  {
    id: "modelo-consultivo",
    tag: "Direcionamento prático",
    title: "Diagnóstico & Estruturação",
    summary:
      "Organização do funil comercial, roteiro de atendimento no WhatsApp, Google Perfil da Empresa e integração das ferramentas existentes.",
    bestFor: "Equipes enxutas e processos comerciais",
    deliverableHighlight: "Atendimento direto com estrategistas",
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    stepNumber: "01",
    title: "Diagnóstico",
    detail: "Etapa inicial",
    description:
      "Mapeamos oferta, público, verba disponível e os gargalos que hoje travam a entrada de novos clientes na sua empresa.",
  },
  {
    stepNumber: "02",
    title: "Estratégia",
    detail: "Planejamento",
    description:
      "Definimos prioridades realistas para o seu porte: mensagem central, canais de aquisição e estrutura digital.",
  },
  {
    stepNumber: "03",
    title: "Execução",
    detail: "Implementação",
    description:
      "Colocamos no ar campanhas, conteúdos, identidade visual ou páginas com mensuração configurada.",
  },
  {
    stepNumber: "04",
    title: "Otimização",
    detail: "Acompanhamento",
    description:
      "Leitura periódica de indicadores e ajustes práticos para aproveitar melhor cada real investido.",
  },
];

export const SOCIAL_PROOF_METRICS: SocialProofMetric[] = [
  {
    id: "metric-leads",
    prefix: "Aumento de ",
    value: 40,
    suffix: "% em leads",
    label: "Média relatada em campanhas locais",
    context: "Após alinhar anúncios, página rápida e chamada para o WhatsApp",
  },
  {
    id: "metric-triagem",
    prefix: "-",
    value: 35,
    suffix: "% de curiosos",
    label: "Mais eficiência na triagem inicial",
    context: "Com perguntas objetivas e oferta explicada antes do contato",
  },
  {
    id: "metric-buscas",
    prefix: "+",
    value: 45,
    suffix: "% em buscas locais",
    label: "Visibilidade regional no Google",
    context: "Unindo Google Perfil da Empresa e páginas orientadas à intenção",
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "dep-clinica-estetica",
    segment: "Saúde & Estética",
    metricPrefix: "Aumento de ",
    metricValue: 42,
    metricSuffix: "% em avaliações",
    resultDetail: "Agenda preenchida com público local qualificado",
    quote:
      "Antes impulsionávamos posts sem direção e recebíamos muita pergunta apenas de preço. Com a página nova e os anúncios segmentados para a região, os contatos chegam pelo WhatsApp já entendendo o atendimento.",
    authorName: "Camila Rezende",
    role: "Sócia-diretora",
    company: "Clínica Rezende Estética",
    location: "Tijuca, Rio de Janeiro",
    featured: true,
  },
  {
    id: "dep-servicos-tecnicos",
    segment: "Serviços Técnicos",
    metricPrefix: "-",
    metricValue: 35,
    metricSuffix: "% em curiosos",
    resultDetail: "Orçamentos organizados desde o primeiro contato",
    quote:
      "Nosso site antigo travava no celular. Hoje o cliente escolhe o tipo de serviço na página e já envia as informações certas para o orçamento.",
    authorName: "Rafael Monteiro",
    role: "Proprietário",
    company: "RM Climatização & Serviços",
    location: "Jacarepaguá, Rio de Janeiro",
  },
  {
    id: "dep-comercio-local",
    segment: "Comércio Local",
    metricPrefix: "+",
    metricValue: 28,
    metricSuffix: " contatos locais/mês",
    resultDetail: "Clientes do bairro encontrando a loja todos os dias",
    quote:
      "Reorganizaram nossa identidade e a ficha no Google Perfil da Empresa. Passamos a receber pedidos diários de empresas vizinhas que antes não nos achavam.",
    authorName: "Patrícia Alencar",
    role: "Fundadora",
    company: "Alencar Papelaria Corporativa",
    location: "Niterói, RJ",
  },
  {
    id: "dep-consultoria-b2b",
    segment: "Serviços Empresariais",
    metricPrefix: "Aumento de ",
    metricValue: 38,
    metricSuffix: "% em propostas",
    resultDetail: "Do anúncio no Google à reunião sem gargalos",
    quote:
      "Nossa equipe é enxuta e precisávamos de direção prática, sem jargões difíceis. Alinharam a mensagem do site, as buscas no Google e o roteiro de atendimento — hoje cada conversa avança com muito mais clareza.",
    authorName: "Henrique Tavares",
    role: "Sócio-fundador",
    company: "Tavares Contabilidade & Gestão",
    location: "Centro, Rio de Janeiro",
    featured: true,
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-prazo",
    question: "Em quanto tempo começo a ver retorno nas campanhas?",
    answer:
      "Os primeiros dados e contatos costumam surgir nas primeiras semanas após a ativação, enquanto a maturação de público, criativos e atendimento evolui ao longo dos ciclos mensais conforme o setor e o investimento.",
  },
  {
    id: "faq-contrato",
    question: "Como funciona a contratação: projeto fechado ou mensalidade?",
    answer:
      "Trabalhamos nos dois formatos conforme a necessidade da empresa: entregas pontuais (como criação de site, landing page ou identidade visual) têm escopo e valor fechados; já gestão de tráfego e conteúdo operam em acompanhamento mensal.",
  },
  {
    id: "faq-site",
    question: "Preciso já ter site ou identidade visual pronta para começar?",
    answer:
      "Não. Muitas pequenas e médias empresas começam conosco sem site ou identidade atualizada; estruturamos a página e o visual necessários conforme a prioridade do seu momento.",
  },
  {
    id: "faq-verba",
    question: "Existe um valor mínimo de investimento em anúncios?",
    answer:
      "Não trabalhamos com pacotes engessados: adaptamos a recomendação de verba de mídia à realidade de cada pequena ou média empresa, considerando região, ticket médio e capacidade de atendimento.",
  },
  {
    id: "faq-regiao",
    question: "A Criaverso atende apenas no Rio de Janeiro?",
    answer:
      "Atendemos presencialmente e remotamente no Rio de Janeiro e trabalhamos com pequenas e médias empresas de serviços, comércio local, saúde, educação e negócios em todo o Brasil, com contato direto via WhatsApp.",
  },
];
