/* =========================================================
   CONTEÚDO DO SITE — Revista Rio Carnaval e Turismo
   ---------------------------------------------------------
   Tudo o que aparece no site sai deste arquivo. Para publicar
   uma edição, notícia ou evento, basta adicionar um item na
   lista correspondente. Textos com { pt, en } são bilíngues.
   (Na fase 2 este arquivo é substituído pelo painel/CMS.)
   ========================================================= */

const CONFIG = {
  // Troque pelos dados reais do cliente
  whatsapp: "5511971721501",            // DDI + DDD + número, só dígitos
  phone: "(11) 97172-1501",
  email: "comercial@revistariocarnaval.com.br",
  address: "Avenida Alfredo Balthazar da Silveira, 580, sala 281 B, Barra World Shopping, Recreio dos Bandeirantes, Rio de Janeiro/RJ, CEP 22790-710",
  instagram: "revistariocarnaval",
  formEndpoint: "",                     // URL que recebe newsletter/contato (ex.: Formspree). Vazio = salva só no aparelho
  carnavalStart: "2027-02-06T00:00:00-03:00" // sábado de Carnaval 2027
};

/* ---------- REVISTAS (abas da hemeroteca) ---------- */
const MAGAZINES = [
  { id: "rio", name: "Rio Carnaval & Turismo", short: { pt: "Revista Rio", en: "Rio magazine" } },
  { id: "go", name: "GO Business Carnival", short: { pt: "GO Business", en: "GO Business" } },
  { id: "sampa", name: "Sampa Carnaval e Turismo", short: { pt: "Sampa Carnaval e Turismo", en: "Sampa Carnival & Tourism" } }
];

/* ---------- EDIÇÕES ----------
   Cada edição tem uma pasta em /edicoes com as páginas p001.jpg, p002.jpg...
   e a capa capa.jpg (geradas a partir do PDF).
   date: "AAAA-MM" define a ordem dentro da aba (da mais antiga para a mais nova).
   size: largura e altura das páginas em pixels; pt: tamanho da página em pontos (para o PDF).
   premium: true -> download só para assinantes.
   soon: true -> edição anunciada, ainda sem páginas. */
const EDITIONS = [
  {
    id: "rio-2027",
    mag: "rio",
    soon: true,
    year: 2027,
    date: "2027-01",
    title: { pt: "Edição especial Carnaval 2027", en: "Carnival 2027 special issue" },
    subtitle: { pt: "25 anos de revista", en: "25 years of the magazine" },
    coverName: "Fabi Frota",
    release: { pt: "Lançamento em janeiro de 2027", en: "Out in January 2027" },
    note: { pt: "Edição especial Carnaval na Sapucaí, com distribuição no Rio de Janeiro e em São Paulo.", en: "Special Carnival at the Sambadrome issue, distributed in Rio de Janeiro and São Paulo." }
  },
  {
    id: "go-business-2023",
    mag: "go",
    year: 2023,
    date: "2023-02",
    pages: 84, size: [919, 1300], pt: [595, 842],
    premium: false,
    title: { pt: "GO Business Carnival 2023", en: "GO Business Carnival 2023" },
    subtitle: { pt: "Edição 03, Master", en: "Issue 03, Master" },
    coverName: "Fernanda Lacerda"
  },
  {
    id: "go-business-2024",
    mag: "go",
    year: 2024,
    date: "2024-02",
    pages: 84, size: [1000, 1342], pt: [581.1, 779.5],
    type: "pdf",
    pdf: "https://ngobkkk449wkpuzd.public.blob.vercel-storage.com/edicoes/go-business-2024.pdf",
    cover: "edicoes/go-business-2024/capa.webp",
    premium: false,
    title: { pt: "GO Business Carnival 2024", en: "GO Business Carnival 2024" },
    subtitle: { pt: "Somos o que somos", en: "We are who we are" },
    coverName: "Madu Fraga"
  },
  {
    id: "go-business-2025",
    mag: "go",
    year: 2025,
    date: "2025-02",
    pages: 68, size: [970, 1300], pt: [581.1, 779.5],
    premium: false,
    title: { pt: "GO Business Carnival 2025", en: "GO Business Carnival 2025" },
    subtitle: { pt: "Edição de Carnaval", en: "Carnival issue" },
    coverName: "Simone Sampaio"
  },
  {
    id: "go-business-2026",
    mag: "go",
    year: 2026,
    date: "2026-02",
    pages: 64, size: [970, 1301], pt: [581.1, 779.5],
    premium: false,
    title: { pt: "GO Business Carnival 2026", en: "GO Business Carnival 2026" },
    subtitle: { pt: "Edição de Carnaval", en: "Carnival issue" },
    coverName: "Wanessa Felix"
  },
  {
    id: "sampa-2025",
    mag: "sampa",
    year: 2025,
    date: "2025-02",
    pages: 68, size: [970, 1300], pt: [581.1, 779.5],
    premium: false,
    title: { pt: "Sampa Carnaval e Turismo 2025", en: "Sampa Carnival & Tourism 2025" },
    subtitle: { pt: "A rainha das rainhas", en: "The queen of queens" },
    coverName: "Simone Sampaio"
  },
  {
    id: "sampa-2026",
    mag: "sampa",
    year: 2026,
    date: "2026-02",
    pages: 64, size: [970, 1301], pt: [581.1, 779.5],
    premium: false,
    title: { pt: "Sampa Carnaval e Turismo 2026", en: "Sampa Carnival & Tourism 2026" },
    subtitle: { pt: "Edição de Carnaval", en: "Carnival issue" },
    coverName: "Fabi Frota"
  },
  {
    id: "midia-kit-2027",
    mag: "kit",           // não aparece na estante; abre pelo Anuncie
    year: 2027,
    date: "2026-11",
    pages: 12, size: [1601, 900], pt: [831.4, 467.7],
    premium: false,
    title: { pt: "Mídia kit Carnaval 2027", en: "Carnival 2027 media kit" },
    subtitle: { pt: "Edição especial Carnaval na Sapucaí", en: "Carnival at the Sambadrome special issue" }
  }
];

