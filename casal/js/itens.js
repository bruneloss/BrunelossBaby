/* Itens de decoração da sala vendidos na lojinha: papel de parede, luminárias, plantas e quadros */

const Itens = (() => {
  const O = '#1E1E1E';
  const R = (r, x, y, w, h, c) => r.push(Pixel.rect(x, y, w, h, c));

  /* ---------- papel de parede (área 0,0 até 160x68) ---------- */
  const PAPEIS = { listras: 'Listrado', lisa: 'Lisa', bolinhas: 'Bolinhas', tijolinho: 'Tijolinho', xadrez: 'Xadrez', coracoes: 'Corações', estrelas: 'Estrelinhas' };
  function papel(r, k, cor, w = 160, h = 68) {
    const esc = Pixel.escurecer(cor, 0.06), cla = Pixel.clarear(cor, 0.5);
    const escuro = Pixel.hex(cor).reduce((a, v) => a + v, 0) < 380;
    const enfeite = escuro ? Pixel.clarear(cor, 0.25) : '#FFFFFF';
    if (k === 'lisa') return;
    if (k === 'bolinhas') { for (let y = 4; y < h - 2; y += 8) for (let x = (y / 8 % 2) * 6 + 3; x < w; x += 12) R(r, x, y, 2, 2, escuro ? enfeite : esc); return; }
    if (k === 'tijolinho') { for (let y = 0; y < h - 2; y += 6) { R(r, 0, y + 5, w, 1, esc); for (let x = (y / 6 % 2) * 7; x < w; x += 14) R(r, x, y, 1, 5, esc); } return; }
    if (k === 'xadrez') { for (let y = 0; y < h - 2; y += 10) for (let x = (y / 10 % 2) * 10; x < w; x += 20) R(r, x, y, 10, 10, esc); for (let x = 0; x < w; x += 10) R(r, x, 0, 1, h - 2, cla); return; }
    if (k === 'coracoes' || k === 'estrelas') {
      const forma = k === 'coracoes' ? ['O.O', 'OOO', '.O.'] : ['.O.', 'OOO', '.O.'];
      const c = k === 'coracoes' ? (escuro ? '#FF8FB0' : '#FFB3C7') : (escuro ? '#FFE680' : '#FFE08A');
      for (let y = 5; y < h - 4; y += 12) for (let x = (y / 12 % 2 ? 9 : 2); x < w; x += 16) r.push(Pixel.grade(forma, { O: c }, x, y));
      return;
    }
    // listras (padrão da casa)
    for (let x = 3; x < w; x += 10) R(r, x, 0, 4, h, esc);
    for (let x = 8; x < w; x += 20) for (let y = 6; y < h - 2; y += 14) R(r, x, y, 1, 1, enfeite);
  }

  /* ---------- luminárias (canto direito) ---------- */
  const LUZES = { pe: 'De pé', arco: 'Arco', globo: 'Pendente', lava: 'Lava', pisca: 'Pisca-pisca' };
  function luz(r, k) {
    if (k === 'arco') {
      r.push('<circle cx="147" cy="26" r="13" fill="#FFD23F" opacity=".2" class="brilho"/>');
      R(r, 154, 12, 2, 55, O); R(r, 149, 66, 12, 3, O);
      for (let i = 0; i < 6; i++) R(r, 148 + i, 10 + (i < 2 ? 2 - i : 0), 1, 2, O);
      R(r, 147, 12, 1, 4, O);
      R(r, 142, 16, 11, 2, O); R(r, 141, 18, 13, 5, O); R(r, 143, 18, 9, 4, '#FFD23F'); R(r, 142, 22, 11, 1, O);
      return;
    }
    if (k === 'globo') {
      r.push('<circle cx="151" cy="22" r="14" fill="#FFD23F" opacity=".22" class="brilho"/>');
      R(r, 150, 0, 1, 15, O);
      R(r, 147, 14, 8, 1, O); R(r, 145, 15, 12, 1, O); R(r, 144, 16, 14, 8, O); R(r, 145, 25, 12, 1, O);
      R(r, 145, 16, 12, 8, '#FFF1A8'); R(r, 146, 17, 3, 2, '#FFFFFF'); R(r, 146, 24, 10, 1, '#FFD23F');
      return;
    }
    if (k === 'lava') {
      // mesinha lateral com a lâmpada de lava
      R(r, 145, 57, 14, 2, O); R(r, 146, 58, 12, 1, '#8B5A35'); R(r, 147, 59, 2, 10, O); R(r, 155, 59, 2, 10, O);
      r.push('<circle cx="152" cy="46" r="10" fill="#FF5C85" opacity=".18" class="brilho"/>');
      R(r, 148, 52, 8, 5, O); R(r, 149, 53, 6, 3, '#9AA0A6');
      R(r, 149, 38, 6, 14, O); R(r, 150, 39, 4, 13, '#FFB3C7');
      r.push('<g class="lava-bolha">'); R(r, 151, 47, 2, 3, '#FF5C85'); R(r, 150, 43, 2, 2, '#FF5C85'); r.push('</g>');
      R(r, 149, 36, 6, 2, O); R(r, 150, 35, 4, 1, O);
      return;
    }
    if (k === 'pisca') {
      // varal de luzinhas no alto da parede
      const cores = ['#FF5C85', '#FFD23F', '#3C8DDE', '#3DB56A'];
      for (let x = 0; x < 160; x++) R(r, x, 2 + Math.round(Math.sin(x / 160 * Math.PI * 6) * 1.5 + 1.5), 1, 1, '#3A3A3A');
      for (let i = 0; i < 16; i++) {
        const x = 5 + i * 10, y = 4 + Math.round(Math.sin((x) / 160 * Math.PI * 6) * 1.5 + 1.5);
        r.push(`<g class="pisca-luz l${i % 2}">`); R(r, x - 1, y, 3, 3, cores[i % 4]); R(r, x - 1, y, 1, 1, '#FFFFFF'); r.push('</g>');
      }
      return;
    }
    // de pé (padrão)
    r.push('<circle cx="151" cy="32" r="13" fill="#FFD23F" opacity=".22" class="brilho"/>');
    R(r, 150, 32, 2, 35, O); R(r, 145, 66, 12, 3, O);
    R(r, 144, 24, 14, 2, O); R(r, 143, 26, 16, 6, O); R(r, 145, 26, 12, 5, '#FFD23F'); R(r, 144, 31, 14, 1, O);
  }

  /* ---------- plantas (em cima do vaso, área x 2..21, y 26..53) ---------- */
  const PLANTAS = { folhagem: 'Folhagem', cacto: 'Cacto', girassol: 'Girassol', monstera: 'Costela-de-adão', samambaia: 'Samambaia', orquidea: 'Orquídea' };
  function planta(k, murcha) {
    const r = [];
    const V = murcha ? ['#7FA34A', '#6B8F3A', '#A8C266'] : ['#2E9E5B', '#1F7A43', '#4CC17A'];
    const [v1, v2, v3] = V;
    const desce = murcha ? 3 : 0;
    if (k === 'cacto') {
      R(r, 9, 34 + desce, 6, 19 - desce, O); R(r, 10, 35 + desce, 4, 18 - desce, v1); R(r, 11, 36 + desce, 1, 15, v3);
      if (murcha) { R(r, 5, 46, 5, 3, O); R(r, 6, 47, 3, 1, v2); R(r, 15, 47, 5, 3, O); R(r, 16, 48, 3, 1, v2); }
      else {
        R(r, 5, 40, 3, 9, O); R(r, 6, 41, 1, 7, v1); R(r, 5, 47, 5, 3, O); R(r, 6, 48, 3, 1, v1);
        R(r, 16, 37, 3, 10, O); R(r, 17, 38, 1, 8, v1); R(r, 14, 45, 5, 3, O); R(r, 15, 46, 3, 1, v1);
        R(r, 10, 31, 4, 3, O); R(r, 11, 32, 2, 2, '#FF8FA3');
      }
      for (let y = 38 + desce; y < 52; y += 4) R(r, 13, y, 1, 1, '#FFFFFF');
      return r.join('');
    }
    if (k === 'girassol') {
      R(r, 11, 34, 2, 19, v2);
      R(r, 6, 44, 5, 3, O); R(r, 7, 45, 4, 1, v3); R(r, 13, 40, 5, 3, O); R(r, 13, 41, 4, 1, v3);
      const cx = murcha ? 15 : 12, cy = murcha ? 33 : 29, pet = murcha ? '#D9A521' : '#FFD23F';
      r.push(Pixel.grade(['..OOOOO..', '.OYYYYYO.', 'OYYOOOYYO', 'OYOMMMOYO', 'OYOMMMOYO', 'OYOMMMOYO', 'OYYOOOYYO', '.OYYYYYO.', '..OOOOO..'], { O, Y: pet, M: '#7A4A22' }, cx - 4, cy - 4));
      return r.join('');
    }
    if (k === 'monstera') {
      const folha = (x, y, esp) => r.push(Pixel.grade(['..OOOO..', '.OVVVVO.', 'OVV.VVVO', 'OVVVV.VO', 'OV.VVVVO', '.OVVV.O.', '..OOOO..'].map(l => esp ? [...l].reverse().join('') : l), { O, V: v1 }, x, y + desce));
      R(r, 10, 42, 2, 11, v2); R(r, 13, 38, 2, 15, v2);
      folha(2, 34, false); folha(13, 30, true); folha(6, 42, true);
      return r.join('');
    }
    if (k === 'samambaia') {
      const ramo = (x0, y0, dx, n) => { for (let i = 0; i < n; i++) { const x = x0 + dx * i, y = y0 + Math.round(i * i / (murcha ? 3 : 5)); R(r, x, y, 1, 1, v2); R(r, x, y - 1, 1, 1, v3); R(r, x, y + 1, 1, 1, v1); } };
      ramo(11, 40, -1, 9); ramo(12, 40, 1, 9); ramo(11, 36, -1, 6); ramo(12, 36, 1, 6); R(r, 11, 33, 2, 20, v2);
      return r.join('');
    }
    if (k === 'orquidea') {
      R(r, 12, 30 + desce, 1, 23 - desce, v2); R(r, 13, 30 + desce, 2, 1, v2);
      R(r, 6, 48, 6, 3, O); R(r, 7, 49, 5, 1, v1); R(r, 13, 47, 6, 3, O); R(r, 13, 48, 5, 1, v1);
      if (!murcha) [[14, 28], [17, 32], [8, 33]].forEach(([x, y]) => r.push(Pixel.grade(['.O.', 'OPO', '.O.'], { O: '#F28DB2', P: '#FFD23F' }, x, y)));
      else R(r, 15, 34, 2, 2, '#C98FA3');
      return r.join('');
    }
    // folhagem (a planta original da casa)
    if (!murcha) {
      R(r, 6, 44, 3, 10, '#2E9E5B'); R(r, 10, 39, 3, 15, '#1F7A43'); R(r, 14, 45, 3, 9, '#2E9E5B');
      R(r, 4, 42, 4, 3, '#4CC17A'); R(r, 12, 36, 4, 4, '#4CC17A'); R(r, 15, 43, 4, 3, '#4CC17A'); R(r, 13, 35, 2, 1, '#FF8FA3'); R(r, 5, 41, 2, 1, '#FF8FA3');
    } else {
      R(r, 6, 48, 3, 6, '#7FA34A'); R(r, 10, 44, 3, 10, '#6B8F3A'); R(r, 14, 49, 3, 5, '#7FA34A');
      R(r, 3, 49, 4, 2, '#A8C266'); R(r, 12, 42, 4, 3, '#A8C266'); R(r, 16, 50, 4, 2, '#A8C266');
    }
    return r.join('');
  }

  /* ---------- quadro da parede (à direita da TV: x 126..141, y 12..27) ---------- */
  const QUADROS = { nenhum: 'Sem quadro', paisagem: 'Paisagem', lua: 'Noite de lua', casal: 'Nós dois', pet: 'Retrato do pet', abstrato: 'Arte moderna' };
  function quadro(r, k, casa) {
    if (!k || k === 'nenhum') return;
    R(r, 133, 8, 2, 2, O); R(r, 131, 10, 1, 2, O); R(r, 136, 10, 1, 2, O);
    R(r, 126, 12, 16, 16, O); R(r, 127, 13, 14, 14, '#C9893F'); R(r, 128, 14, 12, 12, O);
    const x = 129, y = 15; // miolo 10x10
    if (k === 'paisagem') { R(r, x, y, 10, 10, '#BFE6FF'); R(r, x + 6, y + 1, 3, 3, '#FFD23F'); R(r, x, y + 6, 10, 4, '#3DB56A'); R(r, x + 2, y + 4, 4, 2, '#2E9E5B'); R(r, x + 1, y + 5, 6, 1, '#2E9E5B'); }
    else if (k === 'lua') { R(r, x, y, 10, 10, '#24305E'); R(r, x + 5, y + 2, 3, 4, '#FFE680'); R(r, x + 6, y + 2, 2, 3, '#24305E'); [[1, 1], [3, 6], [8, 8], [2, 8]].forEach(([a, b]) => R(r, x + a, y + b, 1, 1, '#FFFFFF')); }
    else if (k === 'abstrato') { R(r, x, y, 10, 10, '#FFF4D6'); R(r, x + 1, y + 1, 4, 4, '#E04848'); R(r, x + 5, y + 5, 4, 4, '#3C8DDE'); R(r, x + 6, y + 1, 3, 2, '#FFD23F'); R(r, x + 1, y + 7, 3, 2, '#1E1E1E'); }
    else if (k === 'casal') {
      R(r, x, y, 10, 10, '#FDE4EC');
      ['A', 'B'].forEach((p, i) => { const c = casa[p] || {}; const h = { loiro: '#E2B94F', preto: '#2A2124', ruivo: '#B5481F', caramelo: '#9A6233', castanho: '#4E3322' }[c.cabelo] || '#4E3322'; const pl = { branco: '#F6D2B8', pardo: '#D59E6A', amarelo: '#F2D19C', negro: '#8A5638' }[c.pele] || '#F6D2B8'; const xx = x + 1 + i * 5; R(r, xx, y + 3, 4, 2, h); R(r, xx, y + 5, 4, 3, pl); R(r, xx + 1, y + 6, 1, 1, O); R(r, xx + 3, y + 6, 1, 1, O); R(r, xx, y + 8, 4, 2, Pixel.cor((c.roupa || 'amarelo'))); });
      R(r, x + 4, y + 1, 1, 1, '#FF5C85'); R(r, x + 5, y + 1, 1, 1, '#FF5C85');
    } else if (k === 'pet') {
      R(r, x, y, 10, 10, '#E5F6EB');
      const pet = Store.get().pet;
      if (pet && typeof PetArte !== 'undefined') r.push(`<g transform="translate(${x} ${y + 0.2}) scale(0.41)">${PetArte.svg(pet, { humor: 'feliz' })}</g>`);
      else R(r, x + 3, y + 3, 4, 4, '#C9893F');
    }
  }

  return { PAPEIS, LUZES, PLANTAS, QUADROS, papel, luz, planta, quadro };
})();
