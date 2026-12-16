/* Motor de pixel art: personagens personalizáveis, móveis, cores e ícones */

const Pixel = (() => {
  /* ---------- cores ---------- */
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const paraHex = rgb => '#' + rgb.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const misturar = (a, b, t) => { const x = hex(a), y = hex(b); return paraHex(x.map((v, i) => v + (y[i] - v) * t)); };
  const clarear = (c, t = 0.3) => misturar(c, '#FFFFFF', t);
  const escurecer = (c, t = 0.25) => misturar(c, '#000000', t);

  /* As 10 cores comuns usadas em sofá, TV, rack, roupas e acessórios */
  const CORES = {
    verde: ['Verde', '#3DB56A'], amarelo: ['Amarelo', '#F2C230'], vermelho: ['Vermelho', '#E04848'],
    laranja: ['Laranja', '#F08A2E'], rosa: ['Rosa', '#F28DB2'], roxo: ['Roxo', '#8E5CC8'],
    azul: ['Azul', '#3C8DDE'], marrom: ['Marrom', '#8B5A35'], cinza: ['Cinza', '#9AA0A6'], preto: ['Preto', '#2E2E2E'],
    // cores da lojinha
    turquesa: ['Turquesa', '#2EC4B6'], vinho: ['Vinho', '#8E2846'], lavanda: ['Lavanda', '#B79CE8'],
    coral: ['Coral', '#FF7B6B'], dourado: ['Dourado', '#D9A521'], menta: ['Menta', '#7ED9A8'],
  };
  const EXTRAS = { branco: ['Branco', '#F4F4F4'] };
  const cor = k => (CORES[k] || EXTRAS[k] || CORES.verde)[1];

  const PELES = {
    branco: ['Branca', '#F6D2B8', '#E2AE8C'], pardo: ['Parda', '#D59E6A', '#B57E4C'],
    amarelo: ['Amarela', '#F2D19C', '#D9B277'], negro: ['Negra', '#8A5638', '#6B3F27'],
  };
  const CABELOS = {
    loiro: ['Loiro', '#E2B94F', '#F4D884'], preto: ['Preto', '#2A2124', '#4A3B40'],
    ruivo: ['Ruivo', '#B5481F', '#D8693A'], caramelo: ['Caramelo', '#9A6233', '#C08552'],
    castanho: ['Castanho', '#4E3322', '#6E4B34'],
  };
  const PENTEADOS = { curto: 'Curto', cacheado: 'Cacheado', longo: 'Longo', coque: 'Coque', afro: 'Black power', chanel: 'Chanel', chiquinhas: 'Maria-chiquinha', raspado: 'Raspadinho' };
  const ACESSORIOS = { nenhum: 'Nenhum', presilha: 'Presilha', rabico: 'Rabicó', arco: 'Arco', laco: 'Laço', bone: 'Boné', flor: 'Flor', coroa: 'Coroa', fone: 'Fone de ouvido', gorro: 'Gorro', orelhas: 'Orelhinhas de gato', chapeu: 'Chapéu de palha' };
  const ESTAMPAS = { lisa: 'Lisa', listras: 'Listrada', bolinhas: 'Bolinhas', xadrez: 'Xadrez', coracao: 'Coração', estrela: 'Estrela', raio: 'Raio' };

  /* ---------- desenho ---------- */
  // Grade de caracteres -> retângulos SVG (junta pixels vizinhos da mesma cor)
  function grade(linhas, pal, x0 = 0, y0 = 0, esc = 1) {
    let out = '';
    linhas.forEach((linha, y) => {
      let x = 0;
      while (x < linha.length) {
        const c = linha[x];
        if (c === '.' || !pal[c]) { x++; continue; }
        let w = 1;
        while (linha[x + w] === c) w++;
        out += `<rect x="${x0 + x * esc}" y="${y0 + y * esc}" width="${w * esc}" height="${esc}" fill="${pal[c]}"/>`;
        x += w;
      }
    });
    return out;
  }
  const sobrepor = (base, camada, inicio = 0) => {
    const r = base.slice();
    camada.forEach((l, i) => {
      const y = inicio + i; if (y >= r.length) return;
      r[y] = [...r[y]].map((c, x) => (l[x] === ' ' ? '.' : l[x] && l[x] !== '.' ? l[x] : c)).join('');
    });
    return r;
  };

  /* ---------- personagem (visto de costas), 16 x 28 ---------- */
  const CORPO = [
    '.....OSSSSO.....',
    '...OOOsSSsOOO...',
    '..OTTTTTTTTTTO..',
    '.OTTTTTTTTTTTTO.',
    'OTTOTTTTTTTTOTTO',
    'OTTOTTTTTTTTOTTO',
    'OTTOTTTTTTTTOTTO',
    'OtTOTTTTTTTTOTtO',
    'OSSOttttttttOSSO',
    '.OO.OPPPPPPO.OO.',
    '....OPPPPPPO....',
    '....OPPOOPPO....',
    '....OPPOOPPO....',
    '....OPPOOPPO....',
    '....OKKOOKKO....',
    '....OOOOOOOO....',
  ];
  const CABECAS = {
    curto: [
      '.....OOOOOO.....',
      '...OOHHHHHHOO...',
      '..OHHHhhHHHHHO..',
      '.OHHHhhHHHHHHHO.',
      '.OHHHHHHHHHHHHO.',
      'OHHHHHHHHHHHHHHO',
      'OHHHHHHHHHHHHHHO',
      'OHHHHHHHHHHHHHHO',
      'OSHHHHHHHHHHHHSO',
      'OSHHHHHHHHHHHHSO',
      '.OsHHHHHHHHHHsO.',
      '..OOsSSSSSSsOO..',
    ],
    longo: [
      '.....OOOOOO.....',
      '...OOHHHHHHOO...',
      '..OHHHhhHHHHHO..',
      '.OHHHhhHHHHHHHO.',
      '.OHHHHHHHHHHHHO.',
      'OHHHHHHHHHHHHHHO',
      'OHHHHHHHHHHHHHHO',
      'OHHHHHHHHHHHHHHO',
      'OHHHHHHHHHHHHHHO',
      'OHHHHHHHHHHHHHHO',
      'OHHHhHHHHHHhHHHO',
      'OHHHHHHHHHHHHHHO',
    ],
    cacheado: [
      '....OO.OO.OO....',
      '..OOHHOHHOHHOO..',
      '.OHHhHHHHhHHHHO.',
      'OHHHHHhHHHHHhHHO',
      'OHhHHHHHHhHHHHHO',
      'OHHHHhHHHHHHhHHO',
      'OHHHHHHHhHHHHHHO',
      'OHhHHHHHHHHHhHHO',
      'OHHHHHhHHHHHHHHO',
      'OHHhHHHHHHhHHHHO',
      '.OHHHHhHHHHHHHO.',
      '..OHOHHOHHOHOO..',
    ],
    coque: [
      '.....OOOOOO.....',
      '....OHHhHHHO....',
      '....OHhHHHHO....',
      '...OOOxxxxOOO...',
      '.OOHHHHHHHHHHOO.',
      'OHHHhhHHHHHHHHHO',
      'OHHhhHHHHHHHHHHO',
      'OHHHHHHHHHHHHHHO',
      'OSHHHHHHHHHHHHSO',
      'OSHHHHHHHHHHHHSO',
      '.OsHHHHHHHHHHsO.',
      '..OOsSSSSSSsOO..',
    ],
  };
  CABECAS.afro = [
    '...OOOOOOOOOO...',
    '.OOHHHhHHHHHHOO.',
    'OHHhHHHHHHhHHHHO',
    'OHHHHHhHHHHHHhHO',
    'OHhHHHHHHhHHHHHO',
    'OHHHHhHHHHHHhHHO',
    'OHHHHHHHHHHHHHHO',
    'OHhHHHHHhHHHHHHO',
    'OHHHHHHHHHHHHhHO',
    'OHHHhHHHHHhHHHHO',
    '.OHHHHHHHHHHHHO.',
    '..OOsSSSSSSsOO..',
  ];
  CABECAS.chanel = [
    '.....OOOOOO.....',
    '...OOHHHHHHOO...',
    '..OHHHhhHHHHHO..',
    '.OHHHhhHHHHHHHO.',
    '.OHHHHHHHHHHHHO.',
    'OHHHHHHHHHHHHHHO',
    'OHHHHHHHHHHHHHHO',
    'OHHHHHHHHHHHHHHO',
    'OHHHHHHHHHHHHHHO',
    'OhhhhhhhhhhhhhhO',
    '.OOOOOOOOOOOOOO.',
    '....OsSSSSsO....',
  ];
  CABECAS.chiquinhas = [
    '.....OOOOOO.....',
    '...OOHHHHHHOO...',
    '..OHHHhhHHHHHO..',
    '.OHHHhhHHHHHHHO.',
    '.OHHHHHHHHHHHHO.',
    'OHHHHHHHHHHHHHHO',
    'OHHHHHHHHHHHHHHO',
    'XXHHHHHHHHHHHHXX',
    'XXHHHHHHHHHHHHXX',
    'OHHHHHHHHHHHHHHO',
    '.OsHHHHHHHHHHsO.',
    '..OOsSSSSSSsOO..',
  ];
  // raspadinho: o curto com textura de cabelo bem baixinho
  const xadrezCabelo = l => l.map((linha, y) => [...linha].map((c, x) => (c === 'H' && (x + y) % 2 ? 'h' : c)).join(''));
  CABECAS.raspado = xadrezCabelo(CABECAS.curto);

  // Cabelo que cai pelas costas (linhas a partir da 12)
  const CAIMENTO = {
    longo: [
      '..OHHHHHHHHHHO..',
      '..OHHHHHHHHHHO..',
      '..OHHHHHHHHHHO..',
      '...OHHHHHHHHO...',
      '...OHHhHHhHHO...',
      '...OHHHHHHHHO...',
      '....OHHHHHHO....',
      '.....OOOOOO.....',
    ],
    cacheado: [
      '..OHHO....OHHO..',
      '..OOO......OOO..',
    ],
    afro: [
      '.OHHO......OHHO.',
      '..OO........OO..',
    ],
    chiquinhas: [
      'OHHO........OHHO',
      'OHhO........OhHO',
      'OHHO........OHHO',
      'OHhO........OhHO',
      '.OO..........OO.',
    ],
  };
  const ENFEITES = {
    presilha: { inicio: 2, l: ['..........OXXO..', '..........OxXO..', '...........OO...'] },
    arco: { inicio: 2, l: ['.OOOOOOOOOOOOOO.', 'OXXXXXXXXXXXXXXO', 'OxxxxxxxxxxxxxxO'] },
    laco: { inicio: 0, l: ['.........OO.OO..', '........OXXOXXO.', '........OXxXxXO.', '.........OO.OO..'] },
    bone: { inicio: 0, l: ['.....OOOOOO.....', '...OOXXXXXXOO...', '..OXXXXXXXXXXO..', '.OXXXXXxXXXXXXO.', '.OXXXXXXXXXXXXO.', 'OxxxxxxxxxxxxxxO', 'OOOOOOOOOOOOOOOO'] },
    flor: { inicio: 1, l: ['...OXO..........', '..OXYXO.........', '...OXO..........'] },
    rabico: { inicio: 8, l: ['......OXXO......', '......OxxO......', '......OHHO......', '......OHHO......', '......OHhO......', '......OHHO......', '.......OO.......'] },
    coroa: { inicio: 0, l: ['...OYO.YY.OYO...', '...OYYOYYOYYO...', '...OYRYYYYRYO...', '...OOOOOOOOOO...'] },
    fone: { inicio: 0, l: ['....OOOOOOOO....', '...OXXXXXXXXO...', '..OXO......OXO..', '..OXO......OXO..', '.OXO........OXO.', 'OXXO........OXXO', 'OXXO........OXXO', 'OXXO........OXXO', '.OO..........OO.'] },
    gorro: { inicio: 0, l: ['......OWWO......', '....OOOWWOOO....', '...OXXXXXXXXO...', '..OXXxXXxXXxXO..', '.OXXXXXXXXXXXXO.', '.OxxxxxxxxxxxxO.'] },
    orelhas: { inicio: 0, l: ['..OO........OO..', '..OXO......OXO..', '..OXBO....OBXO..', '...OOOOOOOOOO...'] },
    chapeu: { inicio: 0, l: ['....OOOOOOOO....', '...OYYYYYYYYO...', '...OXXXXXXXXO...', 'OOOOYYYYYYYYOOOO', 'OYYYYYYYYYYYYYYO', '.OOOOOOOOOOOOOO.'] },
  };

  // Cabeça de perfil, virada para a direita (a esquerda é o espelho): cabelo atrás,
  // uma orelha no meio (s), olho, bochecha rosada (B), nariz e boca (R)
  const PERFIL = {
    curto: [
      '....OOOOOO......',
      '..OOHHHHHHOO....',
      '.OHHHhhHHHHHO...',
      'OHHHhhHHHHHHHO..',
      'OHHHHHHHHHHSSO..',
      'OHHHHHHHSSSSSSO.',
      'OHHHHHsSSSSOSSO.',
      'OHHHHsssSSSSSSSO',
      '.OHHHHsSSSBBSSO.',
      '..OHHHSSSSSSRO..',
      '...OOHSSSSSSO...',
      '.....OOsSSOO....',
    ],
    longo: [
      '....OOOOOO......',
      '..OOHHHHHHOO....',
      '.OHHHhhHHHHHO...',
      'OHHHhhHHHHHHHO..',
      'OHHHHHHHHHHSSO..',
      'OHHHHHHHHSSSSSO.',
      'OHHHHHHHsSSOSSO.',
      'OHHHHHHsssSSSSSO',
      'OHHHHHHHsSBBSSO.',
      'OHHHHHHHSSSSRO..',
      'OHHHHHHHSSSSO...',
      'OHHHHHHHOsSOO...',
    ],
    cacheado: [
      '...OO.OO.OO.....',
      '.OOHHOHHOHHOO...',
      'OHHhHHHHhHHHHO..',
      'OHHHHHhHHHHHHHO.',
      'OHhHHHHHhHHSSSO.',
      'OHHHHhHHHSSSSSO.',
      'OHHHHHHsSSSOSSO.',
      'OHhHHHsssSSSSSSO',
      'OHHHHHHsSSBBSSO.',
      'OHHhHHHSSSSSRO..',
      '.OHHHHHSSSSSO...',
      '..OHOHHOsSOO....',
    ],
    coque: [
      '..OOOO..........',
      '.OHhHHO.........',
      '.OHHHHOOOOOO....',
      '..OxxOHHHHHHOO..',
      '.OHHHhhHHHHHHO..',
      'OHHHHHHHHHSSSSO.',
      'OHHHHHsSSSSOSSO.',
      'OHHHHsssSSSSSSSO',
      'OHHHHHsSSSBBSSO.',
      '.OHHHHSSSSSSRO..',
      '..OOOHSSSSSSO...',
      '.....OOsSSOO....',
    ],
  };
  PERFIL.afro = [
    '..OOOOOOOO......',
    '.OHHhHHHHHOO....',
    'OHHHHHHhHHHHO...',
    'OHhHHHHHHHHHHO..',
    'OHHHHhHHHHHSSO..',
    'OHHHHHHHHSSSSSO.',
    'OHhHHHsSSSSOSSO.',
    'OHHHHsssSSSSSSSO',
    'OHHhHHsSSSBBSSO.',
    '.OHHHHSSSSSSRO..',
    '..OOOHSSSSSSO...',
    '.....OOsSSOO....',
  ];
  PERFIL.chanel = [
    '....OOOOOO......',
    '..OOHHHHHHOO....',
    '.OHHHhhHHHHHO...',
    'OHHHhhHHHHHHHO..',
    'OHHHHHHHHHHHHO..',
    'OHHHHHHHHSSSSSO.',
    'OHHHHHHsSSSOSSO.',
    'OHHHHHsssSSSSSSO',
    'OHHHHHHsSSBBSSO.',
    'OhhhhhhSSSSSRO..',
    '.OOOOOOSSSSSO...',
    '.....OOsSSOO....',
  ];
  PERFIL.chiquinhas = PERFIL.curto.map((l, y) => (y === 6 || y === 7 ? 'XX' + l.slice(2) : l));
  PERFIL.raspado = xadrezCabelo(PERFIL.curto);
  const CAIMENTO_PERFIL = {
    longo: ['OHHHHHHO........', 'OHHHHHHO........', '.OHHHHHO........', '.OHHHhHO........', '..OHHHO.........', '...OOO..........'],
    chiquinhas: ['OHHO', 'OHhO', 'OHHO', 'OHhO', '.OO.'],
  };
  // enfeites que mudam de lugar quando a cabeça vira
  const ENFEITES_PERFIL = {
    rabico: { inicio: 4, l: ['OXXO', 'OxxO', 'OHHO', 'OHHO', 'OHhO', '.OO.'] },
    bone: { inicio: 0, l: ['....OOOOOO......', '..OOXXXXXXOO....', '.OXXXXXxXXXXO...', 'OXXXXXXXXXXXXOO.', 'OxxxxxxxxxxxxxxO'] },
    flor: { inicio: 2, l: ['.OXO', 'OXYXO', '.OXO'] },
    presilha: { inicio: 2, l: ['....OXXO', '....OxXO', '.....OO.'] },
    fone: { inicio: 0, l: ['....OOOOOO', '...OXXXXXXO', '...OXO', '...OXO', '..OXXXO', '..OXXXO', '..OXXXO', '...OOO'] },
    gorro: { inicio: 0, l: ['.....OWWO', '...OOOWWOOO', '..OXXXXXXXXO', '.OXXxXXxXXXXO', 'OXXXXXXXXXXXXO', 'OxxxxxxxxxxxxO'] },
  };
  const espelhar = l => [...l].reverse().join('');

  // Poses: passos da caminhada (pernas alternadas) e braço esquerdo livre para segurar o regador
  const POSES = {
    passoA: { inicio: 25, l: ['....OKKOOPPO....', '....OOOOOKKO....', '........OOOO....'] },
    passoB: { inicio: 25, l: ['....OPPOOKKO....', '....OKKOOOOO....', '....OOOO........'] },
    regar: { inicio: 16, l: ['   O', '   O', '   O', '   O', '   O', '    '] },
  };

  function personagem(cfg = {}, rosto = null, pose = null) {
    const p = { pele: 'branco', cabelo: 'castanho', penteado: 'curto', acessorio: 'nenhum', roupa: 'amarelo', corAcessorio: 'vermelho', ...cfg };
    const pele = PELES[p.pele] || PELES.branco, cab = CABELOS[p.cabelo] || CABELOS.castanho;
    const cabeca = rosto ? (PERFIL[p.penteado] || PERFIL.curto) : (CABECAS[p.penteado] || CABECAS.curto);
    let linhas = [...cabeca, ...CORPO];
    const cai = rosto ? CAIMENTO_PERFIL[p.penteado] : CAIMENTO[p.penteado];
    if (cai) linhas = sobrepor(linhas, cai, 12);
    const enf = rosto ? (ENFEITES_PERFIL[p.acessorio] || ENFEITES[p.acessorio]) : ENFEITES[p.acessorio];
    if (enf) linhas = sobrepor(linhas, enf.l, enf.inicio);
    if (POSES[pose]) linhas = sobrepor(linhas, POSES[pose].l, POSES[pose].inicio);
    if (p.estampa && ESTAMPA[p.estampa]) linhas = estampar(linhas, p.estampa);
    if (rosto === 'esq') linhas = linhas.map(espelhar);
    const roupa = cor(p.roupa), acc = cor(p.corAcessorio);
    const pal = {
      O: '#1E1E1E', H: cab[1], h: cab[2], S: pele[1], s: pele[2], T: roupa, t: escurecer(roupa, 0.2),
      P: '#34407A', K: '#1E1E1E', X: acc, x: escurecer(acc, 0.25), Y: '#FFD23F', W: '#FFFFFF',
      R: '#D9536F',
    };
    pal.B = '#FF9AB0';
    const claro = hex(roupa).reduce((a, v) => a + v, 0) > 560;
    pal.E = p.estampa === 'coracao' ? (['rosa', 'vermelho', 'coral'].includes(p.roupa) ? '#FFFFFF' : '#FF5C85')
      : p.estampa === 'estrela' || p.estampa === 'raio' ? (['amarelo', 'dourado'].includes(p.roupa) ? '#FFFFFF' : '#FFD23F')
      : claro ? escurecer(roupa, 0.3) : clarear(roupa, 0.6);
    if (p.penteado === 'coque' && !enf) pal.x = escurecer(cab[1], 0.3);
    return { linhas, pal };
  }
  /* Estampas: trocam os pixels da camiseta (T) por E seguindo um desenho */
  const DESENHO = (l, y0, x0) => (x, y) => { const r = l[y - y0]; return !!r && r[x - x0] === 'E'; };
  const ESTAMPA = {
    listras: (x, y) => y % 2 === 0,
    bolinhas: (x, y) => y % 2 === 1 && (x + (y % 4 === 1 ? 0 : 2)) % 4 === 1,
    xadrez: (x, y) => ((x >> 1) + (y >> 1)) % 2 === 0,
    coracao: DESENHO(['.EE.EE.', 'EEEEEEE', '.EEEEE.', '..EEE..', '...E...'], 15, 4),
    estrela: DESENHO(['..E..', '.EEE.', 'EEEEE', '.EEE.', '.E.E.'], 15, 5),
    raio: DESENHO(['...EE', '..EE.', '.EEEE', '..EE.', '.EE..'], 14, 5),
  };
  const estampar = (linhas, k) => linhas.map((l, y) => (y < 13 ? l : [...l].map((c, x) => (c === 'T' && ESTAMPA[k](x, y) ? 'E' : c)).join('')));

  const desenharPersonagem = (cfg, x = 0, y = 0, rosto = null, pose = null) => { const s = personagem(cfg, rosto, pose); return grade(s.linhas, s.pal, x, y); };

  /* Boneco com quadros de animação: parado e dois passos (o CSS alterna quando está andando) */
  const atorSVG = (cfg, rosto = null) =>
    `<g class="fr parado">${desenharPersonagem(cfg, 0, 0, rosto)}</g>`
    + `<g class="fr pa">${desenharPersonagem(cfg, 0, 0, rosto, 'passoA')}</g>`
    + `<g class="fr pb">${desenharPersonagem(cfg, 0, 0, rosto, 'passoB')}</g>`;

  /* Braço esquerdo levantado segurando o regador (desenhado fora do corpo, gira a partir do ombro) */
  function bracoRegador(cfg = {}) {
    const roupa = cor(cfg.roupa || 'amarelo'), pele = (PELES[cfg.pele] || PELES.branco)[1], O = '#1E1E1E';
    return regador(-11, 9)
      + rect(-3, 13, 5, 3, O) + rect(-2, 14, 4, 1, roupa)
      + rect(-5, 12, 3, 3, O) + rect(-4, 13, 1, 1, pele);
  }

  /* Regador (bico para a esquerda) */
  const REGADOR = [
    '.....OOO.',
    'O...OO.OO',
    'ObOOOBBBO',
    '.ObbBBBBO',
    '..OOOOOOO',
  ];
  const regador = (x, y) => grade(REGADOR, { O: '#1E1E1E', B: '#3C8DDE', b: '#7CC4FF' }, x, y);

  /* Cores de parede (tons pastel) e pisos */
  const PAREDES = {
    menta: ['Menta', '#E5F6EB'], creme: ['Creme', '#FFF4D6'], rosa: ['Rosa', '#FDE4EC'], azul: ['Azul-céu', '#E1EFFB'],
    lilas: ['Lilás', '#EEE6F8'], amarelo: ['Amarelo', '#FFF3BF'], pessego: ['Pêssego', '#FFE3D1'], salvia: ['Sálvia', '#DCE8D2'],
    cinza: ['Cinza', '#E9EAEE'], branco: ['Branco', '#FAFAFA'],
    // da lojinha
    verdeagua: ['Verde-água', '#CFF3EC'], terracota: ['Terracota', '#EDBFA6'], noite: ['Azul-noite', '#3B4370'], grafite: ['Grafite', '#5A5F66'],
  };
  const PISOS = {
    claro: ['Madeira clara', '#E9C77A', '#D9B25E'], mel: ['Madeira mel', '#F6D77A', '#E6C155'], escuro: ['Madeira escura', '#A8703F', '#8E5C31'],
    cinza: ['Cimento', '#C9CCD1', '#B3B7BD'], carpete: ['Carpete verde', '#9BD9B0', '#86C79C'],
    // da lojinha (o 4º valor é o desenho do piso)
    ladrilho: ['Ladrilho xadrez', '#F4F4F4', '#2E2E2E', 'xadrez'], taco: ['Taco', '#C98D52', '#A86F3A', 'taco'],
    marmore: ['Mármore', '#F1EFEA', '#C9C4BA', 'marmore'], azulejo: ['Azulejo azul', '#D6EBF9', '#9CC6E8', 'grade'],
  };
  /* Desenha o piso numa área (sala e escritório usam o mesmo) */
  function desenharPiso(r, k, x0, y0, w, h) {
    const p = PISOS[k] || PISOS.mel, est = p[3];
    r.push(rect(x0, y0, w, h, p[1]));
    if (est === 'xadrez') { for (let y = 0; y < h; y += 6) for (let x = ((y / 6) % 2) * 6; x < w; x += 12) r.push(rect(x0 + x, y0 + y, Math.min(6, w - x), Math.min(6, h - y), p[2])); }
    else if (est === 'taco') { for (let y = 0; y < h; y += 4) for (let x = (y / 4 % 2) * 4; x < w; x += 8) r.push(rect(x0 + x, y0 + y, 1, 4, p[2]), rect(x0 + x + 1, y0 + y + 3, 7, 1, p[2])); }
    else if (est === 'marmore') { for (let i = 0; i < 14; i++) { const x = (i * 37) % w, y = (i * 11) % h; r.push(rect(x0 + x, y0 + y, 3, 1, p[2]), rect(x0 + x + 3, y0 + y + 1, 2, 1, p[2])); } for (let x = 0; x < w; x += 20) r.push(rect(x0 + x, y0, 1, h, clarear(p[2], 0.4))); }
    else if (est === 'grade') { for (let y = 0; y < h; y += 5) r.push(rect(x0, y0 + y, w, 1, p[2])); for (let x = 0; x < w; x += 5) r.push(rect(x0 + x, y0, 1, h, p[2])); }
    else { for (let y = 5; y < h; y += 6) r.push(rect(x0, y0 + y, w, 1, p[2])); for (let i = 0; i < Math.round(w / 20); i++) r.push(rect(x0 + (i * 23 + (i % 2) * 9) % w, y0 + (i % 5) * 6, 1, 5, p[2])); }
  }
  const parede = k => (PAREDES[k] || PAREDES.menta)[1];

  /* ---------- caixas ---------- */
  function caixa(r, x, y, w, h, borda, fill, raio = 2) {
    if (raio <= 0) { r.push(rect(x, y, w, h, borda), rect(x + 1, y + 1, w - 2, h - 2, fill)); return; }
    for (let i = 0; i < raio + 1; i++) r.push(rect(x + raio - i, y + i, w - 2 * (raio - i), h - 2 * i, borda));
    for (let i = 0; i < raio; i++) r.push(rect(x + raio - i, y + 1 + i, w - 2 * (raio - i), h - 2 - 2 * i, fill));
  }
  const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;

  /* ---------- sofá (encosto y 66–99) ---------- */
  const SOFAS = { quadrado: 'Quadrado', arredondado: 'Arredondado', ondulado: 'Ondulado', capitone: 'Capitonê' };
  function sofa(estilo, corK) {
    const r = [], c = cor(corK), cl = clarear(c, 0.25), ce = escurecer(c, 0.2), cb = escurecer(c, 0.12), O = '#1E1E1E';
    r.push(rect(14, 97, 132, 3, 'rgba(0,0,0,.18)'));
    const raio = estilo === 'quadrado' ? 0 : estilo === 'ondulado' ? 2 : 3;
    if (estilo === 'capitone') {
      // braços enrolados e encosto com botões em losango
      [11, 132].forEach(x => { caixa(r, x, 68, 17, 31, O, cb, 5); r.push(rect(x + 3, 70, 11, 3, cl), rect(x + 4, 74, 9, 1, ce)); });
      caixa(r, 23, 64, 114, 35, O, c, 3);
      r.push(rect(25, 65, 110, 2, cl));
      for (let y = 70, i = 0; y < 96; y += 6, i++) for (let x = 30 + (i % 2) * 7; x < 132; x += 14) r.push(rect(x, y, 2, 2, ce), rect(x - 2, y - 2, 1, 1, cb), rect(x + 3, y - 2, 1, 1, cb));
      r.push(rect(20, 98, 4, 2, O), rect(136, 98, 4, 2, O));
      return r.join('');
    }
    caixa(r, 13, 71, 15, 28, O, cb, raio); r.push(rect(15, 73, 11, 2, cl));
    caixa(r, 132, 71, 15, 28, O, cb, raio); r.push(rect(134, 73, 11, 2, cl));
    if (estilo === 'ondulado') {
      // três almofadas arredondadas formando ondas no topo
      [[23, 40], [61, 38], [97, 40]].forEach(([x, w]) => { caixa(r, x, 64, w, 16, O, c, 4); r.push(rect(x + 4, 65, w - 8, 2, cl)); });
      r.push(rect(23, 72, 114, 27, O)); r.push(rect(24, 72, 112, 26, c));
      r.push(rect(61, 66, 1, 31, ce)); r.push(rect(98, 66, 1, 31, ce));
    } else {
      caixa(r, 23, 66, 114, 33, O, c, raio);
      r.push(rect(25, 67, 110, 3, cl));
      r.push(rect(52, 71, 1, 26, ce)); r.push(rect(108, 71, 1, 26, ce));
      if (estilo !== 'quadrado') [38, 66, 94, 122].forEach(x => r.push(rect(x, 82, 2, 2, ce)));
    }
    r.push(rect(20, 98, 4, 2, O), rect(136, 98, 4, 2, O));
    return r.join('');
  }

  /* ---------- TV: devolve o desenho e a área da tela ---------- */
  const TVS = { tubo: 'De tubo', plana: 'Tela plana', projetor: 'Projetor' };
  function tv(estilo, corK) {
    const r = [], c = cor(corK), O = '#1E1E1E', ce = escurecer(c, 0.25);
    if (estilo === 'projetor') {
      // telão que desce do teto + projetor em cima do rack
      r.push(rect(33, 3, 94, 4, O), rect(34, 4, 92, 2, c), rect(31, 4, 2, 2, O), rect(127, 4, 2, 2, O));
      r.push(rect(36, 7, 88, 43, O), rect(37, 7, 86, 42, '#F3F7FF'));
      r.push(rect(37, 48, 86, 1, '#D5DEEE'), rect(78, 50, 4, 2, O), rect(79, 52, 2, 1, '#FFD23F'));
      caixa(r, 70, 45, 20, 8, O, c, 1); r.push(rect(72, 46, 16, 1, clarear(c, 0.3)));
      r.push(rect(78, 47, 4, 4, O), rect(79, 48, 2, 2, '#BFE6FF'), rect(86, 48, 2, 1, '#7CFFB0'));
      return { svg: r.join(''), tela: { x: 39, y: 9, w: 82, h: 38 } };
    }
    if (estilo === 'plana') {
      caixa(r, 36, 9, 88, 42, O, O, 1);
      r.push(rect(38, 11, 84, 38, '#0E2A1A'));
      r.push(rect(36, 49, 88, 2, c));
      r.push(rect(76, 51, 8, 2, O), rect(70, 52, 20, 1, c));
      r.push(rect(118, 49, 2, 1, '#7CFFB0'));
      return { svg: r.join(''), tela: { x: 38, y: 11, w: 84, h: 38 } };
    }
    // TV de tubo com antena e painel de botões
    for (let i = 0; i < 8; i++) { r.push(rect(70 - i, 8 - i, 1, 1, O), rect(86 + i, 8 - i, 1, 1, O)); }
    r.push(rect(61, 0, 2, 2, '#FFD23F'), rect(93, 0, 2, 2, '#FFD23F'));
    caixa(r, 38, 8, 84, 44, O, c, 3);
    r.push(rect(40, 10, 80, 2, clarear(c, 0.3)));
    caixa(r, 41, 11, 64, 38, O, '#0E2A1A', 3);
    r.push(rect(107, 14, 12, 34, ce));
    caixa(r, 109, 16, 8, 8, O, '#FFD23F', 2); r.push(rect(112, 17, 2, 3, O));
    caixa(r, 109, 26, 8, 8, O, '#FFFFFF', 2); r.push(rect(110, 29, 3, 2, O));
    for (let y = 37; y < 47; y += 2) r.push(rect(109, y, 8, 1, O));
    r.push(rect(50, 52, 4, 2, O), rect(106, 52, 4, 2, O));
    return { svg: r.join(''), tela: { x: 43, y: 13, w: 60, h: 34 } };
  }

  /* ---------- rack (y 52–68) ---------- */
  const RACKS = { madeira: 'Madeira', quadrado: 'Quadrado', redondo: 'Redondo', vintage: 'Vintage' };
  function rack(estilo, corK) {
    const r = [], c = cor(corK), ce = escurecer(c, 0.22), cl = clarear(c, 0.2), O = '#1E1E1E';
    if (estilo === 'vintage') {
      // pés palito inclinados e três gavetas com puxador redondo
      r.push(rect(45, 63, 2, 3, O), rect(44, 66, 2, 3, O), rect(113, 63, 2, 3, O), rect(114, 66, 2, 3, O));
      caixa(r, 42, 51, 76, 13, O, c, 2);
      r.push(rect(44, 52, 72, 2, cl));
      [[45, 22], [69, 22], [93, 22]].forEach(([x, w]) => { r.push(rect(x, 55, w, 7, O), rect(x + 1, 56, w - 2, 5, ce), rect(x + w / 2 - 1, 57, 2, 2, '#FFD23F')); });
      return r.join('');
    }
    if (estilo === 'madeira') {
      caixa(r, 42, 53, 76, 14, O, c, 1);
      for (let y = 56; y < 66; y += 3) r.push(rect(44, y, 72, 1, ce));
      [[46, 32], [82, 32]].forEach(([x, w]) => { r.push(rect(x, 57, w, 7, O), rect(x + 1, 58, w - 2, 5, cl), rect(x + w / 2 - 2, 60, 4, 1, O)); });
      r.push(rect(45, 67, 3, 2, O), rect(112, 67, 3, 2, O));
    } else if (estilo === 'redondo') {
      caixa(r, 42, 52, 76, 14, O, c, 5);
      r.push(rect(48, 53, 64, 2, cl));
      [62, 80, 98].forEach(x => { r.push(rect(x - 1, 58, 4, 4, O), rect(x, 59, 2, 2, '#FFD23F')); });
      r.push(rect(48, 66, 2, 3, O), rect(110, 66, 2, 3, O));
    } else {
      caixa(r, 42, 52, 76, 16, O, c, 0);
      r.push(rect(43, 53, 74, 2, cl));
      [67, 92].forEach(x => r.push(rect(x, 55, 1, 12, O)));
      [[55, 59], [79, 59], [104, 59]].forEach(([x, y]) => r.push(rect(x, y, 3, 1, O)));
    }
    return r.join('');
  }

  /* ---------- ícones pixelados da barra de cima (12 x 12) ---------- */
  const ICONES = {
    inicio: ['.....OO.....', '....OYYO....', '...OYYYYO...', '..OYYYYYYO..', '.OYYYYYYYYO.', 'OOOOOOOOOOOO', '.OWWWWWWWWO.', '.OWGGWWOOWO.', '.OWGGWWOROO.', '.OWWWWWOROO.', '.OWWWWWOROO.', '.OOOOOOOOOO.'],
    tarefas: ['.........OO.', '........ORO.', '.......ORO..', '......ORO...', '.....ORO....', '....OKO.....', '..OOKKOO....', '.OYYYYYYO...', 'OYYOYYOYO...', 'OYOYYOYYO...', 'OYYOYYOYO...', '.OOOOOOO....'],
    mercado: ['OO..........', '.O..........', '.OOOOOOOOOOO', '.OGGGGGGGGO.', '.OGRRGGYYGO.', '.OGRRGGYYGO.', '..OGGGGGGO..', '..OOOOOOOO..', '...O....O...', '..OOO..OOO..', '..OKO..OKO..', '..OOO..OOO..'],
    sonhos: ['.....OO.....', '.....OY.....', '....OYYO....', 'OOOOOYYOOOOO', 'OYYYYYYYYYYO', '.OYYYYYYYYO.', '..OYYYYYYO..', '..OYYYYYYO..', '.OYYYOOYYYO.', '.OYYO..OYYO.', 'OYOO....OOYO', 'OO........OO'],
    financas: ['.........OOO', '........OYYO', '........OYYO', '....OOO.OYYO', '....OGGOOYYO', '....OGGOOYYO', 'OOO.OGGOOYYO', 'ORROOGGOOYYO', 'ORROOGGOOYYO', 'ORROOGGOOYYO', 'ORROOGGOOYYO', 'OOOOOOOOOOOO'],
    contas: ['OOOOOOOOOOOO', 'OGGGGGGGGGGO', 'OGOOGGGGOOGO', 'OGOGGOOGGOGO', 'OGGGOYYOGGGO', 'OGGGOYYOGGGO', 'OGOGGOOGGOGO', 'OGOOGGGGOOGO', 'OGGGGGGGGGGO', 'OOOOOOOOOOOO', '............', '............'],
    agenda: ['..O....O....', 'OOOOOOOOOOOO', 'ORRRRRRRRRRO', 'ORRRRRRRRRRO', 'OOOOOOOOOOOO', 'OWWWWWWWWWWO', 'OWOOWWOOWWWO', 'OWOOWWOOWWWO', 'OWWWWWWWWWWO', 'OWOOWWGGWWWO', 'OWOOWWGGWWWO', 'OOOOOOOOOOOO'],
    relax: ['............', '..OOOOOOOO..', '.OKKKKKKKKO.', 'OKKOKKKKYKKO', 'OKOOOKKKKKRO', 'OKKOKKKKGKKO', 'OKKKKKKKKKKO', 'OKKOOOOOOKKO', '.OOO....OOO.', '............', '............', '............'],
    config: ['....OOOO....', '..O.OWWO.O..', '.OWOWWWWOWO.', '..OWWOOWWO..', 'OOWWO..OWWOO', 'OWWO....OWWO', 'OWWO....OWWO', 'OOWWO..OWWOO', '..OWWOOWWO..', '.OWOWWWWOWO.', '..O.OWWO.O..', '....OOOO....'],
    coracao: ['............', '.OOO...OOO..', 'OPPPO.OPPPO.', 'OPWPPOPPPPO.', 'OPPPPPPPPPO.', 'OPPPPPPPPPO.', '.OPPPPPPPO..', '..OPPPPPO...', '...OPPPO....', '....OPO.....', '.....O......', '............'],
    pincel: ['.........OO.', '........OYYO', '.......OYYO.', '......OYYO..', '.....OKKO...', '....OKKO....', '...OOOO.....', '..ORRO......', '.ORRRO......', 'ORRRO.......', 'ORRO........', 'OO..........'],
  };
  const PAL_ICONE = { O: '#1E1E1E', Y: '#FFD23F', W: '#FFFFFF', G: '#3DB56A', R: '#E04848', K: '#6B6B6B', P: '#FF6B8B' };
  const icone = (nome, classe = 'pix-icone') =>
    `<svg class="${classe}" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${grade(ICONES[nome], PAL_ICONE)}</svg>`;

  return {
    grade, sobrepor, personagem, desenharPersonagem, caixa, rect, sofa, tv, rack, icone,
    regador, PAREDES, PISOS, parede, atorSVG, bracoRegador, desenharPiso, ESTAMPAS,
    CORES, PELES, CABELOS, PENTEADOS, ACESSORIOS, SOFAS, TVS, RACKS, cor, clarear, escurecer, misturar, hex,
  };
})();