/* ---------- NOTÍCIAS / BLOG ---------- */
const ARTICLES = [
  {
    slug: "primeira-vez-na-sapucai",
    art: "sambodromo",               // ilustração usada enquanto não houver foto
    photo: "a-arquibancada",
    category: "desfiles",
    date: "2026-11-20",
    author: "Redação",
    readMin: 6,
    featured: true,
    color: "#E3141B",
    title: { pt: "Primeira vez na Sapucaí: setor, ingresso e horário", en: "First time at the Sambadrome: sectors, tickets and timing" },
    summary: {
      pt: "Arquibancada, frisa ou camarote? O que levar, a que horas chegar e como voltar para casa depois da última escola.",
      en: "Grandstand, box or VIP suite? What to bring, when to arrive and how to get home after the last samba school."
    },
    body: {
      pt: [
        "O Sambódromo da Marquês de Sapucaí é dividido em setores numerados. As arquibancadas são a opção mais acessível e a mais animada; as frisas ficam na altura da pista, com cadeiras; os camarotes oferecem serviço de bar e comida.",
        "Os desfiles começam à noite e costumam atravessar a madrugada. Chegue com antecedência, leve documento com foto, o ingresso no celular e uma capa de chuva leve. Objetos de vidro e guarda-chuvas grandes costumam ser barrados na entrada.",
        "Para ir e voltar, o metrô é o caminho mais simples: as estações Praça Onze e Central ficam a uma caminhada curta dos setores. Confira o horário especial de funcionamento nas noites de desfile."
      ],
      en: [
        "The Marquês de Sapucaí Sambadrome is split into numbered sectors. Grandstands are the most affordable and the liveliest; boxes sit at track level with chairs; VIP suites include food and drinks.",
        "Parades start at night and usually run until dawn. Arrive early, bring a photo ID, your ticket on your phone and a light rain poncho. Glass and large umbrellas are usually not allowed in.",
        "The metro is the easiest way in and out: Praça Onze and Central stations are a short walk from the sectors. Check the extended opening hours on parade nights."
      ]
    }
  },
  {
    slug: "enredo-samba-enredo",
    art: "bandeira",               // ilustração usada enquanto não houver foto
    photo: "a-comissao",
    category: "desfiles",
    date: "2026-11-14",
    author: "Redação",
    readMin: 5,
    color: "#E9B526",
    title: { pt: "Enredo, samba-enredo e comissão de frente, sem complicação", en: "Theme, samba anthem and front commission, explained" },
    summary: {
      pt: "Os termos que os jurados usam para dar nota e que fazem você entender o desfile de outro jeito.",
      en: "The words the judges use to score a parade, and how they change the way you watch it."
    },
    body: {
      pt: [
        "Enredo é a história que a escola conta na Avenida. O samba-enredo é a música composta para contar essa história, cantada por toda a escola durante o desfile.",
        "A comissão de frente abre o desfile e apresenta a escola ao público e aos jurados. Logo depois vêm o casal de mestre-sala e porta-bandeira, responsável por conduzir o pavilhão.",
        "Bateria, harmonia, evolução, alegorias e adereços, fantasias e conjunto completam os quesitos avaliados. Saber o que cada um significa ajuda a acompanhar a apuração na Quarta-feira de Cinzas."
      ],
      en: [
        "The 'enredo' is the story a samba school tells on the Avenue. The 'samba-enredo' is the song written to tell that story, sung by the whole school during the parade.",
        "The front commission opens the parade and introduces the school to the crowd and the judges. Right after comes the flag-bearer couple, who carry the school's banner.",
        "Drums, harmony, flow, floats, costumes and overall impression complete the judged categories. Knowing them makes the Ash Wednesday results much easier to follow."
      ]
    }
  },
  {
    slug: "blocos-sem-perrengue",
    art: "bloco",               // ilustração usada enquanto não houver foto
    photo: "a-rua",
    category: "blocos",
    date: "2026-11-08",
    author: "Redação",
    readMin: 4,
    color: "#2F7FC1",
    title: { pt: "Bloco de rua sem perrengue", en: "Street parties without the stress" },
    summary: {
      pt: "Água, protetor, celular guardado e um ponto de encontro combinado. O básico que salva o dia de folia.",
      en: "Water, sunscreen, phone tucked away and a meeting point. The basics that save your party day."
    },
    body: {
      pt: [
        "Os blocos mais tradicionais saem cedo e lotam rápido. Escolha poucos por dia e chegue antes do horário de concentração.",
        "Leve pouco: documento, um cartão, dinheiro trocado e o celular em bolsa junto ao corpo. Combine com o grupo um ponto de encontro fixo para quando o sinal cair.",
        "Beba água entre uma cerveja e outra, reforce o protetor solar e prefira metrô ou caminhada: muitas ruas ficam fechadas durante os cortejos."
      ],
      en: [
        "The most traditional parties start early and fill up fast. Pick a few per day and arrive before the gathering time.",
        "Travel light: ID, one card, small cash and your phone in a bag close to your body. Agree on a fixed meeting point for when the signal drops.",
        "Drink water between beers, reapply sunscreen and choose the metro or walking: many streets are closed during the parades."
      ]
    }
  },
  {
    slug: "ensaios-tecnicos",
    art: "bateria",               // ilustração usada enquanto não houver foto
    photo: "a-bateria",
    category: "bastidores",
    date: "2026-11-02",
    author: "Redação",
    readMin: 3,
    color: "#0D285C",
    title: { pt: "Ensaios técnicos: a prévia do desfile na Avenida", en: "Technical rehearsals: a preview on the Avenue" },
    summary: {
      pt: "Semanas antes do Carnaval, as escolas testam samba, bateria e evolução na própria Sapucaí.",
      en: "Weeks before Carnival, the schools test their song, drums and flow on the Sambadrome itself."
    },
    body: {
      pt: [
        "Os ensaios técnicos acontecem no Sambódromo nas semanas que antecedem o Carnaval. É quando a escola mede o tempo de desfile e ajusta o canto com a bateria.",
        "Costumam ter entrada gratuita ou a preço popular, o que faz deles a melhor porta de entrada para quem nunca viu um desfile ao vivo. Acompanhe a nossa agenda para as datas confirmadas."
      ],
      en: [
        "Technical rehearsals take place at the Sambadrome in the weeks before Carnival. Schools time their parade and tune the singing with the drums.",
        "They are usually free or low-cost, which makes them the best way in for anyone who has never seen a parade live. Check our calendar for confirmed dates."
      ]
    }
  },
  {
    slug: "pos-carnaval-roteiros",
    art: "rio",               // ilustração usada enquanto não houver foto
    photo: "a-avenida",
    category: "turismo",
    date: "2026-10-28",
    author: "Redação",
    readMin: 5,
    color: "#E9B526",
    title: { pt: "Depois da Quarta-feira de Cinzas: o Rio para descansar", en: "After Ash Wednesday: Rio at a slower pace" },
    summary: {
      pt: "Mirantes, trilhas leves, museus e praias mais calmas para quem fica na cidade depois da folia.",
      en: "Viewpoints, easy trails, museums and quieter beaches for those staying on after the party."
    },
    body: {
      pt: [
        "Com a cidade mais vazia, é a hora de subir ao Cristo Redentor e ao Pão de Açúcar com menos fila. Vá cedo para pegar a luz da manhã.",
        "Santa Teresa e a Escadaria Selarón rendem uma tarde a pé. No Centro, o Museu do Amanhã e a Orla Conde fecham o dia com o pôr do sol na Baía de Guanabara.",
        "No sábado seguinte ao Carnaval acontece o Desfile das Campeãs, com as escolas mais bem colocadas voltando à Avenida."
      ],
      en: [
        "With the city emptier, it is the time to visit Christ the Redeemer and Sugarloaf Mountain with shorter queues. Go early for the morning light.",
        "Santa Teresa and the Selarón Steps make a great afternoon on foot. Downtown, the Museum of Tomorrow and the Orla Conde waterfront end the day with a sunset over Guanabara Bay.",
        "On the Saturday after Carnival, the Champions' Parade brings the top-ranked schools back to the Avenue."
      ]
    }
  },
  {
    slug: "coluna-barracao",
    art: "barracao",               // ilustração usada enquanto não houver foto
    photo: "a-alegoria",
    category: "colunas",
    date: "2026-10-20",
    author: "Coluna da Redação",
    readMin: 3,
    color: "#E3141B",
    title: { pt: "O desfile começa meses antes, no barracão", en: "The parade starts months earlier, in the workshop" },
    summary: {
      pt: "Ferreiros, costureiras, escultores e aderecistas: o trabalho que ninguém vê na Avenida.",
      en: "Welders, seamstresses, sculptors and prop makers: the work no one sees on the Avenue."
    },
    body: {
      pt: [
        "Quando a escola cruza a Avenida, o público vê o resultado de um ano inteiro de trabalho. Os carros alegóricos nascem de estruturas de ferro, ganham esculturas e só no fim recebem cor e brilho.",
        "Esta coluna vai visitar os barracões ao longo da temporada para contar essas histórias. Tem uma sugestão de pauta? Fale com a redação."
      ],
      en: [
        "When a school crosses the Avenue, the crowd sees the result of a whole year of work. Floats start as iron frames, get sculpted and only at the end receive colour and sparkle.",
        "This column will visit the workshops throughout the season to tell those stories. Have a story idea? Get in touch with the newsroom."
      ]
    }
  }
];

