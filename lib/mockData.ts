export type GameBadge = 'new' | 'discount' | 'free' | 'demo' | 'lowspec' | 'indie';

export interface GameRequirements {
  minimum: string;
  recommended: string;
}

export interface Game {
  id: string;
  slug: string;
  title: string;
  description: string;
  shortDescription: string;
  coverUrl: string; // matches image for backwards-compatibility
  heroImageUrl: string;
  screenshots: string[];
  trailerUrl: string;
  price: number; // matches currentPrice for backwards-compatibility
  currentPrice: number; // to maintain backwards-compatibility
  originalPrice?: number;
  discountPercent?: number;
  isFree: boolean;
  hasDemo: boolean;
  isLowSpec: boolean;
  isIndie: boolean;
  isNew: boolean;
  badgeLabel?: string;
  badgeType?: GameBadge;
  store: 'Steam' | 'Epic' | 'GOG' | 'Nuuvem';
  platform: ('windows' | 'mac' | 'linux' | 'xbox' | 'playstation')[];
  platforms: ('windows' | 'mac' | 'linux' | 'xbox' | 'playstation')[]; // backwards-compatibility
  genres: string[];
  tags: string[];
  rating: number;
  releaseDate: string;
  developer: string;
  publisher: string;
  officialUrl: string;
  requirements: GameRequirements;
}

