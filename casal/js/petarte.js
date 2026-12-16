/* Desenho do pet em pixel art (cachorro, gato ou hamster), montado por partes:
   cada raça escolhe orelha, pelo, focinho, cauda, marcas e cores. Grade 24 x 26. */

const PetArte = (() => {
  const W = 24, H = 26;
  const ESPECIES = { cachorro: '🐶 Cachorro', gato: '🐱 Gato', hamster: '🐹 Hamster' };

  /* Pelagem: A base, M focinho, C peito/barriga, D marcas, E orelha, R íris, P patas */
  const pel = (n, A, extra = {}) => ({ n, A, ...extra });
  const RACAS = {
    cachorro: {
      srd: { nome: 'Vira-lata (SRD)', orelha: 'semi', cauda: 'enrolada', pel: [pel('Caramelo', '#D9963F', { E: '#B8762A' }), pel('Pretinho', '#2F2A2A', { M: '#6B5A50', C: '#F4F4F4', padrao: 'peito' }), pel('Malhado', '#F4F1EA', { D: '#7A4A22', padrao: 'manchas' }), pel('Branquinho', '#F7F3EE', { E: '#E4D3BC' })] },
      shihtzu: { nome: 'Shih Tzu', orelha: 'pelo', pelo: 'fofo', cauda: 'fofa', padrao: 'bicolor', pel: [pel('Branco e dourado', '#FFFFFF', { D: '#D9A35B' }), pel('Branco e preto', '#FFFFFF', { D: '#3A3434' })] },
      golden: { nome: 'Golden Retriever', orelha: 'caida', pelo: 'fofo', cauda: 'fofa', pel: [pel('Dourado', '#E0A54A', { E: '#C98A33' }), pel('Creme', '#F0D29C')] },
      labrador: { nome: 'Labrador', orelha: 'caida', cauda: 'longa', pel: [pel('Amarelo', '#EBC57F'), pel('Chocolate', '#6B4226'), pel('Preto', '#2E2A2A', { M: '#4A4242' })] },
      poodle: { nome: 'Poodle', orelha: 'pelo', pelo: 'cacheado', topete: true, cauda: 'pompom', pel: [pel('Branco', '#F7F3EE'), pel('Damasco', '#F0B97A'), pel('Preto', '#2E2A2A', { M: '#3E3838' })] },
      spitz: { nome: 'Spitz Alemão (Lulu)', orelha: 'pequena', pelo: 'fofo', cauda: 'fofa', pel: [pel('Laranja', '#F0A043'), pel('Creme', '#F3DDB0'), pel('Branco', '#FAFAFA')] },
      yorkshire: { nome: 'Yorkshire', orelha: 'pe', pelo: 'fofo', cauda: 'curta', padrao: 'yorkie', pel: [pel('Clássico', '#D4A15A', { D: '#5B6B7A' })] },
      bulldog: { nome: 'Buldogue Francês', orelha: 'morcego', focinho: 'curto', cauda: 'curta', padrao: 'mascara', pel: [pel('Fulvo', '#E2C08F', { D: '#3A302A' }), pel('Creme', '#F3E3C3', { D: '#6B5A50' }), pel('Tigrado', '#5A4636', { D: '#2A211C', M: '#6E5846' })] },
      dachshund: { nome: 'Dachshund (Salsicha)', orelha: 'caida', corpo: 'longo', cauda: 'longa', pel: [pel('Vermelho', '#B5562A'), pel('Preto e castanho', '#2E2A2A', { M: '#C07A3A', padrao: 'rott' })] },
      collie: { nome: 'Border Collie', orelha: 'semi', pelo: 'fofo', cauda: 'fofa', padrao: 'collie', pel: [pel('Preto e branco', '#2E2A2A', { C: '#FAFAFA' }), pel('Chocolate e branco', '#6B4226', { C: '#FAFAFA' })] },
      pug: { nome: 'Pug', orelha: 'dobrada', focinho: 'curto', cauda: 'enrolada', padrao: 'mascara', pel: [pel('Abricó', '#E8C894', { D: '#2E2A2A' }), pel('Preto', '#2E2A2A', { D: '#1A1717', M: '#3E3838' })] },
      husky: { nome: 'Husky Siberiano', orelha: 'pe', pelo: 'fofo', cauda: 'fofa', padrao: 'husky', pel: [pel('Cinza e branco', '#FAFAFA', { D: '#7D8794', R: '#4AA3E8' }), pel('Preto e branco', '#FAFAFA', { D: '#3A3A40', R: '#4AA3E8' }), pel('Vermelho e branco', '#FAFAFA', { D: '#B5683A', R: '#7A4A22' })] },
      beagle: { nome: 'Beagle', orelha: 'caida', cauda: 'longa', padrao: 'beagle', pel: [pel('Tricolor', '#C98A45', { D: '#2E2A2A', C: '#FAFAFA', E: '#9A6233' })] },
      pinscher: { nome: 'Pinscher', orelha: 'grande', cauda: 'curta', corpo: 'pequeno', padrao: 'rott', pel: [pel('Preto e castanho', '#2E2A2A', { M: '#C07A3A' }), pel('Vermelho', '#A8502A', { M: '#C46A3A', padrao: '' })] },
      chihuahua: { nome: 'Chihuahua', orelha: 'grande', cauda: 'longa', corpo: 'pequeno', pel: [pel('Fulvo', '#E3B676'), pel('Chocolate', '#6B4226'), pel('Creme', '#F3E3C3')] },
      rottweiler: { nome: 'Rottweiler', orelha: 'caida', cauda: 'curta', padrao: 'rott', pel: [pel('Clássico', '#2A2626', { M: '#B8693A' })] },
      pastor: { nome: 'Pastor Alemão', orelha: 'pe', pelo: 'fofo', cauda: 'fofa', padrao: 'pastor', pel: [pel('Capa preta', '#C9843F', { D: '#2A2626' })] },
      maltes: { nome: 'Maltês', orelha: 'pelo', pelo: 'fofo', cauda: 'fofa', pel: [pel('Branco', '#FFFFFF', { M: '#FFFFFF', E: '#F4EFE8' })] },
      dalmata: { nome: 'Dálmata', orelha: 'caida', cauda: 'longa', padrao: 'manchas', pel: [pel('Clássico', '#FAFAFA', { D: '#2A2626' })] },
    },
    gato: {
      srd: { nome: 'Vira-lata (SRD)', orelha: 'pe', cauda: 'gato', pel: [pel('Laranja tigrado', '#F0A04B', { D: '#C46A24', padrao: 'tigrado' }), pel('Cinza tigrado', '#A7ADB5', { D: '#5F666F', padrao: 'tigrado' }), pel('Frajola', '#2E2A2A', { C: '#FAFAFA', padrao: 'frajola' }), pel('Tricolor', '#FAFAFA', { D: '#F0A04B', Q: '#2E2A2A', padrao: 'tricolor' }), pel('Pretinho', '#2A2626', { M: '#3A3434', R: '#E8C547' }), pel('Branquinho', '#FAFAFA', { R: '#5AA9E6' })] },
      siames: { nome: 'Siamês', orelha: 'pe', cauda: 'gato', padrao: 'ponta', pel: [pel('Seal point', '#F1E3CC', { D: '#4A3426', R: '#4AA3E8' })] },
      persa: { nome: 'Persa', orelha: 'pequena', pelo: 'fofo', focinho: 'curto', cauda: 'gatofofa', pel: [pel('Branco', '#FAFAFA', { R: '#E8902E' }), pel('Cinza', '#A9AFB8', { R: '#E8902E' }), pel('Creme', '#F3DDB0', { R: '#C9842E' })] },
      mainecoon: { nome: 'Maine Coon', orelha: 'tufo', pelo: 'fofo', cauda: 'gatofofa', padrao: 'tigrado', pel: [pel('Marrom tigrado', '#9A6A43', { D: '#4E3322', C: '#E9D8BF' }), pel('Prata', '#C8CCD2', { D: '#5F666F' })] },
      sphynx: { nome: 'Sphynx', orelha: 'grande', pelo: 'nu', cauda: 'gato', padrao: 'rugas', pel: [pel('Rosado', '#EBC3B5', { D: '#C99A8C', M: '#F3D5CB', R: '#7BC043' })] },
      ragdoll: { nome: 'Ragdoll', orelha: 'pe', pelo: 'fofo', cauda: 'gatofofa', padrao: 'ponta', pel: [pel('Seal', '#F4ECDD', { D: '#6B5040', R: '#4AA3E8' }), pel('Azul', '#F2F2F4', { D: '#8794A6', R: '#4AA3E8' })] },
      british: { nome: 'British Shorthair', orelha: 'pequena', cauda: 'gato', pel: [pel('Azul', '#8A97A8', { M: '#9AA6B6', R: '#E8902E' })] },
      bengal: { nome: 'Bengal', orelha: 'pe', cauda: 'gato', padrao: 'manchas', pel: [pel('Dourado', '#E3A94F', { D: '#5A3A1E', R: '#7BC043' })] },
      angora: { nome: 'Angorá', orelha: 'pe', pelo: 'fofo', cauda: 'gatofofa', pel: [pel('Branco', '#FFFFFF', { R: '#4AA3E8', R2: '#E8C547' })] },
      russo: { nome: 'Azul Russo', orelha: 'pe', cauda: 'gato', pel: [pel('Azul', '#7D8B9C', { M: '#8E9BAB', R: '#3DB56A' })] },
      scottish: { nome: 'Scottish Fold', orelha: 'dobrada', cauda: 'gato', padrao: 'tigrado', pel: [pel('Cinza tigrado', '#B3B8BF', { D: '#6B7179', R: '#E8C547' }), pel('Creme', '#F0D6A8', { D: '#D3A86A', R: '#E8902E' })] },
      siberiano: { nome: 'Siberiano', orelha: 'tufo', pelo: 'fofo', cauda: 'gatofofa', padrao: 'tigrado', pel: [pel('Tigrado', '#B08960', { D: '#5A4030', C: '#F4ECDD', R: '#7BC043' })] },
    },
    hamster: {
      sirio: { nome: 'Sírio', pel: [pel('Dourado', '#E8A85A'), pel('Creme', '#F4DDB4'), pel('Panda', '#FAFAFA', { D: '#2E2A2A', padrao: 'panda' })] },
      russo: { nome: 'Anão Russo', padrao: 'listra', pel: [pel('Cinza', '#A2A6AB', { D: '#4E5257' }), pel('Pérola', '#E8E6E1', { D: '#A9A49A' })] },
      roborovski: { nome: 'Roborovski', padrao: 'robo', pel: [pel('Areia', '#DDB98A')] },
      chines: { nome: 'Chinês', padrao: 'listra', orelha: 'grande', pel: [pel('Marrom', '#8C7B6B', { D: '#4A3E33' })] },
      campbell: { nome: 'Campbell', padrao: 'listra', pel: [pel('Agouti', '#B39A7E', { D: '#5A4A3A' })] },
      angora: { nome: 'Sírio Angorá', pelo: 'fofo', pel: [pel('Dourado', '#E8B070'), pel('Chocolate', '#7A5034')] },
    },
  };

  /* Acessórios do pet (vendidos na lojinha) */
  const ACESSORIOS = { nenhum: 'Nenhum', coleira: 'Coleira', laco: 'Lacinho', bandana: 'Bandana', gravata: 'Gravatinha', chapeu: 'Chapéu de festa', oculos: 'Óculos escuros', coroa: 'Coroa' };
  const CORES_ACC = { vermelho: '#E04848', azul: '#3C8DDE', rosa: '#F28DB2', verde: '#3DB56A', amarelo: '#F2C230', roxo: '#8E5CC8' };

  /* ---------- geometria ---------- */
  const grade = () => [...Array(H)].map(() => Array(W).fill('.'));
  const naElipse = (x, y, cx, cy, rx, ry) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
  const elipse = (cx, cy, rx, ry) => { const m = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (naElipse(x, y, cx, cy, rx, ry)) m.push([x, y]); return m; };
  const triangulo = (a, b, c) => {
    const m = [], s = (p, q, r) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const p = [x + 0.5, y + 0.5], d1 = s(p, a, b), d2 = s(p, b, c), d3 = s(p, c, a);
      if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) m.push([x, y]);
    }
    return m;
  };
  const espelho = m => m.map(([x, y]) => [W - 1 - x, y]);
  const juntar = (...ms) => { const k = new Set(), out = []; ms.flat().forEach(([x, y]) => { const id = x + ',' + y; if (!k.has(id) && x >= 0 && y >= 0 && x < W && y < H) { k.add(id); out.push([x, y]); } }); return out; };
  // pelo fofo: tufinhos na borda
  function felpudo(m, freq = 3) {
    const k = new Set(m.map(([x, y]) => x + ',' + y)), extra = [];
    m.forEach(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
      const nx = x + dx, ny = y + dy, id = nx + ',' + ny;
      if (!k.has(id) && (nx * 3 + ny * 5) % freq === 0) { k.add(id); extra.push([nx, ny]); }
    }));
    return juntar(m, extra);
  }

  /* ---------- montagem ---------- */
  function montar(pet, humor = 'neutro', quadro = 0) {
    const esp = RACAS[pet.especie] ? pet.especie : 'cachorro';
    const raca = RACAS[esp][pet.raca] || Object.values(RACAS[esp])[0];
    const pl = raca.pel[pet.pelagem || 0] || raca.pel[0];
    const g = grade(), reg = grade();
    const fofo = raca.pelo === 'fofo', cacheado = raca.pelo === 'cacheado';
    const pinta = (nome, m, ch) => {
      const k = new Set(m.map(([x, y]) => x + ',' + y));
      m.forEach(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || k.has(nx + ',' + ny)) return;
        g[ny][nx] = 'O'; reg[ny][nx] = 'contorno';
      }));
      m.forEach(([x, y]) => { g[y][x] = ch; reg[y][x] = nome; });
    };
    const textura = m => cacheado ? felpudo(m, 2) : fofo ? felpudo(m, 3) : m;
    const abana = quadro % 2;

    let rosto; // posições do rosto
    if (esp === 'hamster') {
      // corpinho redondo: orelhas, bolota e bochechas
      const orelhaR = raca.orelha === 'grande' ? 3 : 2.4;
      pinta('orelha', juntar(elipse(6.5, 7.5, orelhaR, orelhaR), espelho(elipse(6.5, 7.5, orelhaR, orelhaR))), 'E');
      pinta('dentro', juntar(elipse(6.5, 7.8, orelhaR - 1.2, orelhaR - 1.2), espelho(elipse(6.5, 7.8, orelhaR - 1.2, orelhaR - 1.2))), 'I');
      pinta('cabeca', textura(elipse(12, 15.5, 9.6, 8.6)), 'A');
      const boc = humor === 'comendo' ? 3.2 : 2.3;
      elipse(12, 20.5, 6.2, 4).forEach(([x, y]) => { if (reg[y][x] === 'cabeca') g[y][x] = 'C'; });
      juntar(elipse(5.6, 16.5, boc, boc * 0.8), espelho(elipse(5.6, 16.5, boc, boc * 0.8))).forEach(([x, y]) => { if (reg[y][x] === 'cabeca') g[y][x] = 'C'; });
      pinta('pata', juntar(elipse(8.5, 24, 2, 1), espelho(elipse(8.5, 24, 2, 1))), 'I');
      rosto = { olho: [[8, 12], [14, 12]], olhoW: 2, nariz: 14, boca: 15, tipo: 'hamster', pescoco: null, topo: 6 };
    } else {
      const longo = raca.corpo === 'longo', peq = raca.corpo === 'pequeno';
      // cauda (atrás de tudo)
      const contas = {
        enrolada: abana ? [[18.5, 20, 1.4], [20, 18.6, 1.3], [21.1, 17, 1.2], [20.8, 15.4, 1.1]] : [[18.5, 20, 1.4], [19.8, 18.4, 1.3], [20.3, 16.7, 1.2], [19.6, 15.3, 1.1]],
        longa: abana ? [[18.5, 20.5, 1.3], [20, 19, 1.2], [21.3, 17.4, 1.1], [22.2, 15.8, 1]] : [[18.5, 20.5, 1.3], [19.8, 18.8, 1.2], [20.5, 17, 1.1], [20.8, 15.2, 1]],
        curta: [[18.6 + abana * 0.6, 19.6, 1.5]],
        fofa: abana ? [[18.5, 19.8, 2], [20.4, 17.6, 2], [20.6, 15.3, 1.8]] : [[18.5, 19.8, 2], [19.8, 17.4, 2], [19.3, 15.2, 1.8]],
        pompom: [[18.8, 19.6, 1], [20 + abana * 0.5, 17.8, 1], [20.6 + abana * 0.6, 16, 2]],
        gato: abana ? [[17, 23, 1.2], [18.6, 23, 1.2], [20, 22.4, 1.2], [21, 21, 1.2], [21.6, 19.4, 1.2], [22.2, 17.8, 1.1], [22.4, 16.4, 1.1]] : [[17, 23, 1.2], [18.6, 23, 1.2], [20, 22.4, 1.2], [21, 21, 1.2], [21.5, 19.4, 1.2], [21.4, 17.8, 1.1], [20.8, 16.5, 1.1]],
        gatofofa: abana ? [[17, 22.8, 1.7], [19, 22.4, 1.7], [20.6, 21, 1.7], [21.4, 19, 1.7], [21.8, 17, 1.6]] : [[17, 22.8, 1.7], [19, 22.4, 1.7], [20.6, 21, 1.7], [21.2, 19, 1.7], [21, 17, 1.6]],
      }[raca.cauda || 'curta'];
      let cauda = juntar(...contas.map(([cx, cy, r]) => elipse(cx, cy, r, r)));
      if (fofo || cacheado) cauda = felpudo(cauda, 2);
      pinta('cauda', cauda, 'A');
      // corpo e patas
      const corpo = elipse(12, 19.6, longo ? 8.4 : peq ? 5.2 : 6.3, peq ? 4.1 : 4.6);
      pinta('corpo', textura(corpo), 'A');
      elipse(12, 19.8, 3.4, 3.4).forEach(([x, y]) => { if (reg[y][x] === 'corpo') g[y][x] = 'C'; });
      pinta('pata', juntar(elipse(9.3, 23.2, 1.9, 1.2), espelho(elipse(9.3, 23.2, 1.9, 1.2))), 'P');
      // orelhas de trás (em pé)
      const o = raca.orelha || 'pe';
      const atras = { pe: [[4.2, 9.5], [5.4, 1.2], [10.6, 5]], tufo: [[4.2, 9.5], [5.4, 1.2], [10.6, 5]], grande: [[1.4, 9.4], [2.6, 0.6], [10.2, 5]], pequena: [[5, 7.6], [6.3, 2.8], [10.2, 5]], semi: [[4, 9.4], [5.8, 2.6], [10.6, 5]] }[o];
      if (atras) {
        const t = triangulo(...atras);
        pinta('orelha', juntar(t, espelho(t)), 'E');
        const [a, b, c] = atras, mid = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
        const menor = [a, b, c].map(([x, y]) => [mid[0] + (x - mid[0]) * 0.45, mid[1] + (y - mid[1]) * 0.45 + 0.6]);
        const ti = triangulo(...menor);
        juntar(ti, espelho(ti)).forEach(([x, y]) => { if (reg[y][x] === 'orelha') g[y][x] = 'I'; });
        if (o === 'semi') juntar(elipse(5, 3.6, 1.7, 1.2), espelho(elipse(5, 3.6, 1.7, 1.2))).forEach(([x, y]) => { if (reg[y][x] === 'orelha') g[y][x] = 'F'; });
        if (o === 'tufo') [[5, 0], [5, 1], [18, 0], [18, 1]].forEach(([x, y]) => { g[y][x] = 'D'; });
      }
      if (o === 'morcego') {
        const m = juntar(elipse(5.4, 4.4, 2.7, 3.9), triangulo([3, 8], [6, 2], [10, 6]));
        pinta('orelha', juntar(m, espelho(m)), 'E');
        juntar(elipse(5.6, 4.8, 1.2, 2.4), espelho(elipse(5.6, 4.8, 1.2, 2.4))).forEach(([x, y]) => { if (reg[y][x] === 'orelha') g[y][x] = 'I'; });
      }
      // cabeça
      pinta('cabeca', textura(elipse(12, 10.6, 8.2, 6.6)), 'A');
      const fz = raca.focinho === 'curto' ? [12, 12.8, 3.7, 2.4] : [12, 13.2, 4.4, 2.8];
      elipse(...fz).forEach(([x, y]) => { if (reg[y][x] === 'cabeca') g[y][x] = 'M'; });
      // orelhas da frente (caídas)
      if (o === 'caida') pinta('orelha', juntar(elipse(4.3, 10.8, 2.4, 5), espelho(elipse(4.3, 10.8, 2.4, 5))), 'E');
      if (o === 'pelo') pinta('orelha', felpudo(juntar(elipse(4.1, 12, 2.9, 6), espelho(elipse(4.1, 12, 2.9, 6))), 2), 'E');
      if (o === 'dobrada') pinta('orelha', juntar(elipse(6.4, 5, 2.3, 1.6), espelho(elipse(6.4, 5, 2.3, 1.6))), 'E');
      if (raca.topete) pinta('topete', felpudo(felpudo(elipse(12, 4.4, 4.6, 3), 2), 3), 'A');
      rosto = { olho: [[7, 9], [15, 9]], olhoW: esp === 'gato' ? 3 : 2, nariz: 12, boca: 13, tipo: esp, pescoco: 16.5, topo: 3 };
      if (esp === 'gato') rosto.olho = [[6, 9], [15, 9]];
    }

    // marcas da raça
    const padrao = pl.padrao !== undefined ? pl.padrao : raca.padrao;
    const em = (nome, fn, ch) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ((!nome || reg[y][x] === nome || (Array.isArray(nome) && nome.includes(reg[y][x]))) && g[y][x] !== 'O' && fn(x, y)) g[y][x] = ch; };
    const hash = (x, y) => ((x * 73 + y * 151 + x * y * 7) % 23);
    const todo = () => true;
    if (padrao === 'mascara') { em('cabeca', (x, y) => g[y][x] === 'M', 'D'); em('orelha', todo, 'D'); }
    else if (padrao === 'husky') {
      em('cabeca', (x, y) => y < 10 && !(x >= 11 && x <= 12 && y >= 5) && !((x === 7 || x === 8 || x === 15 || x === 16) && y === 7), 'D');
      em('orelha', (x, y) => g[y][x] !== 'I', 'D'); em('corpo', (x, y) => (x < 9 || x > 14) && g[y][x] !== 'C', 'D'); em('cauda', (x, y) => y < 18, 'D');
    } else if (padrao === 'collie' || padrao === 'beagle') {
      em('cabeca', (x, y) => x >= 11 && x <= 12 && y < 12, 'C'); em('cabeca', (x, y) => g[y][x] === 'M', 'C'); em('pata', todo, 'C');
      if (padrao === 'beagle') em('corpo', (x, y) => (x < 8 || x > 15) && g[y][x] !== 'C', 'D');
      else em('cauda', (x, y) => y < 16, 'C');
    } else if (padrao === 'rott') {
      em('cabeca', (x, y) => g[y][x] === 'M' || ((x === 7 || x === 8 || x === 15 || x === 16) && y === 7), 'M');
      em('corpo', (x, y) => g[y][x] === 'C', 'A'); em('corpo', (x, y) => naElipse(x, y, 12, 18.6, 2.2, 1.6), 'M'); em('pata', todo, 'M');
    } else if (padrao === 'pastor') { em('cabeca', (x, y) => g[y][x] === 'M' || y < 6, 'D'); em('orelha', (x, y) => g[y][x] !== 'I', 'D'); em('corpo', (x, y) => (x < 9 || x > 14) && y < 22, 'D'); }
    else if (padrao === 'yorkie') { em('corpo', todo, 'D'); em('cauda', todo, 'D'); }
    else if (padrao === 'bicolor') { em(['orelha', 'cauda'], todo, 'D'); em('cabeca', (x, y) => y < 10 && !(x >= 11 && x <= 12) && (x < 10 || x > 13), 'D'); }
    else if (padrao === 'manchas') { em(['cabeca', 'corpo', 'cauda'], (x, y) => g[y][x] === 'A' && hash(x, y) < 3 && !(y >= 8 && y <= 12 && x >= 6 && x <= 17), 'D'); em('orelha', (x, y) => esp === 'cachorro' && x < 12, 'D'); }
    else if (padrao === 'tigrado') {
      [[9, 5], [9, 6], [11, 4], [11, 5], [12, 4], [12, 5], [14, 5], [14, 6], [4, 11], [5, 11], [18, 11], [19, 11]].forEach(([x, y]) => { if (reg[y][x] === 'cabeca' && g[y][x] === 'A') g[y][x] = 'D'; });
      em('corpo', (x, y) => y % 3 === 0 && (x < 10 || x > 13) && g[y][x] === 'A', 'D'); em('cauda', (x, y) => (x + y) % 4 < 2, 'D');
    } else if (padrao === 'ponta') { em('orelha', (x, y) => g[y][x] !== 'I', 'D'); em('cabeca', (x, y) => naElipse(x, y, 12, 12.6, 5.2, 3.8), 'D'); em(['pata', 'cauda'], todo, 'D'); }
    else if (padrao === 'frajola') { em('cabeca', (x, y) => g[y][x] === 'M' || (x >= 11 && x <= 12 && y >= 8), 'C'); em('pata', todo, 'C'); }
    else if (padrao === 'tricolor') { em('cabeca', (x, y) => x < 10 && y < 10, 'D'); em(['cabeca', 'orelha'], (x, y) => x > 14 && y < 9, 'Q'); em('corpo', (x, y) => x < 9, 'D'); em('cauda', todo, 'Q'); }
    else if (padrao === 'rugas') { [[9, 5], [10, 5], [13, 5], [14, 5], [10, 6], [11, 6], [12, 6], [13, 6]].forEach(([x, y]) => { if (reg[y][x] === 'cabeca') g[y][x] = 'D'; }); }
    else if (padrao === 'peito') { em('corpo', (x, y) => g[y][x] === 'C', 'C'); }
    else if (padrao === 'panda') { em('orelha', todo, 'D'); em('cabeca', (x, y) => naElipse(x, y, 8.5, 12.6, 2.6, 2.2) || naElipse(x, y, 15.5, 12.6, 2.6, 2.2) || (y > 17 && y < 20 && g[y][x] === 'A'), 'D'); }
    else if (padrao === 'listra') { em('cabeca', (x, y) => x >= 11 && x <= 12 && y < 12, 'D'); }
    else if (padrao === 'robo') { [[7, 10], [8, 10], [9, 10], [14, 10], [15, 10], [16, 10]].forEach(([x, y]) => { g[y][x] = 'C'; }); }

    desenharRosto(g, rosto, humor, esp);
    acessorio(g, rosto, pet.acessorio, esp);

    const pal = paleta(pl, esp, pet);
    return { linhas: g.map(l => l.join('')), pal, rosto };
  }

  function desenharRosto(g, r, humor, esp) {
    const put = (x, y, c) => { if (y >= 0 && y < H && x >= 0 && x < W) g[y][x] = c; };
    const fechado = humor === 'dormindo' || humor === 'piscando';
    const feliz = humor === 'feliz' || humor === 'comendo';
    r.olho.forEach(([x, y], i) => {
      if (fechado) { for (let k = 0; k < Math.max(2, r.olhoW); k++) put(x + k, y + 1, 'K'); return; }
      if (feliz) { put(x - (r.olhoW === 2 ? 0 : 0), y + 1, 'K'); put(x + 1, y, 'K'); put(x + (r.olhoW === 3 ? 2 : 2), y + 1, 'K'); return; }
      const iris = i ? 'r' : 'R';
      if (r.tipo === 'gato') { ['WKI', 'IKI', 'IKI'].forEach((l, dy) => [...l].forEach((c, dx) => put(x + dx, y + dy, c === 'I' ? iris : c))); }
      else if (r.tipo === 'hamster') { ['WK', 'KK'].forEach((l, dy) => [...l].forEach((c, dx) => put(x + dx, y + dy, c))); }
      else { ['WK', 'KK', 'KK'].forEach((l, dy) => [...l].forEach((c, dx) => put(x + dx, y + dy, c))); }
      if (humor === 'triste') {
        // olho caído, sobrancelha triste e lágrima
        const base = g[y - 1] ? g[y - 1][x] : 'A';
        for (let k = 0; k < r.olhoW; k++) put(x + k, y, base === 'O' ? 'A' : base);
        put(i ? x + r.olhoW - 1 : x, y - 1, 'K'); put(i ? x + r.olhoW : x - 1, y, 'K');
        if (i === 0) { put(x, y + (r.tipo === 'hamster' ? 2 : 3), 'T'); put(x, y + (r.tipo === 'hamster' ? 3 : 4), 'T'); }
      }
    });
    const n = r.nariz, b = r.boca;
    if (r.tipo === 'hamster') {
      put(11, n, 'N'); put(12, n, 'N');
      if (humor === 'comendo') { put(11, b, 'K'); put(12, b, 'K'); put(11, b + 1, 'W'); put(12, b + 1, 'W'); }
      else if (humor === 'triste') { put(11, b + 1, 'K'); put(12, b + 1, 'K'); put(10, b + 2, 'K'); put(13, b + 2, 'K'); }
      else { put(10, b, 'K'); put(13, b, 'K'); put(11, b + 1, 'K'); put(12, b + 1, 'K'); if (feliz) { put(11, b + 2, 'W'); put(12, b + 2, 'W'); } }
    } else {
      const nz = r.tipo === 'gato' ? 'N' : 'K';
      put(11, n, nz); put(12, n, nz);
      if (humor === 'comendo') { put(10, b, 'K'); put(11, b, 'L'); put(12, b, 'L'); put(13, b, 'K'); put(11, b + 1, 'K'); put(12, b + 1, 'K'); }
      else if (humor === 'triste') { put(11, b, 'K'); put(12, b, 'K'); put(10, b + 1, 'K'); put(13, b + 1, 'K'); }
      else { put(10, b, 'K'); put(13, b, 'K'); put(11, b + 1, 'K'); put(12, b + 1, 'K'); if (feliz && r.tipo === 'cachorro') { put(11, b + 2, 'L'); put(12, b + 2, 'L'); } }
      if (r.tipo === 'gato') { [[2, 12], [3, 12], [2, 14], [3, 13], [20, 12], [21, 12], [21, 14], [20, 13]].forEach(([x, y]) => put(x, y, 'G')); }
    }
    if (feliz || humor === 'neutro') {
      const yb = r.tipo === 'hamster' ? 15 : 12;
      [[5, yb], [6, yb], [17, yb], [18, yb]].forEach(([x, y]) => { if (g[y][x] !== 'O' && g[y][x] !== 'G') put(x, y, 'B'); });
    }
  }

  function acessorio(g, r, acc, esp) {
    if (!acc || acc === 'nenhum') return;
    const [tipo] = String(acc).split(':');
    const put = (x, y, c) => { if (y >= 0 && y < H && x >= 0 && x < W) g[y][x] = c; };
    const desenho = (linhas, x0, y0) => linhas.forEach((l, dy) => [...l].forEach((c, dx) => { if (c !== '.') put(x0 + dx, y0 + dy, c); }));
    const topo = r.topo;
    if (tipo === 'coleira' && r.pescoco) { for (let x = 7; x <= 16; x++) if (g[16][x] !== '.') put(x, 16, 'X'); put(11, 17, 'Y'); put(12, 17, 'Y'); }
    else if (tipo === 'gravata') desenho(['XX.XX', 'XXYXX', 'XX.XX'], 10, r.pescoco ? 16 : 20);
    else if (tipo === 'bandana' && r.pescoco) desenho(['XXXXXXXXXX', '.XWXXXXWX.', '..XXXXXX..', '...XXWX...', '....XX....'], 7, 16);
    else if (tipo === 'bandana') desenho(['XXXXXXXX', '.XXWXXX.', '..XXXX..', '...XX...'], 8, 19);
    else if (tipo === 'laco') desenho(['OO.OO', 'OXOXO', 'OXYXO', 'OXOXO', 'OO.OO'].map(l => l), esp === 'hamster' ? 15 : 15, topo + (esp === 'hamster' ? 0 : 1));
    else if (tipo === 'chapeu') desenho(['...O...', '..OYO..', '..OXO..', '.OYXYO.', '.OXYXO.', 'OYXYXYO', 'OOOOOOO'], 9, Math.max(0, topo - 4));
    else if (tipo === 'coroa') desenho(['O.O.O.O', 'OYOYOYO', 'OYYRYYO', 'OOOOOOO'], 9, Math.max(0, topo - 2));
    else if (tipo === 'oculos') { const y = r.olho[0][1]; desenho(['KKKKKKKKKKKKKK', 'KQQQQKKKKQQQQK', '.KQQK....KQQK.'].map(l => l), 5, y); }
  }

  function paleta(pl, esp, pet) {
    const A = pl.A;
    const M = pl.M || Pixel.clarear(A, 0.45);
    const corAcc = CORES_ACC[String(pet.acessorio || '').split(':')[1]] || '#E04848';
    return {
      O: '#1E1E1E', K: '#1E1E1E', W: '#FFFFFF', A, M, C: pl.C || M, D: pl.D || Pixel.escurecer(A, 0.45), E: pl.E || A,
      F: Pixel.escurecer(pl.E || A, 0.25), I: esp === 'hamster' ? '#F4A9B8' : '#F2A7B5', P: pl.P || (pl.C || M), Q: pl.Q || '#2E2A2A',
      R: pl.R || (esp === 'gato' ? '#7BC043' : '#3B2416'), r: pl.R2 || pl.R || (esp === 'gato' ? '#7BC043' : '#3B2416'),
      N: '#F28DA3', T: '#7CC4FF', L: '#E86A7E', B: '#FF9AB0', G: '#6B6B6B', X: corAcc, Y: '#FFD23F', Q2: '#333',
    };
  }
  // óculos: lente escura
  const LENTE = '#2A3A55';

  /* ---------- saída ---------- */
  function svg(pet, { humor = 'neutro', quadro = 0 } = {}) {
    const m = montar(pet, humor, quadro);
    return Pixel.grade(m.linhas, { ...m.pal, Q: String(pet.acessorio || '').startsWith('oculos') ? LENTE : m.pal.Q });
  }
  function canvas(pet, { humor = 'neutro', quadro = 0, esc = 2 } = {}) {
    const m = montar(pet, humor, quadro);
    const pal = { ...m.pal, Q: String(pet.acessorio || '').startsWith('oculos') ? LENTE : m.pal.Q };
    const cv = document.createElement('canvas');
    cv.width = W * esc; cv.height = H * esc;
    const ctx = cv.getContext('2d');
    m.linhas.forEach((l, y) => [...l].forEach((c, x) => { if (c !== '.' && pal[c]) { ctx.fillStyle = pal[c]; ctx.fillRect(x * esc, y * esc, esc, esc); } }));
    return cv;
  }
  const nomeRaca = pet => (RACAS[pet.especie]?.[pet.raca] || {}).nome || '';
  const nomePelagem = pet => ((RACAS[pet.especie]?.[pet.raca] || {}).pel || [])[pet.pelagem || 0]?.n || '';

  return { W, H, ESPECIES, RACAS, ACESSORIOS, CORES_ACC, svg, canvas, montar, nomeRaca, nomePelagem };
})();