const CATEGORIES = {
  desfiles: { pt: "Desfiles", en: "Parades" },
  blocos: { pt: "Blocos", en: "Street parties" },
  bastidores: { pt: "Bastidores", en: "Backstage" },
  turismo: { pt: "Turismo", en: "Travel" },
  entrevistas: { pt: "Entrevistas", en: "Interviews" },
  colunas: { pt: "Colunas", en: "Columns" }
};

/* ---------- AGENDA ----------
   confirmed: false mostra o selo "a confirmar" */
const EVENTS = [
  { date: "2026-12-06", time: "20:00", type: "ensaio", confirmed: false, place: "Quadras das escolas", title: { pt: "Ensaios de quadra do Grupo Especial", en: "Samba school court rehearsals" } },
  { date: "2027-01-10", time: "19:00", type: "ensaio", confirmed: false, place: "Sambódromo", title: { pt: "Ensaios técnicos na Sapucaí", en: "Technical rehearsals at the Sambadrome" } },
  { date: "2027-01-24", time: "08:00", type: "bloco", confirmed: false, place: "Centro", title: { pt: "Blocos de pré-carnaval no Centro", en: "Pre-carnival street parties downtown" } },
  { date: "2027-02-05", time: "21:00", type: "desfile", confirmed: false, place: "Sambódromo", title: { pt: "Desfiles da Série Ouro", en: "Série Ouro parades" } },
  { date: "2027-02-06", time: "09:00", type: "bloco", confirmed: false, place: "Centro", title: { pt: "Sábado de Carnaval: blocos tradicionais", en: "Carnival Saturday: traditional street parties" } },
  { date: "2027-02-07", time: "22:00", type: "desfile", confirmed: false, place: "Sambódromo", title: { pt: "Desfiles do Grupo Especial", en: "Grupo Especial parades" } },
  { date: "2027-02-10", time: "16:00", type: "show", confirmed: false, place: "Sambódromo", title: { pt: "Apuração das notas", en: "Official scoring" } },
  { date: "2027-02-13", time: "21:00", type: "desfile", confirmed: false, place: "Sambódromo", title: { pt: "Desfile das Campeãs", en: "Champions' Parade" } }
];