export const mockGames: Game[] = [
  {
    id: '1',
    slug: 'cyber-dawn-reckoning',
    title: 'Cyber Dawn Reckoning',
    description: 'Megacorporações controlam tudo em Neo-Sampa. Você controla o caos. Explore uma metrópole futurista hiper-detalhada, aprimore suas habilidades cibernéticas e molde o destino das ruas por meio de escolhas difíceis e consequências implacáveis.',
    shortDescription: 'Explore as ruas chuvosas de Neo-Sampa neste RPG cyberpunk de mundo aberto focado em escolhas e ação furtiva.',
    coverUrl: 'https://picsum.photos/seed/cyberdawn/600/340',
    heroImageUrl: 'https://picsum.photos/seed/cyberdawn-hero/1920/1080',
    screenshots: [
      'https://picsum.photos/seed/cyberdawn-ss1/1280/720',
      'https://picsum.photos/seed/cyberdawn-ss2/1280/720',
      'https://picsum.photos/seed/cyberdawn-ss3/1280/720'
    ],
    trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    price: 149.99,
    currentPrice: 149.99,
    originalPrice: 199.99,
    discountPercent: 25,
    isFree: false,
    hasDemo: true,
    isLowSpec: false,
    isIndie: false,
    isNew: true,
    badgeLabel: 'LANÇAMENTO',
    badgeType: 'new',
    store: 'Steam',
    platform: ['windows', 'playstation', 'xbox'],
    platforms: ['windows', 'playstation', 'xbox'],
    genres: ['Ação', 'RPG', 'Cyberpunk'],
    tags: ['Mundo Aberto', 'Sci-Fi', 'Escolhas Importam'],
    rating: 9.2,
    releaseDate: '2026-05-15',
    developer: 'Sampa Byte Studios',
    publisher: 'Hype Interactive',
    officialUrl: 'https://store.steampowered.com',
    requirements: {
      minimum: 'Windows 10 64-bit, Processador Intel Core i5-8400 ou AMD Ryzen 5 2600, 12 GB RAM, Placa de vídeo NVIDIA GeForce GTX 1060 6GB ou AMD Radeon RX 590, DirectX 12, 70 GB de espaço disponível.',
      recommended: 'Windows 10/11 64-bit, Processador Intel Core i7-10700K ou AMD Ryzen 7 5800X, 16 GB RAM, Placa de vídeo NVIDIA GeForce RTX 3070 ou AMD Radeon RX 6800 XT, SSD, 70 GB de espaço disponível.'
    }
  },
  {
    id: '2',
    slug: 'space-explorer-beyond',
    title: 'Space Explorer: Beyond',
    description: 'Explore o universo infinito gerado proceduralmente. Construa sua própria fragata espacial, recrute tripulação alienígena, colonize exoplanetas exóticos e sobreviva aos segredos misteriosos e perigosos do vácuo cósmico profundo.',
    shortDescription: 'Um épico simulador de sobrevivência e exploração espacial em galáxias infinitas.',
    coverUrl: 'https://picsum.photos/seed/spaceexp/600/340',
    heroImageUrl: 'https://picsum.photos/seed/spaceexp-hero/1920/1080',
    screenshots: [
      'https://picsum.photos/seed/space-ss1/1280/720',
      'https://picsum.photos/seed/space-ss2/1280/720'
    ],
    trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    price: 0,
    currentPrice: 0,
    originalPrice: 89.99,
    discountPercent: 100,
    isFree: true,
    hasDemo: false,
    isLowSpec: false,
    isIndie: true,
    isNew: false,
    badgeLabel: 'GRÁTIS',
    badgeType: 'free',
    store: 'Epic',
    platform: ['windows', 'mac'],
    platforms: ['windows', 'mac'],
    genres: ['Simulação', 'Aventura', 'Espaço'],
    tags: ['Procedural', 'Sobrevivência', 'Coop'],
    rating: 8.8,
    releaseDate: '2025-11-20',
    developer: 'CosmoCraft Games',
    publisher: 'Galaxy Publishing',
    officialUrl: 'https://store.epicgames.com',
    requirements: {
      minimum: 'Windows 10, Core i3-6100, 8 GB RAM, GTX 960, 20 GB de espaço.',
      recommended: 'Windows 11, Core i5-10400, 16 GB RAM, RTX 2060, SSD, 20 GB de espaço.'
    }
  },
  {
    id: '3',
    slug: 'echoes-of-the-fallen',
    title: 'Echoes of the Fallen',
    description: 'Um mundo arruinado aguarda. Lute contra bestas colossais e desvende os mistérios de uma civilização esquecida. Use combos devastadores e feitiços rúnicos neste RPG tático de combate focado em precisão técnica.',
    shortDescription: 'RPG desafiador com lutas colossais de chefes e exploração de ruínas antigas.',
    coverUrl: 'https://picsum.photos/seed/echoes/600/340',
    heroImageUrl: 'https://picsum.photos/seed/echoes-hero/1920/1080',
    screenshots: [
      'https://picsum.photos/seed/echoes-ss1/1280/720',
      'https://picsum.photos/seed/echoes-ss2/1280/720'
    ],
    trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    price: 49.99,
    currentPrice: 49.99,
    originalPrice: 249.99,
    discountPercent: 80,
    isFree: false,
    hasDemo: false,
    isLowSpec: false,
    isIndie: false,
    isNew: false,
    badgeLabel: '-80%',
    badgeType: 'discount',
    store: 'Steam',
    platform: ['windows', 'playstation', 'xbox'],
    platforms: ['windows', 'playstation', 'xbox'],
    genres: ['RPG', 'Fantasia Sombria'],
    tags: ['Estilo Soulslike', 'Difícil', 'Chefes'],
    rating: 9.4,
    releaseDate: '2024-03-10',
    developer: 'Stonehenge Interactive',
    publisher: 'SteamWorks Global',
    officialUrl: 'https://store.steampowered.com',
    requirements: {
      minimum: 'Windows 10, Intel Core i5-6600K, 8 GB RAM, GTX 1050 Ti, 45 GB de espaço.',
      recommended: 'Windows 10/11, Intel Core i7-8700K, 16 GB RAM, RTX 2070, SSD, 45 GB de espaço.'
    }
  },
  {
    id: '4',
    slug: 'warframe',
    title: 'Warframe',
    description: 'Enfrente facções hostis em um sistema solar em constante expansão sob a orientação da misteriosa Lotus. Suba de nível o seu traje blindado biomecânico Warframe e execute missões rápidas e frenéticas com suas armas devastadoras.',
    shortDescription: 'Looter shooter cooperativo em terceira pessoa com combate ágil de ninjas espaciais.',
    coverUrl: 'https://picsum.photos/seed/warframe/600/340',
    heroImageUrl: 'https://picsum.photos/seed/warframe-hero/1920/1080',
    screenshots: [
      'https://picsum.photos/seed/warframe-ss1/1280/720',
      'https://picsum.photos/seed/warframe-ss2/1280/720'
    ],
    trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    price: 0,
    currentPrice: 0,
    isFree: true,
    hasDemo: false,
    isLowSpec: false,
    isIndie: false,
    isNew: false,
    badgeLabel: 'GRÁTIS',
    badgeType: 'free',
    store: 'Steam',
    platform: ['windows', 'playstation', 'xbox'],
    platforms: ['windows', 'playstation', 'xbox'],
    genres: ['Ação', 'Looter Shooter'],
    tags: ['Frenético', 'Coop', 'Grátis para Jogar'],
    rating: 8.9,
    releaseDate: '2013-03-25',
    developer: 'Digital Extremes',
    publisher: 'Digital Extremes',
    officialUrl: 'https://store.steampowered.com/app/230410/Warframe/',
    requirements: {
      minimum: 'Windows 7/8/10, Intel Core i2 Duo e6400, 4 GB RAM, Placa compatível com DirectX 11, 50 GB de espaço.',
      recommended: 'Windows 10, Intel Core i5-4460, 8 GB RAM, GTX 960, SSD, 50 GB de espaço.'
    }
  },
  {
    id: '5',
    slug: 'doom-eternal',
    title: 'Doom Eternal',
    description: 'Os exércitos do inferno invadiram a Terra. Torne-se o Slayer em uma campanha épica para um jogador para conquistar demônios em várias dimensões e interromper a destruição final da humanidade.',
    shortDescription: 'Destrua e rasgue demônios no shooter em primeira pessoa definitivo.',
    coverUrl: 'https://picsum.photos/seed/doom/600/340',
    heroImageUrl: 'https://picsum.photos/seed/doom-hero/1920/1080',
    screenshots: [
      'https://picsum.photos/seed/doom-ss1/1280/720',
      'https://picsum.photos/seed/doom-ss2/1280/720'
    ],
    trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    price: 29.85,
    currentPrice: 29.85,
    originalPrice: 199.00,
    discountPercent: 85,
    isFree: false,
    hasDemo: false,
    isLowSpec: false,
    isIndie: false,
    isNew: false,
    badgeLabel: '-85%',
    badgeType: 'discount',
    store: 'Steam',
    platform: ['windows'],
    platforms: ['windows'],
    genres: ['FPS', 'Ação'],
    tags: ['Gore', 'Trilha Sonora Épica', 'Demônios'],
    rating: 9.6,
    releaseDate: '2020-03-20',
    developer: 'id Software',
    publisher: 'Bethesda Softworks',
    officialUrl: 'https://store.steampowered.com/app/782330/DOOM_Eternal/',
    requirements: {
      minimum: 'Windows 10 64-bit, Intel Core i5-3570 ou AMD Ryzen 3 1300X, 8 GB RAM, GTX 1050 Ti ou RX 470, 50 GB de espaço.',
      recommended: 'Windows 10 64-bit, Intel Core i7-6700K ou AMD Ryzen 5 1500X, 8 GB RAM, GTX 1060 ou RX 480, 50 GB de espaço.'
    }
  },
  {
    id: '6',
    slug: 'the-witcher-3-wild-hunt',
    title: 'The Witcher 3: Wild Hunt',
    description: 'Você é Geralt de Rívia, caçador de monstros profissional. Use espadas afiadas, elixires mágicos e feitiços de sinal enquanto rastreia a Criança da Profecia em um mundo aberto gigante e devastado pela guerra.',
    shortDescription: 'RPG de ação em mundo aberto premiado que dita o padrão de narrativa moderna.',
    coverUrl: 'https://picsum.photos/seed/witcher/600/340',
    heroImageUrl: 'https://picsum.photos/seed/witcher-hero/1920/1080',
    screenshots: [
      'https://picsum.photos/seed/witcher-ss1/1280/720',
      'https://picsum.photos/seed/witcher-ss2/1280/720'
    ],
    trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    price: 34.99,
    currentPrice: 34.99,
    originalPrice: 139.99,
    discountPercent: 75,
    isFree: false,
    hasDemo: false,
    isLowSpec: false,
    isIndie: false,
    isNew: false,
    badgeLabel: '-75%',
    badgeType: 'discount',
    store: 'GOG',
    platform: ['windows', 'playstation', 'xbox'],
    platforms: ['windows', 'playstation', 'xbox'],
    genres: ['RPG', 'Mundo Aberto'],
    tags: ['Narrativa Rica', 'Fantasias', 'Escolhas Importam'],
    rating: 9.8,
    releaseDate: '2015-05-18',
    developer: 'CD PROJEKT RED',
    publisher: 'CD PROJEKT RED',
    officialUrl: 'https://www.gog.com',
    requirements: {
      minimum: 'Windows 7/8 64-bit, Intel CPU Core i5-2500K ou AMD CPU Phenom II X4 940, 6 GB RAM, GTX 660 ou HD 7870, 35 GB.',
      recommended: 'Windows 7/8 64-bit, Intel CPU Core i7 3770 ou AMD CPU FX 8350, 8 GB RAM, GTX 770 ou R9 290, 35 GB.'
    }
  },
  {
    id: '7',
    slug: 'hollow-knight',
    title: 'Hollow Knight',
    description: 'Abaixo da cidade decadente de Dirtmouth encontra-se Hallownest, um antigo reino em ruínas. Explore o labirinto subterrâneo de cavernas, lute contra insetos corrompidos e faça amizades com besouros amigáveis enquanto desvenda segredos selados há eras.',
    shortDescription: 'Metroidvania indie artisticamente deslumbrante focado em exploração e precisão.',
    coverUrl: 'https://picsum.photos/seed/hollow/600/340',
    heroImageUrl: 'https://picsum.photos/seed/hollow-hero/1920/1080',
    screenshots: [
      'https://picsum.photos/seed/hollow-ss1/1280/720',
      'https://picsum.photos/seed/hollow-ss2/1280/720'
    ],
    trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    price: 23.49,
    currentPrice: 23.49,
    originalPrice: 46.99,
    discountPercent: 50,
    isFree: false,
    hasDemo: true,
    isLowSpec: true,
    isIndie: true,
    isNew: false,
    badgeLabel: '-50%',
    badgeType: 'discount',
    store: 'Steam',
    platform: ['windows', 'mac', 'linux'],
    platforms: ['windows', 'mac', 'linux'],
    genres: ['Metroidvania', 'Indie', 'Aventura'],
    tags: ['Difícil', 'Trilha Sonora Fantástica', 'Leve para PC'],
    rating: 9.7,
    releaseDate: '2017-02-24',
    developer: 'Team Cherry',
    publisher: 'Team Cherry',
    officialUrl: 'https://store.steampowered.com/app/367520/Hollow_Knight/',
    requirements: {
      minimum: 'Windows 7 64-bit, Intel Core 2 Duo, 4 GB RAM, Placa de vídeo de 1GB, 9 GB de espaço disponível (Roda em qualquer PC!).',
      recommended: 'Windows 10 64-bit, Intel Core i3 ou superior, 8 GB RAM, GeForce GTX 560 ou superior, 9 GB de espaço.'
    }
  },
  {
    id: '8',
    slug: 'stardew-valley',
    title: 'Stardew Valley',
    description: 'Você herdou o antigo lote de fazenda de seu avô na Vale do Orvalho. Equipado com ferramentas de segunda mão e algumas moedas, você decide começar uma nova vida no campo. Cultive plantas, crie animais, vá pescar e interaja com moradores amigáveis nesta joia relaxante.',
    shortDescription: 'Construa a fazenda dos seus sonhos e viva uma pacífica vida no campo.',
    coverUrl: 'https://picsum.photos/seed/stardew/600/340',
    heroImageUrl: 'https://picsum.photos/seed/stardew-hero/1920/1080',
    screenshots: [
      'https://picsum.photos/seed/stardew-ss1/1280/720',
      'https://picsum.photos/seed/stardew-ss2/1280/720'
    ],
    trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    price: 24.99,
    currentPrice: 24.99,
    isFree: false,
    hasDemo: false,
    isLowSpec: true,
    isIndie: true,
    isNew: false,
    badgeLabel: 'PC FRACO',
    badgeType: 'lowspec',
    store: 'Steam',
    platform: ['windows', 'mac', 'linux'],
    platforms: ['windows', 'mac', 'linux'],
    genres: ['Simulação', 'RPG', 'Indie'],
    tags: ['Relaxante', 'Fofinho', 'Super Leve'],
    rating: 9.9,
    releaseDate: '2016-02-26',
    developer: 'ConcernedApe',
    publisher: 'ConcernedApe',
    officialUrl: 'https://store.steampowered.com/app/413150/Stardew_Valley/',
    requirements: {
      minimum: 'Windows Vista ou superior, Processador 2 Ghz, 2 GB RAM, Placa com 256mb VRAM, Shader Model 3.0+, 500 MB de espaço.',
      recommended: 'Windows 10, Processador 2.5 Ghz, 4 GB RAM, Placa com 1GB VRAM, 500 MB de espaço.'
    }
  },
  {
    id: '9',
    slug: 'dodgeball-academia',
    title: 'Dodgeball Academia',
    description: 'Em um mundo onde o queimado é tudo, você controla Otto, um estudante da academia de elite de queimado. Treine muito, recrute novos amigos excêntricos e dispute campeonatos escolares hilários e empolgantes com mecânicas de RPG únicas.',
    shortDescription: 'RPG brasileiro de esportes e ação onde a bola de queimado dita as regras.',
    coverUrl: 'https://picsum.photos/seed/dodge/600/340',
    heroImageUrl: 'https://picsum.photos/seed/dodge-hero/1920/1080',
    screenshots: [
      'https://picsum.photos/seed/dodge-ss1/1280/720'
    ],
    trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    price: 69.99,
    currentPrice: 69.99,
    isFree: false,
    hasDemo: true,
    isLowSpec: true,
    isIndie: true,
    isNew: false,
    badgeLabel: 'INDIE BR',
    badgeType: 'indie',
    store: 'Steam',
    platform: ['windows'],
    platforms: ['windows'],
    genres: ['RPG', 'Esportes', 'Indie'],
    tags: ['Nacional', 'Desenho Animado', 'Queimado'],
    rating: 8.7,
    releaseDate: '2021-08-05',
    developer: 'Pocket Trap',
    publisher: 'Humble Games',
    officialUrl: 'https://store.steampowered.com/app/1421290/Dodgeball_Academia/',
    requirements: {
      minimum: 'Windows 10, Intel Core i3, 4 GB RAM, GTX 660, 5 GB de espaço.',
      recommended: 'Windows 10, Intel Core i5, 8 GB RAM, GTX 960, 5 GB de espaço.'
    }
  },
  {
    id: '10',
    slug: 'celeste',
    title: 'Celeste',
    description: 'Ajude Madeline a sobreviver à sua jornada até o topo da Montanha Celeste em um jogo de plataforma super afiado dos criadores do clássico multiplayer TowerFall. Uma bela história de auto-descoberta acompanhada de saltos ultra precisos.',
    shortDescription: 'Plataforma indie incrivelmente preciso e emocionante sobre superar adversidades.',
    coverUrl: 'https://picsum.photos/seed/celeste/600/340',
    heroImageUrl: 'https://picsum.photos/seed/celeste-hero/1920/1080',
    screenshots: [
      'https://picsum.photos/seed/celeste-ss1/1280/720'
    ],
    trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    price: 9.24,
    currentPrice: 9.24,
    originalPrice: 36.99,
    discountPercent: 75,
    isFree: false,
    hasDemo: false,
    isLowSpec: true,
    isIndie: true,
    isNew: false,
    badgeLabel: '-75%',
    badgeType: 'discount',
    store: 'Steam',
    platform: ['windows', 'mac', 'linux'],
    platforms: ['windows', 'mac', 'linux'],
    genres: ['Plataforma', 'Indie'],
    tags: ['Pixel Art', 'Desafiador', 'Ótima História'],
    rating: 9.6,
    releaseDate: '2018-01-25',
    developer: 'Maddy Makes Games',
    publisher: 'Maddy Makes Games',
    officialUrl: 'https://store.steampowered.com/app/504230/Celeste/',
    requirements: {
      minimum: 'Windows 7 ou posterior, Intel Core i3, 2 GB RAM, Intel HD 4000, 1.2 GB de espaço.',
      recommended: 'Windows 10, Intel Core i5, 4 GB RAM, GPU dedicada de 1GB, 1.2 GB de espaço.'
    }
  },
  {
    id: '11',
    slug: 'lies-of-p-demo',
    title: 'Lies of P (Demo)',
    description: 'Jogue o capítulo inicial e teste os sistemas de armas engenhosos e o combate tenso baseado em parries neste espetacular soulslike inspirado na história clássica de Pinóquio, ambientado na sombria Belle Époque.',
    shortDescription: 'Amostra gratuita do aclamado RPG de ação soulslike sombrio ambientado na cidade mecânica de Krat.',
    coverUrl: 'https://picsum.photos/seed/liesofp/600/340',
    heroImageUrl: 'https://picsum.photos/seed/liesofp-hero/1920/1080',
    screenshots: [
      'https://picsum.photos/seed/lies-ss1/1280/720'
    ],
    trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    price: 0,
    currentPrice: 0,
    isFree: false,
    hasDemo: true,
    isLowSpec: false,
    isIndie: false,
    isNew: false,
    badgeLabel: 'DEMO DISPONÍVEL',
    badgeType: 'demo',
    store: 'Steam',
    platform: ['windows', 'playstation', 'xbox'],
    platforms: ['windows', 'playstation', 'xbox'],
    genres: ['RPG de Ação', 'Soulslike'],
    tags: ['Demo Grátis', 'Fantasia Sombria', 'Difícil'],
    rating: 9.1,
    releaseDate: '2023-09-18',
    developer: 'NEOWIZ',
    publisher: 'NEOWIZ',
    officialUrl: 'https://store.steampowered.com/app/1627720/Lies_of_P/',
    requirements: {
      minimum: 'Windows 10 64-bit, Core i3-6300, 8 GB RAM, GTX 960, 50 GB.',
      recommended: 'Windows 10/11 64-bit, Core i7-8700, 16 GB RAM, RTX 2060, SSD, 50 GB.'
    }
  },
  {
    id: '12',
    slug: 'the-sims-4',
    title: 'The Sims™ 4',
    description: 'Dê asas à sua imaginação e crie um mundo único de Sims que são uma expressão de você! Explore e personalize cada detalhe, desde os Sims aos seus lares, carreiras e muito mais.',
    shortDescription: 'Jogue com a vida e controle pessoas virtuais em um simulador sem limites.',
    coverUrl: 'https://picsum.photos/seed/sims/600/340',
    heroImageUrl: 'https://picsum.photos/seed/sims-hero/1920/1080',
    screenshots: [
      'https://picsum.photos/seed/sims-ss1/1280/720'
    ],
    trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    price: 0,
    currentPrice: 0,
    isFree: true,
    hasDemo: false,
    isLowSpec: true,
    isIndie: false,
    isNew: false,
    badgeLabel: 'GRÁTIS',
    badgeType: 'free',
    store: 'Steam',
    platform: ['windows', 'mac'],
    platforms: ['windows', 'mac'],
    genres: ['Simulação'],
    tags: ['Construção', 'Casual', 'Moda'],
    rating: 8.5,
    releaseDate: '2014-09-02',
    developer: 'Maxis',
    publisher: 'Electronic Arts',
    officialUrl: 'https://store.steampowered.com/app/1222670/The_Sims_4/',
    requirements: {
      minimum: 'Windows 10 64-bit, Intel Core i3-3220, 4 GB RAM, Intel HD 4000, 26 GB.',
      recommended: 'Windows 10 64-bit, Intel Core i5 ou superior, 8 GB RAM, GTX 650, 50 GB.'
    }
  }
];

export const featuredGames: Game[] = mockGames.slice(0, 3);
export const freeGames: Game[] = mockGames.filter(g => g.isFree);
export const discountGames: Game[] = mockGames.filter(g => g.originalPrice && g.price < g.originalPrice && !g.isFree);
export const indieBrGames: Game[] = mockGames.filter(g => g.isIndie);
export const lowSpecGames: Game[] = mockGames.filter(g => g.isLowSpec);
export const demoGames: Game[] = mockGames.filter(g => g.hasDemo);
export const newGames: Game[] = mockGames.filter(g => g.isNew);
export const bestGames: Game[] = mockGames.filter(g => g.rating >= 9.0);