const EVENT_TYPES = {
  desfile: { pt: "Desfiles", en: "Parades" },
  ensaio: { pt: "Ensaios", en: "Rehearsals" },
  bloco: { pt: "Blocos", en: "Street parties" },
  show: { pt: "Shows e eventos", en: "Shows & events" }
};

/* ---------- GALERIA ----------
   photo: chave da foto em js/fotos.js (com crédito do Flickr)
   img: caminho de uma foto avulsa (ex.: "assets/galeria/foto1.jpg"), sem crédito automático
   youtube: id do vídeo (ex.: "dQw4w9WgXcQ") para itens de vídeo */
const GALLERY = [
  { type: "photo", photo: "g-comissao", caption: { pt: "Comissão de frente na Sapucaí", en: "Front commission on the Sambadrome avenue" } },
  { type: "photo", photo: "g-fantasia", caption: { pt: "Detalhe de fantasia", en: "Costume detail" } },
  { type: "video", youtube: "", photo: "g-bateria", caption: { pt: "Bateria na Sapucaí", en: "Drum section at the Sambadrome" } },
  { type: "photo", photo: "g-samba-rua", caption: { pt: "Samba na rua, no Dia Nacional do Samba", en: "Samba in the street on National Samba Day" } },
  { type: "photo", photo: "g-alegorico", caption: { pt: "Carro alegórico na Sapucaí", en: "Float on the Sambadrome avenue" } },
  { type: "photo", photo: "g-porta-bandeira", caption: { pt: "Porta-bandeira", en: "Flag-bearer" } },
  { type: "video", youtube: "", photo: "g-noite-sapucai", caption: { pt: "Noite de desfile na Sapucaí", en: "Parade night at the Sambadrome" } },
  { type: "photo", photo: "g-entardecer", caption: { pt: "Destaque na Marquês de Sapucaí", en: "Standout dancer on the Marquês de Sapucaí" } }
];

/* ---------- TURISMO ---------- */
const ROUTES = {
  antes: {
    label: { pt: "Pré-carnaval", en: "Before" },
    when: { pt: "Dezembro a janeiro", en: "December to January" },
    stops: [
      { pt: "Ensaio de quadra numa escola de samba, à noite", en: "A court rehearsal at a samba school, at night" },
      { pt: "Ensaio técnico na Sapucaí no fim de semana", en: "A technical rehearsal at the Sambadrome on the weekend" },
      { pt: "Visita à Cidade do Samba e à região da Pequena África", en: "Cidade do Samba and the Little Africa district" },
      { pt: "Blocos de pré-carnaval no Centro e em Santa Teresa", en: "Pre-carnival parties downtown and in Santa Teresa" }
    ]
  },
  durante: {
    label: { pt: "Durante", en: "During" },
    when: { pt: "Sábado a Quarta-feira de Cinzas", en: "Saturday to Ash Wednesday" },
    stops: [
      { pt: "Manhãs de bloco: chegue cedo e escolha dois por dia", en: "Street-party mornings: arrive early, pick two a day" },
      { pt: "Descanso à tarde perto da praia", en: "Rest in the afternoon near the beach" },
      { pt: "Noites de desfile no Sambódromo", en: "Parade nights at the Sambadrome" },
      { pt: "Apuração na quarta-feira, ao vivo ou pela TV", en: "Results on Wednesday, live or on TV" }
    ]
  },
  depois: {
    label: { pt: "Pós-carnaval", en: "After" },
    when: { pt: "A semana seguinte", en: "The following week" },
    stops: [
      { pt: "Cristo Redentor e Pão de Açúcar com menos fila", en: "Christ the Redeemer and Sugarloaf with shorter queues" },
      { pt: "Tarde a pé por Santa Teresa e a Escadaria Selarón", en: "An afternoon walk through Santa Teresa and the Selarón Steps" },
      { pt: "Museu do Amanhã e a Orla Conde ao pôr do sol", en: "Museum of Tomorrow and Orla Conde at sunset" },
      { pt: "Desfile das Campeãs no sábado", en: "Champions' Parade on Saturday" }
    ]
  }
};

const PLACES = [
  { cat: "sambodromo", lat: -22.9115, lng: -43.1966, name: "Sambódromo da Marquês de Sapucaí", note: { pt: "Palco dos desfiles. Metrô Praça Onze ou Central.", en: "Home of the parades. Metro: Praça Onze or Central." } },
  { cat: "sambodromo", lat: -22.8966, lng: -43.1969, name: "Cidade do Samba", note: { pt: "Barracões das escolas do Grupo Especial.", en: "Workshops of the top samba schools." } },
  { cat: "blocos", lat: -22.9103, lng: -43.1764, name: "Cinelândia e Centro", note: { pt: "Concentração de blocos tradicionais.", en: "Where many traditional parties gather." } },
  { cat: "blocos", lat: -22.9213, lng: -43.1866, name: "Santa Teresa", note: { pt: "Blocos de ladeira e clima de bairro.", en: "Hillside parties with a neighbourhood feel." } },
  { cat: "blocos", lat: -22.9711, lng: -43.1822, name: "Copacabana", note: { pt: "Blocos na orla e muita hospedagem.", en: "Beachfront parties and plenty of hotels." } },
  { cat: "turismo", lat: -22.9519, lng: -43.2105, name: "Cristo Redentor", note: { pt: "Vá cedo para evitar filas.", en: "Go early to avoid queues." } },
  { cat: "turismo", lat: -22.9492, lng: -43.1545, name: "Pão de Açúcar", note: { pt: "Bondinho com vista para a Baía de Guanabara.", en: "Cable car over Guanabara Bay." } },
  { cat: "turismo", lat: -22.9153, lng: -43.1792, name: "Escadaria Selarón", note: { pt: "Entre a Lapa e Santa Teresa.", en: "Between Lapa and Santa Teresa." } },
  { cat: "turismo", lat: -22.8944, lng: -43.1795, name: "Museu do Amanhã", note: { pt: "Na Orla Conde, Praça Mauá.", en: "On the Orla Conde waterfront, Praça Mauá." } },
  { cat: "turismo", lat: -22.9838, lng: -43.2096, name: "Ipanema", note: { pt: "Pôr do sol no Arpoador.", en: "Sunset at Arpoador." } }
];

const PLACE_CATS = {
  sambodromo: { pt: "Sambódromo e samba", en: "Sambadrome & samba", color: "#E3141B" },
  blocos: { pt: "Blocos", en: "Street parties", color: "#2F7FC1" },
  turismo: { pt: "Pontos turísticos", en: "Sights", color: "#E9B526" }
};

const TIPS = [
  {
    key: "hospedagem",
    title: { pt: "Hospedagem", en: "Where to stay" },
    items: [
      { pt: "Reserve com meses de antecedência: os preços sobem perto do Carnaval.", en: "Book months ahead: prices climb close to Carnival." },
      { pt: "Copacabana e Ipanema ficam perto dos blocos da orla e do metrô.", en: "Copacabana and Ipanema are close to beach parties and the metro." },
      { pt: "Centro e Lapa deixam você a poucos minutos do Sambódromo.", en: "Downtown and Lapa put you minutes from the Sambadrome." }
    ]
  },
  {
    key: "transporte",
    title: { pt: "Transporte", en: "Getting around" },
    items: [
      { pt: "O metrô funciona em horário estendido nas noites de desfile.", en: "The metro runs extended hours on parade nights." },
      { pt: "Muitas ruas fecham para os blocos; caminhe ou use o metrô.", en: "Many streets close for parties; walk or take the metro." },
      { pt: "Combine o ponto de embarque do carro de aplicativo longe da multidão.", en: "Meet your ride-hailing driver away from the crowd." }
    ]
  },
  {
    key: "gastronomia",
    title: { pt: "Gastronomia", en: "Food & drink" },
    items: [
      { pt: "Feijoada de sábado nas quadras das escolas de samba.", en: "Saturday feijoada at the samba school courts." },
      { pt: "Biscoito de polvilho e mate gelado na praia.", en: "Polvilho biscuits and iced mate on the beach." },
      { pt: "Botecos do Centro e da Lapa para o pós-bloco.", en: "Downtown and Lapa bars for after the party." }
    ]
  }
];

/* Quem apoia a revista (logos 960x680, PNG transparente) */
const SUPPORTERS = [
  { name: "Kawaii Vodka", logo: "assets/apoio/kawaii-vodka.png", url: "" },
  { name: "Thikará Sake", logo: "assets/apoio/thikara-sake.png", url: "" },
  { name: "4 Estações", logo: "assets/apoio/4-estacoes.png", url: "" },
  { name: "Pokas Ideia", logo: "assets/apoio/pokas-ideia.png?v=5", url: "" },
  { name: "Ébano Instituto Cultural", logo: "assets/apoio/ebano.png", url: "" },
  { name: "Coco Leve", logo: "assets/apoio/coco-leve.png", url: "" },
  { name: "Aether IA", logo: "assets/apoio/aether-ia.png", url: "https://aether-ia.vercel.app" },
  { name: "Nexus Digital", logo: "assets/apoio/nexus-digital.png", url: "" },
  { name: "IDT-CEMA", logo: "assets/apoio/idt-cema.png", url: "https://www.idtcema.com.br" }
];

const PARTNER_SLOTS = [
  { pt: "Agências de viagem", en: "Travel agencies" },
  { pt: "Hotéis e pousadas", en: "Hotels & guesthouses" },
  { pt: "Operadoras e receptivos", en: "Tour operators" },
  { pt: "Restaurantes e bares", en: "Restaurants & bars" }
];

/* ---------- ENQUETE ---------- */
const POLL = {
  id: "campea-2027",
  question: { pt: "Qual escola leva o título em 2027?", en: "Which school takes the 2027 title?" },
  options: ["Beija-Flor", "Grande Rio", "Imperatriz Leopoldinense", "Mangueira", "Mocidade", "Portela", "Salgueiro", "Unidos da Tijuca", "Vila Isabel", "Viradouro"]
};

/* ---------- ASSINATURA ---------- */
const PLANS = [
  {
    id: "gratis",
    price: 0,
    name: { pt: "Leitor", en: "Reader" },
    perks: {
      pt: ["Notícias e agenda", "Edição atual para folhear online", "Newsletter semanal"],
      en: ["News and calendar", "Current issue to read online", "Weekly newsletter"]
    }
  },
  {
    id: "folia",
    price: 9.9,
    highlight: true,
    name: { pt: "Folião digital", en: "Digital reveller" },
    perks: {
      pt: ["Tudo do plano Leitor", "Download das edições em PDF", "Hemeroteca completa", "Leitura offline no app"],
      en: ["Everything in Reader", "PDF downloads", "Full archive", "Offline reading in the app"]
    }
  },
  {
    id: "camarote",
    price: 19.9,
    name: { pt: "Camarote", en: "VIP suite" },
    perks: {
      pt: ["Tudo do Folião digital", "Acesso antecipado às edições", "Conteúdo exclusivo e bastidores", "Desconto na loja"],
      en: ["Everything in Digital reveller", "Early access to new issues", "Exclusive backstage content", "Shop discount"]
    }
  }
];

/* ---------- LOJA ---------- */
const PRODUCTS = [
  { id: "camiseta", price: 79.9, tone: "#E3141B", art: "shirt", img: "", name: { pt: "Camiseta oficial 2027", en: "Official 2027 T-shirt" } },
  { id: "impressa", price: 39.9, tone: "#0D285C", art: "cover", img: "", name: { pt: "Edição impressa Rio Carnaval 2027", en: "Rio Carnival 2027 print issue" } },
  { id: "bone", price: 59.9, tone: "#2F7FC1", art: "cap", img: "", name: { pt: "Boné bordado", en: "Embroidered cap" } },
  { id: "leque", price: 24.9, tone: "#E9B526", art: "fan", img: "", name: { pt: "Leque de bloco", en: "Street-party fan" } },
  { id: "caneca", price: 44.9, tone: "#E3141B", art: "mug", img: "", name: { pt: "Caneca Sapucaí", en: "Sambadrome mug" } },
  { id: "poster", price: 34.9, tone: "#2F7FC1", art: "poster", img: "", name: { pt: "Pôster da capa", en: "Cover poster" } }
];

/* ---------- BANNERS DE ANUNCIANTES ----------
   Quando um anunciante fechar, preencha img (computador, 1200x300)
   e imgMobile (celular, 640x320) e o link. Vazio = mostra o anúncio
   da própria revista ("anuncie aqui"). */
/* Fotos do bloco "No Instagram" (chaves de js/fotos.js) */
const INSTA_PHOTOS = ["i-bandeira", "i-passista", "i-comissao", "i-diabos", "i-rainha", "i-roda"];


/* Banners rotativos de parceiros (slots de publicidade). active: false esconde o slide. */
const PARTNER_BANNERS = [
  { id: "kawaii-vodka", name: "Kawaii Vodka", img: "assets/banners/kawaii-vodka.webp", imgMobile: "assets/banners/kawaii-vodka-m.webp", link: "", alt: "Kawaii Vodka", active: true },
  { id: "thikara-sake", name: "Thikará Sake", img: "assets/banners/thikara-sake.webp", imgMobile: "assets/banners/thikara-sake-m.webp", link: "", alt: "Thikará Sake", active: true },
  { id: "4-estacoes", name: "4 Estações", img: "assets/banners/4-estacoes.webp", imgMobile: "assets/banners/4-estacoes-m.webp", link: "", alt: "4 Estações", active: true },
  { id: "pokas-ideia", name: "Pokas Ideia", img: "assets/banners/pokas-ideia.webp?v=2", imgMobile: "assets/banners/pokas-ideia-m.webp?v=2", link: "https://www.pokasideia.com.br", alt: "Pokas Ideia — Visão rara, streetwear premium", active: true },
  { id: "ebano", name: "Ébano Instituto Cultural", img: "assets/banners/ebano.webp", imgMobile: "assets/banners/ebano-m.webp", link: "", alt: "Ébano Instituto Cultural", active: true },
  { id: "coco-leve", name: "Coco Leve", img: "assets/banners/coco-leve.webp", imgMobile: "assets/banners/coco-leve-m.webp", link: "", alt: "Coco Leve", active: true },
  { id: "aether-ia", name: "Aether IA", img: "assets/banners/aether-ia-preto.webp", imgMobile: "assets/banners/aether-ia-preto-m.webp", link: "https://aether-ia.vercel.app", alt: "Aether IA — quem desenvolveu este site", active: true },
  { id: "nexus-digital", name: "Nexus Digital", img: "assets/banners/nexus-digital.webp", imgMobile: "assets/banners/nexus-digital-m.webp", link: "", alt: "Nexus Digital", active: true },
  { id: "idt-cema", name: "IDT-CEMA", img: "assets/banners/idt-cema.webp", imgMobile: "assets/banners/idt-cema-m.webp", link: "https://www.idtcema.com.br", alt: "IDT-CEMA — Instituto de Desenvolvimento, Turismo, Cultura, Esporte e Meio Ambiente", active: true },
  { id: "anuncie", name: "Anuncie aqui", img: "assets/banners/anuncie.webp", imgMobile: "assets/banners/anuncie-m.webp", link: "/midia-kit", alt: "Anuncie na Rio Carnaval & Turismo", active: true }
];

const BANNERS = {
  topo: {
    img: "", imgMobile: "", link: "", alt: "",
    art: "rio", photo: "i-carro-iluminado",
    title: { pt: "Seu anúncio para quem vem ao Rio no Carnaval", en: "Your ad in front of Carnival visitors to Rio" },
    text: { pt: "Banner no site e na revista digital, para leitores do Brasil e do exterior.", en: "Banner on the website and in the digital issue, for readers in Brazil and abroad." },
    cta: { pt: "Anunciar", en: "Advertise" }
  },
  meio: {
    img: "", imgMobile: "", link: "", alt: "",
    art: "sambodromo", photo: "b-portao",
    title: { pt: "Patrocine a cobertura do Carnaval 2027", en: "Sponsor our Carnival 2027 coverage" },
    text: { pt: "Sua marca nas noites de desfile, na agenda e na newsletter.", en: "Your brand on parade nights, in the calendar and in the newsletter." },
    cta: { pt: "Ver formatos", en: "See formats" }
  }
};

/* ---------- ANUNCIE ---------- */
const AD_FORMATS = [
  { title: { pt: "Página simples", en: "Single page" }, price: 12000 },
  { title: { pt: "Página dupla", en: "Double page" }, price: 15000, spec: { pt: "Valor total do espaço de duas páginas", en: "Total for the two-page spread" } },
  { title: { pt: "Segunda capa", en: "Inside front cover" }, price: 20000 },
  { title: { pt: "Terceira capa", en: "Inside back cover" }, price: 20000 },
  { title: { pt: "Quarta capa", en: "Back cover" }, price: 22500 }
];

/* Números do mídia kit 2027 */
const AD_FACTS = [
  { big: "25", label: { pt: "anos de revista no mercado", en: "years in the market" } },
  { big: "1,5 mi", label: { pt: "de pessoas circulando pelo Sambódromo", en: "people passing through the Sambadrome" } },
  { big: "30 a 40 mil", label: { pt: "VIPs por noite nos principais camarotes", en: "VIPs per night in the main boxes" } },
  { big: "RJ e SP", label: { pt: "distribuição no eixo Rio de Janeiro e São Paulo", en: "distribution in Rio de Janeiro and São Paulo" } }
];
