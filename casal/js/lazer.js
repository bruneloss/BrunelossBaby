/* Lazer: encontros, viagens, cinema, jantares e rolês — planejados a dois.
   Cada rolê é um ingresso; abrir o ingresso toca a cena animada do tipo (com o visual do casal).
   Ligações: Agenda (data marcada), Contas (reserva mensal) e Finanças (dinheiro guardado como investimento). */

const Lazer = (() => {
  const TIPOS = {
    carro: { nome: 'Viagem de carro', cor: '#FFD9D9', emoji: '🚗' },
    aviao: { nome: 'Viagem de avião', cor: '#D6EBFF', emoji: '✈️' },
    cinema: { nome: 'Cinema', cor: '#E8DCFF', emoji: '🎬' },
    restaurante: { nome: 'Almoço ou jantar', cor: '#FFE9CC', emoji: '🍝' },
    bar: { nome: 'Bar e balada', cor: '#FFD6E6', emoji: '🪩' },
    passeio: { nome: 'Passeio', cor: '#DFF5E3', emoji: '🌳' },
  };
  const total = r => U.soma(r.custos || [], c => c.valor);
  const pct = r => total(r) ? Math.min(100, Math.round((r.guardado || 0) / total(r) * 100)) : 100;
  const faltam = r => U.difDias(U.hoje(), r.data);
  const quando = r => { const n = faltam(r); return r.feito ? 'feito ✔' : n === 0 ? 'é hoje!' : n === 1 ? 'é amanhã' : n < 0 ? 'já passou' : `faltam ${n} dias`; };
  const mesesAte = r => { const [y1, m1] = U.mesAtual().split('-').map(Number), [y2, m2] = r.data.slice(0, 7).split('-').map(Number); return Math.max(1, (y2 - y1) * 12 + (m2 - m1) + 1); };
  const mensal = r => Math.ceil(Math.max(0, total(r) - (r.guardado || 0)) / mesesAte(r));

  /* Mantém a Agenda e a conta de reserva em dia com o rolê (chamar dentro de Store.atualizar) */
  function vincular(s, r) {
    const id = 'lz-' + r.id;
    s.agenda = s.agenda.filter(e => e.id !== id);
    if (r.vinc.agenda && !r.removido) {
      s.agenda.push({ id, titulo: `${TIPOS[r.tipo].emoji} ${r.titulo}`, data: r.data, diaTodo: !r.hora, inicio: r.hora || '', fim: '', tipo: 'evento', pessoa: 'AB', repetir: 'nao', dias: [], descricao: r.local || '', ate: '', origem: 'lazer' });
    }
    const antiga = s.contas.find(c => c.id === id);
    s.contas = s.contas.filter(c => c.id !== id);
    if (r.vinc.conta && !r.removido && !r.feito && total(r) - (r.guardado || 0) > 0 && faltam(r) >= 0) {
      s.contas.push({
        id, nome: `Reserva rolê: ${r.titulo}`, valor: mensal(r), dia: 10, responsavel: 'AB', forma: 'Pix', categoria: '🎡 Lazer',
        recorrencia: 'mensal', mes: U.mesAtual(), fim: r.data.slice(0, 7), pagamentos: antiga?.pagamentos || {}, valores: {}, origem: 'lazer',
      });
    }
  }

  /* Guardar dinheiro: soma no rolê e, se ligado, lança em Finanças como investimento (sai do saldo do mês) */
  function guardar(s, r, valor, idLanc) {
    r.guardado = Math.max(0, (r.guardado || 0) + valor);
    if (!r.vinc.financas) return;
    const ym = U.mesAtual(), p = Local.get().eu || 'A';
    const d = Fin.garantir(s, ym, p);
    if (valor > 0) d.investimentos.push({ id: idLanc, origem: 'Reserva rolê', valor, destino: `Lazer: ${r.titulo}` });
    else { for (const mes of Object.values(s.financas)) for (const pes of Object.values(mes)) pes.investimentos = (pes.investimentos || []).filter(i => i.id !== idLanc); }
  }

  /* Contas → marcar a "Reserva rolê" como paga também guarda o valor do mês no rolê */
  function aoPagarConta(s, c, ym, pago) {
    const r = (s.lazer || []).find(x => 'lz-' + x.id === c.id); if (!r) return;
    const v = (c.valores || {})[ym] ?? c.valor;
    guardar(s, r, pago ? v : -v, `lzc-${r.id}-${ym}`);
  }

  return { TIPOS, total, pct, faltam, quando, mensal, vincular, guardar, aoPagarConta };
})();

Views.lazer = (() => {
  const T = Lazer.TIPOS;
  let filtro = 'todos';
  const eu = () => Local.get().eu || 'A';

  /* ---------- cenas (pixel art 160x100, com o visual escolhido em Decorar) ---------- */
  const R = (x, y, w, h, c) => Pixel.rect(x, y, w, h, c);
  function boneco(p, x, y, rosto = null, so = 0) {
    const s = Pixel.personagem(Cena.casa()[p], rosto);
    return Pixel.grade(so ? s.linhas.slice(0, so) : s.linhas, s.pal, x, y);
  }
  const coracao = (x, y) => Pixel.grade(['.OO.OO.', 'OPPOPPO', 'OPPPPPO', '.OPPPO.', '..OPO..', '...O...'], { O: '#1E1E1E', P: '#FF5C85' }, x, y);
  const nota = (x, y) => Pixel.grade(['..OO', '..O.', '..O.', 'OOO.', 'OOO.'], { O: '#FFD23F' }, x, y);
  const svg = c => `<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" aria-hidden="true">${c}</svg>`;

  const CENAS = {
    carro() {
      let r = R(0, 0, 160, 70, '#BFE6FF') + R(128, 8, 14, 14, '#FFD23F'), p = '';
      for (const o of [0, 160]) {
        p += R(o + 20, 12, 18, 4, '#fff') + R(o + 24, 9, 9, 3, '#fff') + R(o + 96, 18, 16, 3, '#fff') + R(o, 52, 160, 18, '#7FCB8F') + R(o, 48, 40, 8, '#7FCB8F') + R(o + 70, 46, 50, 8, '#6DBB7E');
        [[12, 34], [58, 38], [104, 32], [146, 36]].forEach(([x, y]) => p += R(o + x + 3, y + 14, 3, 10, '#7A4E2D') + R(o + x - 2, y, 13, 15, '#2E9E5B') + R(o + x, y - 3, 9, 4, '#3DB56A'));
        for (let x = 0; x < 160; x += 40) p += R(o + x + 30, 62, 2, 8, '#5E3B22') + R(o + x + 22, 62, 18, 2, '#F4F4F4');
      }
      r += `<g class="lz-paisagem">${p}</g>`;
      r += R(0, 70, 160, 30, '#4A4A4A') + R(0, 70, 160, 2, '#1E1E1E') + [...Array(8)].map((_, i) => R(i * 20 + 4, 84, 10, 2, '#FFD23F')).join('');
      r += `<g class="lz-anda" style="--de:-70px"><g class="lz-some"><g class="lz-passo">${boneco('A', 34, 46)}${boneco('B', 48, 46)}</g></g></g>`;
      r += `<g class="lz-motor"><g transform="translate(64 0)">` + R(6, 58, 58, 20, '#1E1E1E') + R(7, 59, 56, 18, '#E04848') + R(7, 59, 56, 3, '#F06A6A') + R(16, 46, 38, 14, '#1E1E1E') + R(18, 47, 15, 12, '#BFE6FF') + R(36, 47, 16, 12, '#BFE6FF')
        + `<g class="lz-aparece">${boneco('A', 17, 47, null, 12)}${boneco('B', 36, 47, null, 12)}</g>` + R(33, 46, 3, 14, '#1E1E1E') + R(16, 46, 38, 2, '#1E1E1E')
        + R(60, 64, 4, 4, '#FFD23F') + R(10, 74, 12, 9, '#1E1E1E') + R(13, 77, 6, 3, '#9AA0A6') + R(48, 74, 12, 9, '#1E1E1E') + R(51, 77, 6, 3, '#9AA0A6')
        + `<g class="lz-fumaca">${R(0, 72, 4, 3, '#D6DAE2') + R(-6, 70, 4, 3, '#E4E7EC')}</g></g></g>`;
      return r;
    },
    cinema() {
      let r = R(0, 0, 160, 100, '#1B1530') + R(10, 4, 12, 56, '#8E1F2E') + R(138, 4, 12, 56, '#8E1F2E') + R(22, 8, 116, 42, '#1E1E1E') + R(24, 10, 112, 38, '#E8F0FF');
      r += `<g class="lz-pisca">${R(24, 10, 112, 38, '#FFF5CC')}</g>` + coracao(76, 20) + R(40, 34, 18, 8, '#9BD9B0') + R(100, 30, 14, 12, '#FFD23F');
      [54, 62].forEach(y => { for (let x = 14; x < 150; x += 14) r += R(x, y, 11, 6, '#6E1E28'); });
      r += `<g class="lz-anda" style="--de:-80px">${boneco('A', 58, 58)}${boneco('B', 84, 58)}</g>`;
      for (let x = 4; x < 160; x += 19) r += R(x, 72, 16, 14, '#1E1E1E') + R(x + 1, 73, 14, 12, '#C0392B') + R(x + 1, 73, 14, 2, '#E05A4A');
      r += R(74, 64, 10, 9, '#1E1E1E') + R(75, 65, 8, 8, '#E04848') + R(77, 65, 2, 8, '#fff') + R(81, 65, 1, 8, '#fff') + R(75, 62, 8, 3, '#FFE680');
      r += `<g class="lz-sobe">${R(77, 60, 2, 2, '#FFE680') + R(80, 58, 2, 2, '#FFF')}</g>`;
      for (let x = 0; x < 160; x += 24) r += R(x, 88, 21, 12, '#1E1E1E') + R(x + 1, 89, 19, 11, '#A92F27');
      return r + `<rect class="lz-escurece" x="0" y="0" width="160" height="100" fill="#000" opacity="0"/>`;
    },
    aviao() {
      let r = R(0, 0, 160, 100, '#EEF1F6') + R(0, 0, 160, 14, '#C9CED8') + R(0, 13, 160, 1, '#9AA0A6') + R(0, 86, 160, 14, '#7C8597') + R(0, 86, 160, 1, '#1E1E1E');
      r += R(74, 3, 12, 6, '#1E1E1E') + `<g class="lz-pisca">${R(76, 4, 8, 4, '#FFD23F')}</g>`;
      const jan = [12, 62, 112];
      r += `<defs><clipPath id="lzjn">${jan.map(x => `<rect x="${x + 3}" y="22" width="28" height="22" rx="8"/>`).join('')}</clipPath></defs>`;
      jan.forEach(x => r += `<rect x="${x}" y="19" width="34" height="28" rx="10" fill="#1E1E1E"/>`);
      r += `<g clip-path="url(#lzjn)">${R(0, 19, 160, 28, '#7EC8F5')}<g class="lz-nuvem">${[...Array(10)].map((_, i) => R(i * 40 + 10, 25 + (i % 3) * 5, 16, 4, '#fff') + R(i * 40 + 14, 22 + (i % 3) * 5, 8, 3, '#fff')).join('')}</g></g>`;
      const poltrona = (x, frente) => frente
        ? R(x - 2, 70, 28, 8, '#1E1E1E') + R(x - 1, 71, 26, 6, '#3C8DDE') + R(x + 20, 62, 6, 10, '#1E1E1E') + R(x + 21, 63, 4, 8, '#5AA4EC') + R(x + 2, 78, 3, 8, '#1E1E1E') + R(x + 18, 78, 3, 8, '#1E1E1E')
        : R(x + 16, 38, 10, 36, '#1E1E1E') + R(x + 17, 39, 8, 34, '#3C8DDE') + R(x + 17, 39, 8, 6, '#F4F4F4');
      r += `<g class="lz-decola">` + R(18, 40, 10, 46, '#1E1E1E') + R(19, 41, 8, 44, '#3C8DDE') + R(19, 41, 8, 6, '#F4F4F4') + poltrona(54, 0) + poltrona(84, 0);
      r += `<g class="lz-anda" style="--de:90px"><g class="lz-senta">${boneco('B', 54, 40, 'esq')}</g></g>` + poltrona(54, 1);
      r += `<g class="lz-anda" style="--de:70px"><g class="lz-senta">${boneco('A', 84, 40, 'esq')}</g></g>` + poltrona(84, 1);
      return r + R(36, 58, 14, 2, '#9AA0A6') + R(36, 56, 8, 2, '#FFFFFF') + `</g><g class="lz-sobe" style="animation-delay:1.6s">${coracao(76, 24)}</g>`;
    },
    restaurante() {
      let r = R(0, 0, 160, 72, '#FBE3C8') + R(0, 72, 160, 28, '#A8703F');
      for (let y = 78; y < 100; y += 6) r += R(0, y, 160, 1, '#8E5C31');
      r += R(18, 10, 34, 26, '#1E1E1E') + R(20, 12, 30, 22, '#24305E') + R(40, 14, 6, 6, '#FFD23F') + R(110, 12, 28, 20, '#1E1E1E') + R(112, 14, 24, 16, '#F28DB2') + coracao(120, 18);
      r += `<g class="lz-anda" style="--de:-60px"><g class="lz-senta">${boneco('A', 38, 40, 'dir')}</g></g><g class="lz-anda" style="--de:60px"><g class="lz-senta">${boneco('B', 106, 40, 'esq')}</g></g>`;
      r += R(30, 60, 4, 30, '#5E3B22') + R(126, 60, 4, 30, '#5E3B22') + R(46, 62, 68, 6, '#1E1E1E') + R(47, 63, 66, 4, '#FFFFFF');
      for (let x = 48; x < 112; x += 8) r += R(x, 63, 4, 4, '#E04848');
      r += R(48, 68, 64, 22, '#FFFFFF') + R(47, 68, 1, 22, '#1E1E1E') + R(112, 68, 1, 22, '#1E1E1E') + R(60, 89, 3, 11, '#1E1E1E') + R(97, 89, 3, 11, '#1E1E1E');
      r += R(54, 59, 12, 3, '#E8E8E8') + R(94, 59, 12, 3, '#E8E8E8') + R(70, 52, 2, 8, '#C7E8FF') + R(88, 52, 2, 8, '#C7E8FF');
      r += R(78, 54, 4, 8, '#F4F4F4') + `<g class="lz-chama">${R(79, 49, 2, 5, '#FFB020') + R(79, 51, 2, 2, '#FFF5CC')}</g>`;
      return r + `<g class="lz-sobe" style="animation-delay:1.4s">${coracao(77, 36)}</g>`;
    },
    bar() {
      let r = R(0, 0, 160, 100, '#2A1A3E');
      const cs = ['#FF5C85', '#FFD23F', '#3DB56A', '#3C8DDE'];
      for (let y = 70; y < 100; y += 10) for (let x = 0; x < 160; x += 16) {
        const k = (x / 16 + y / 10) % 4;
        r += `<rect class="lz-pisca" style="animation-delay:${k * 0.3}s" x="${x}" y="${y}" width="16" height="10" fill="${cs[k]}" opacity=".85"/>`;
      }
      r += R(79, 0, 2, 6, '#9AA0A6') + `<g class="lz-bola"><circle cx="80" cy="12" r="7" fill="#C9CED8" stroke="#1E1E1E"/>${R(76, 9, 2, 2, '#fff') + R(82, 13, 2, 2, '#fff') + R(79, 16, 2, 2, '#fff')}</g>`;
      r += `<g class="lz-pisca"><polygon points="80,12 30,70 50,70" fill="#FFD23F" opacity=".18"/><polygon points="80,12 112,70 132,70" fill="#FF5C85" opacity=".18"/></g>`;
      r += R(126, 40, 34, 30, '#5E3B22') + R(126, 40, 34, 3, '#8B5A35') + R(132, 30, 4, 10, '#3DB56A') + R(140, 28, 4, 12, '#E04848') + R(148, 31, 4, 9, '#FFD23F');
      r += `<g class="lz-anda" style="--de:-60px"><g class="lz-danca">${boneco('A', 56, 44)}</g></g><g class="lz-anda" style="--de:-40px"><g class="lz-danca lz-dois">${boneco('B', 80, 44)}</g></g>`;
      return r + `<g class="lz-sobe">${nota(30, 40)}</g><g class="lz-sobe" style="animation-delay:.9s">${nota(108, 34)}</g>`;
    },
    passeio() {
      let r = R(0, 0, 160, 64, '#BFE6FF') + R(14, 8, 14, 14, '#FFD23F') + R(80, 14, 18, 4, '#fff') + R(84, 11, 9, 3, '#fff') + R(0, 64, 160, 36, '#7FCB8F');
      for (let i = 0; i < 18; i++) r += R((i * 29) % 160, 66 + (i * 7) % 30, 2, 2, ['#FF5C85', '#FFD23F', '#fff'][i % 3]);
      r += R(124, 40, 5, 26, '#7A4E2D') + R(110, 18, 34, 26, '#2E9E5B') + R(116, 12, 22, 8, '#3DB56A');
      r += R(98, 82, 26, 12, '#1E1E1E') + R(99, 83, 24, 10, '#E04848');
      for (let x = 99; x < 123; x += 6) r += R(x, 83, 3, 10, '#fff');
      r += `<g class="lz-anda" style="--de:-80px"><g class="lz-senta">${boneco('A', 38, 44)}${boneco('B', 56, 44)}</g></g>`;
      const tabua = (y, h) => R(26, y, 58, h + 2, '#1E1E1E') + R(27, y + 1, 56, h, '#B07A47') + R(27, y + 1, 56, 1, '#C99560');
      r += tabua(60, 4) + tabua(67, 4) + R(30, 58, 3, 22, '#1E1E1E') + R(77, 58, 3, 22, '#1E1E1E') + tabua(74, 4) + R(30, 80, 3, 10, '#5E3B22') + R(77, 80, 3, 10, '#5E3B22');
      return r + `<g class="lz-sobe" style="animation-delay:1.2s">${coracao(52, 34)}</g>`;
    },
  };

  const IC = {
    carro: ['..OOOOOO....', '.OBBOBBBO...', 'OOOOOOOOOOO.', 'ORRRRRRRRRRO', 'ORRRRRRRRRYO', 'OOOOOOOOOOOO', '.OWO....OWO.', '..O......O..'],
    aviao: ['.....O......', '....OBO.....', '....OBO.....', '.OOOOBOOOOO.', 'OBBBBBBBBBBO', '.OOOOBOOOOO.', '....OBO.....', '...OBBBO....', '....OOO.....'],
    cinema: ['OOOOOOOOOOOO', 'OYOYOYOYOYOO', 'OOOOOOOOOOOO', 'OWWWWWWWWWWO', 'OWWWWPPWWWWO', 'OWWWWWWWWWWO', 'OOOOOOOOOOOO', 'OYOYOYOYOYOO', 'OOOOOOOOOOOO'],
    restaurante: ['O.O.O....OO.', 'O.O.O...OWWO', 'OOOOO...OWWO', '..O.....OWWO', '..O......OO.', '..O......O..', '..O......O..', '..O......O..'],
    bar: ['OOOOOOOOOO..', 'OYYYYYYYYO..', '.OYYYYYYO...', '..OYYYYO....', '...OYYO.....', '....OO......', '....OO......', '..OOOOOO....'],
    passeio: ['....OOOO....', '...OGGGGO...', '..OGGGGGGO..', '..OGGGGGGO..', '...OGGGGO...', '.....OO.....', '.....OO.....', '..OOOOOOOO..'],
  };
  const PIC = { O: '#1E1E1E', B: '#3C8DDE', R: '#E04848', Y: '#FFD23F', W: '#FFFFFF', P: '#FF5C85', G: '#3DB56A' };
  const icone = t => `<svg class="lz-ic" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${Pixel.grade(IC[t], PIC, 0, (12 - IC[t].length) / 2 | 0)}</svg>`;
  const dataLonga = r => { const d = U.parse(r.data); return `${SEMANA[d.getDay()].toLowerCase()}, ${d.getDate()} de ${MESES[d.getMonth()].toLowerCase()}${r.hora ? ' às ' + r.hora : ''}`; };
  const lista = () => (Store.get().lazer || []).filter(r => !r.removido);

  /* ---------- tela da aba ---------- */
  function render(el) {
    const todos = lista();
    const futuros = todos.filter(r => !r.feito && Lazer.faltam(r) >= 0).sort((a, b) => a.data.localeCompare(b.data));
    const p = futuros[0];
    const tot = U.soma(futuros, Lazer.total), gua = U.soma(futuros, r => Math.min(r.guardado || 0, Lazer.total(r)));
    const mostrar = todos.filter(r => filtro === 'todos' || r.tipo === filtro).sort((a, b) => (a.feito - b.feito) || a.data.localeCompare(b.data));
    el.innerHTML = `
    <section class="pagina">
      <header class="pagina-topo">
        <div><h1>🎡 Lazer</h1><p class="sub-titulo">Encontros, viagens, cinema, jantares e rolês: tudo planejado a dois.</p></div>
        <button class="btn primario" id="lzNovo">＋ Novo rolê</button>
      </header>
      ${p ? `<button class="lz-vitrine" id="lzVitrine">
        <span class="lz-cena">${svg(CENAS[p.tipo]())}</span>
        <span class="lz-vit-info"><small>Próximo rolê · ${T[p.tipo].nome}</small><b class="lz-vit-tit">${U.esc(p.titulo)}</b>
          <span class="lz-conta">${Lazer.faltam(p)}<small> ${Lazer.faltam(p) === 1 ? 'dia' : 'dias'} · ${dataLonga(p)}</small></span>
          ${Lazer.total(p) ? `<span class="barra ${Lazer.pct(p) >= 100 ? 'lz-cheia' : ''}"><i style="width:${Lazer.pct(p)}%"></i></span>
          <span class="lz-num"><span>Guardado <b>${U.money(p.guardado)}</b></span><span>de <b>${U.money(Lazer.total(p))}</b></span></span>` : '<span class="lz-num">Rolê sem custo 💚</span>'}
          <span class="btn mini">Abrir o ingresso</span></span></button>`
        : `<div class="vazio-grande"><span>🎟️</span><p>Nenhum rolê marcado ainda.<br>Que tal planejar o próximo encontro?</p></div>`}
      <div class="tiles lz-resumo">
        <div class="tile"><small>Rolês marcados</small><b>${futuros.length}</b></div>
        <div class="tile"><small>Custo previsto</small><b>${U.money(tot)}</b></div>
        <div class="tile ok"><small>Já guardado</small><b>${U.money(gua)}</b></div>
        <div class="tile aviso"><small>Falta guardar</small><b>${U.money(tot - gua)}</b></div>
      </div>
      <div class="lz-filtros">${[['todos', 'Todos']].concat(Object.entries(T).map(([k, v]) => [k, v.nome])).map(([k, n]) => `<button class="lz-chip ${filtro === k ? 'on' : ''}" data-f="${k}">${k !== 'todos' ? icone(k) : ''}${n}</button>`).join('')}</div>
      <div class="lz-ingressos">${mostrar.map(r => { const d = U.parse(r.data); return `<button class="lz-ingresso ${r.feito ? 'feito' : ''}" data-id="${r.id}" style="--cor:${T[r.tipo].cor}">
        <span class="lz-canhoto">${icone(r.tipo)}<b>${d.getDate()}</b><small>${MESES_CURTO[d.getMonth()]}</small></span>
        <span class="lz-ing-corpo"><b class="lz-ing-tit">${U.esc(r.titulo)}</b><small>${U.esc(r.local || 'A combinar')}${r.hora ? ' · ' + r.hora : ''} · ${Lazer.quando(r)}</small>
        ${Lazer.total(r) ? `<span class="barra ${Lazer.pct(r) >= 100 ? 'lz-cheia' : ''}"><i style="width:${Lazer.pct(r)}%"></i></span><small>${U.money(r.guardado)} de ${U.money(Lazer.total(r))}</small>` : '<small>Sem custo</small>'}
        <span><span class="tag ${r.por.toLowerCase()}">ideia de ${U.esc(Store.nome(r.por))}</span></span></span></button>`; }).join('') || '<p class="vazio">Nenhum rolê desse tipo ainda.</p>'}</div>
    </section>`;
    U.$('#lzNovo', el).onclick = novo;
    const v = U.$('#lzVitrine', el); if (v) v.onclick = () => abrir(p.id);
    U.$$('[data-f]', el).forEach(b => b.onclick = () => { filtro = b.dataset.f; App.render(); });
    U.$$('.lz-ingresso', el).forEach(b => b.onclick = () => abrir(b.dataset.id));
  }

  /* Muda um rolê e mantém Agenda/Contas em dia */
  function mudar(id, fn, op) {
    Store.atualizar(s => { s.lazer = s.lazer || []; const r = s.lazer.find(x => x.id === id); if (!r) return; fn(r, s); Lazer.vincular(s, r); }, op);
  }

  /* ---------- ingresso aberto: cena animada + planejamento ---------- */
  let aba = 'resumo', mapa = null;
  function abrir(id, abaIni = 'resumo') {
    aba = abaIni;
    const r0 = lista().find(x => x.id === id); if (!r0) return;
    const m = U.modal({ titulo: `🎟️ ${U.esc(r0.titulo)}`, largo: true, corpo: '', aoFechar: () => { desligar(); mapa = null; } });
    m.el.innerHTML = `<div class="lz-cena lz-topo" id="lzCena">${svg(CENAS[r0.tipo]())}<button class="btn mini lz-rever" id="lzRever">▶ Ver de novo</button></div><div class="lz-det" id="lzDet"></div>`;
    U.$('#lzRever', m.el).onclick = () => { const r = lista().find(x => x.id === id); U.$('#lzCena svg', m.el).outerHTML = svg(CENAS[r.tipo]()); };
    const det = U.$('#lzDet', m.el);
    const desligar = Store.assinar(() => setTimeout(() => { if (aba !== 'rota') desenhar(); }, 0));
    function desenhar() {
      const r = lista().find(x => x.id === id); if (!r) return m.fechar();
      const t = Lazer.total(r), ativo = document.activeElement?.id;
      const abas = [['resumo', 'Resumo'], ['prog', 'Programação'], ['check', 'Checklist'], ['custos', 'Custos'], ['rota', 'Trajeto'], ['sites', 'Sites e fotos']];
      let c = '';
      if (aba === 'resumo') c = `<ul class="lista-check lz-lista">${[['Quando', `${dataLonga(r)} (${Lazer.quando(r)})`], ['Onde', U.esc(r.local || 'A combinar')], ['Ideia de', U.esc(Store.nome(r.por))], ['Custo', t ? `${U.money(t)} · ${Lazer.pct(r)}% guardado` : 'Sem custo'], ['Checklist', `${r.check.filter(x => x.feito).length} de ${r.check.length} feitos`]].map(([k, v]) => `<li><b class="lz-hora">${k}</b><span>${v}</span></li>`).join('')}</ul>
        <div class="botoes"><button class="btn" id="lzEditar">✏️ Editar dados</button><button class="btn ${r.feito ? '' : 'primario'}" id="lzFeito">${r.feito ? '↩️ Ainda não fomos' : '✔ Rolê feito!'}</button><button class="btn perigo" id="lzApagar">🗑️ Apagar</button></div>`;
      if (aba === 'prog') c = `<ul class="lista-check lz-lista">${r.prog.map(p => `<li><b class="lz-hora">${U.esc(p.hora)}</b><span>${U.esc(p.texto)}</span><button class="btn-icone" data-del="prog" data-i="${p.id}" aria-label="Remover">✕</button></li>`).join('') || '<li><span class="vazio">Monte o roteiro: horário e o que vão fazer.</span></li>'}</ul>
        <form class="linha-form" id="lzFProg"><input id="lzPHora" placeholder="Quando (ex.: Sáb 14:00)" style="max-width:11em" required><input id="lzPTxt" placeholder="O que vão fazer" required><button class="btn">＋</button></form>`;
      if (aba === 'check') { const f = r.check.filter(x => x.feito).length; c = `<div class="barra"><i style="width:${r.check.length ? f / r.check.length * 100 : 0}%"></i></div><ul class="lista-check lz-lista" style="margin-top:10px">${r.check.map(x => `<li><label><input type="checkbox" data-chk="${x.id}" ${x.feito ? 'checked' : ''}><span>${U.esc(x.texto)}</span></label><button class="btn-icone" data-del="check" data-i="${x.id}" aria-label="Remover">✕</button></li>`).join('')}</ul>
        <form class="linha-form" id="lzFChk"><input id="lzCTxt" placeholder="Novo item (ex.: levar carregador)" required><button class="btn">＋</button></form>`; }
      if (aba === 'custos') {
        const falta = Math.max(0, t - (r.guardado || 0));
        c = `<div class="rolagem"><table class="tabela"><tbody>${r.custos.map(x => `<tr><td>${U.esc(x.item)}</td><td class="lz-dir">${U.money(x.valor)} <button class="btn-icone" data-del="custos" data-i="${x.id}" aria-label="Remover">✕</button></td></tr>`).join('') || '<tr><td colspan="2" class="vazio">Sem custos ainda.</td></tr>'}</tbody>
          <tfoot><tr class="linha-total"><td><b>Total</b></td><td class="lz-dir"><b>${U.money(t)}</b></td></tr></tfoot></table></div>
          <form class="linha-form" id="lzFCusto"><input id="lzCItem" placeholder="Item (ex.: ingressos)" required><input id="lzCVal" type="number" min="0" step="0.01" placeholder="R$" style="max-width:8em" required><button class="btn">＋</button></form>
          <h3 class="sub">💰 Dinheiro guardado</h3><div class="barra ${Lazer.pct(r) >= 100 ? 'lz-cheia' : ''}"><i style="width:${Lazer.pct(r)}%"></i></div>
          <p class="lz-num"><span><b>${U.money(r.guardado)}</b> guardado</span><span>${falta ? `faltam <b>${U.money(falta)}</b> · ${U.money(Lazer.mensal(r))} por mês até lá` : 'tudo guardado! 🎉'}</span></p>
          <form class="linha-form" id="lzFGuardar"><input id="lzGVal" type="number" min="0" step="0.01" placeholder="Quanto guardar agora (R$)" required><button class="btn primario">Guardar</button></form>
          <p class="dica">${r.vinc.financas ? `Ao guardar, entra em <b>Finanças</b> deste mês como investimento "Lazer: ${U.esc(r.titulo)}" (sai do saldo de quem está usando o app).` : 'Finanças desligado para este rolê.'} ${r.vinc.conta && falta ? `Em <b>Contas</b> fica a "Reserva rolê" de ${U.money(Lazer.mensal(r))} por mês até a data; marcar como paga também guarda aqui.` : ''}</p>`;
      }
      if (aba === 'rota') c = `<div class="lz-busca"><form class="linha-form" id="lzFBusca"><input id="lzBusca" placeholder="Buscar endereço ou lugar (ex.: Pico do Itapeva)" required><button class="btn">🔎</button></form><div id="lzResultados"></div></div>
        <div class="lz-mapa" id="lzMapa"><p class="vazio">Carregando o mapa…</p></div>
        <p class="dica">Toque no mapa ou busque um endereço para pôr uma parada. A linha verde liga as paradas na ordem.</p>
        <ol class="lista-check lz-lista" id="lzParadas"></ol><p class="lz-num" id="lzDist"></p>`;
      if (aba === 'sites') c = `<ul class="lista-check lz-lista">${r.sites.map(x => `<li><span>🔗</span><a href="${/^https?:\/\//.test(x.url) ? U.esc(x.url) : '#'}" target="_blank" rel="noopener">${U.esc(x.nome)}</a><button class="btn-icone" data-del="sites" data-i="${x.id}" aria-label="Remover">✕</button></li>`).join('') || '<li><span class="vazio">Nenhum site ainda (reserva, ingressos, cardápio…).</span></li>'}</ul>
        <form class="linha-form" id="lzFSite"><input id="lzSNome" placeholder="Nome (ex.: reserva)" required><input id="lzSUrl" type="url" placeholder="https://" required><button class="btn">＋</button></form>
        <h3 class="sub">📷 Fotos e inspirações</h3><label class="upload"><input type="file" accept="image/*" multiple id="lzFotos"><span>＋ Adicionar fotos</span></label>
        <div class="galeria">${r.fotos.map(f => `<div class="foto"><img data-foto="${f}" alt=""><button class="btn-icone" data-tirar-foto="${f}" aria-label="Remover foto">✕</button></div>`).join('')}</div>`;
      det.innerHTML = `<div class="lz-meta"><span class="tag">${T[r.tipo].nome}</span><span class="tag ok">${Lazer.quando(r)}</span><span class="tag ${r.por.toLowerCase()}">ideia de ${U.esc(Store.nome(r.por))}</span></div>
        <div class="lz-vinc">${[['agenda', '📅 Marcado na Agenda'], ['conta', '💸 Reserva em Contas'], ['financas', '📊 Abate em Finanças']].map(([k, n]) => `<label><input type="checkbox" data-vinc="${k}" ${r.vinc[k] ? 'checked' : ''}>${n}</label>`).join('')}</div>
        <div class="lz-abas">${abas.map(([k, n]) => `<button class="${aba === k ? 'on' : ''}" data-aba="${k}">${n}</button>`).join('')}</div>${c}`;
      if (ativo) U.$('#' + ativo, det)?.focus();
      Fotos.hidratar(det);
      ligar(r);
    }
    function ligar(r) {
      const form = (sel, fn) => { const f = U.$(sel, det); if (f) f.onsubmit = e => { e.preventDefault(); fn(); }; };
      U.$$('[data-aba]', det).forEach(b => b.onclick = () => { aba = b.dataset.aba; mapa = null; desenhar(); });
      U.$$('[data-vinc]', det).forEach(b => b.onchange = () => mudar(id, x => { x.vinc[b.dataset.vinc] = b.checked; }, { registrar: false }));
      U.$$('[data-del]', det).forEach(b => b.onclick = () => mudar(id, x => { x[b.dataset.del] = x[b.dataset.del].filter(i => i.id !== b.dataset.i); }, { registrar: false }));
      U.$$('[data-chk]', det).forEach(b => b.onchange = () => mudar(id, x => { x.check.find(i => i.id === b.dataset.chk).feito = b.checked; }));
      form('#lzFProg', () => mudar(id, x => x.prog.push({ id: U.uid(), hora: U.$('#lzPHora').value.trim(), texto: U.$('#lzPTxt').value.trim() })));
      form('#lzFChk', () => mudar(id, x => x.check.push({ id: U.uid(), texto: U.$('#lzCTxt').value.trim(), feito: false })));
      form('#lzFCusto', () => mudar(id, x => x.custos.push({ id: U.uid(), item: U.$('#lzCItem').value.trim(), valor: U.num(U.$('#lzCVal').value) })));
      form('#lzFGuardar', () => { const v = U.num(U.$('#lzGVal').value); if (v > 0) { mudar(id, (x, s) => Lazer.guardar(s, x, v, 'lzg-' + U.uid())); U.toast(`💰 ${U.money(v)} guardado para "${U.esc(r.titulo)}"`); } });
      form('#lzFSite', () => mudar(id, x => x.sites.push({ id: U.uid(), nome: U.$('#lzSNome').value.trim(), url: U.$('#lzSUrl').value.trim() })));
      const fotos = U.$('#lzFotos', det);
      if (fotos) fotos.onchange = async ev => {
        const ids = [];
        for (const f of [...ev.target.files]) { try { const d = await Fotos.reduzir(f); const fid = U.uid(); await Fotos.salvar(fid, d); ids.push(fid); } catch (e) { U.toast('Não consegui ler uma das imagens.', 'erro'); } }
        if (ids.length) mudar(id, x => x.fotos.push(...ids));
      };
      U.$$('[data-tirar-foto]', det).forEach(b => b.onclick = () => { Fotos.apagar(b.dataset.tirarFoto); mudar(id, x => { x.fotos = x.fotos.filter(f => f !== b.dataset.tirarFoto); }, { registrar: false }); });
      const ed = U.$('#lzEditar', det); if (ed) ed.onclick = () => formulario(r);
      const fe = U.$('#lzFeito', det); if (fe) fe.onclick = () => {
        mudar(id, (x, s) => { x.feito = !x.feito; Amor.somar(s, x.feito ? 15 : -15, 'lazer'); });
        if (!r.feito) { const b = fe.getBoundingClientRect(); U.coracoes(b.left + b.width / 2, b.top, 8); U.toast('🎉 Rolê feito! +15 de amor'); }
      };
      const ap = U.$('#lzApagar', det); if (ap) ap.onclick = async () => {
        if (!(await U.confirmar(`Apagar o rolê "${r.titulo}"? A data sai da Agenda e a reserva sai de Contas.`))) return;
        r.fotos.forEach(f => Fotos.apagar(f));
        Store.atualizar(s => { const x = s.lazer.find(i => i.id === id); x.removido = true; Lazer.vincular(s, x); s.lazer = s.lazer.filter(i => i.id !== id); }, { registrar: false });
      };
      if (aba === 'rota') MapaLazer.montar(det, r, paradas => mudar(id, x => { x.rota = paradas; }, { registrar: false }));
    }
    desenhar();
    setTimeout(() => det.classList.add('ver'), 1500);
  }

  /* ---------- criar ou editar ---------- */
  function formulario(r = null) {
    const novoRole = !r;
    r = r || { tipo: 'carro', titulo: '', data: U.addDias(U.hoje(), 7), hora: '19:00', local: '', por: eu(), custos: [] };
    const custo = novoRole ? '' : Lazer.total(r);
    const m = U.modal({
      titulo: novoRole ? '🎟️ Novo rolê' : '✏️ Editar rolê', largo: true,
      corpo: `<div class="lz-cena lz-topo" id="lzCenaNova">${svg(CENAS[r.tipo]())}</div>
        <form class="form-grade lz-form" id="lzFNovo">
          <div class="larga lz-tipos">${Object.entries(T).map(([k, v]) => `<label><input type="radio" name="tipo" value="${k}" ${r.tipo === k ? 'checked' : ''}>${icone(k)}<span>${v.nome}</span></label>`).join('')}</div>
          <label class="larga">Título<input name="titulo" required maxlength="60" value="${U.esc(r.titulo)}" placeholder="Ex.: Show no sábado" autofocus></label>
          <label>Data<input name="data" type="date" required value="${r.data}"></label>
          <label>Horário<input name="hora" type="time" value="${r.hora || ''}"></label>
          <label>Onde<input name="local" maxlength="80" value="${U.esc(r.local)}" placeholder="Ex.: Arena da cidade"></label>
          <label>Ideia de<select name="por"><option value="A" ${r.por === 'A' ? 'selected' : ''}>${U.esc(Store.nome('A'))}</option><option value="B" ${r.por === 'B' ? 'selected' : ''}>${U.esc(Store.nome('B'))}</option></select></label>
          ${novoRole ? `<label class="larga">Custo estimado (R$)<input name="custo" type="number" min="0" step="0.01" value="${custo}" placeholder="0 se for de graça"></label>` : ''}
          <div class="larga botoes"><button class="btn primario">${novoRole ? 'Criar rolê e marcar na Agenda' : 'Salvar'}</button></div>
        </form>`,
    });
    U.$$('[name=tipo]', m.el).forEach(i => i.onchange = () => { U.$('#lzCenaNova svg', m.el).outerHTML = svg(CENAS[i.value]()); });
    U.$('#lzFNovo', m.el).onsubmit = ev => {
      ev.preventDefault();
      const f = ev.target, tipo = U.$('[name=tipo]:checked', f).value;
      const dados = { tipo, titulo: f.titulo.value.trim(), data: f.data.value, hora: f.hora.value, local: f.local.value.trim(), por: f.por.value };
      if (novoRole) {
        const c = U.num(f.custo.value), id = U.uid();
        Store.atualizar(s => {
          s.lazer = s.lazer || [];
          const n = { id, ...dados, custos: c ? [{ id: U.uid(), item: 'Custo estimado', valor: c }] : [], guardado: 0, prog: [], check: [], sites: [], rota: [], fotos: [], vinc: { agenda: true, conta: c > 0, financas: true }, feito: false, criado: Date.now() };
          s.lazer.push(n); Lazer.vincular(s, n);
        });
        m.fechar(); U.toast('🎟️ Rolê criado e marcado na Agenda'); abrir(id);
      } else { mudar(r.id, x => Object.assign(x, dados)); m.fechar(); }
    };
  }
  const novo = () => formulario();

  return { render, abrir };
})();

/* Mapa do trajeto: OpenStreetMap (grátis) com Leaflet; busca por endereço (Nominatim) e rota de carro (OSRM) */
const MapaLazer = (() => {
  const V = '1.9.4';
  let pronto = null;
  function carregar() {
    if (pronto) return pronto;
    pronto = new Promise((res, rej) => {
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = `https://cdnjs.cloudflare.com/ajax/libs/leaflet/${V}/leaflet.min.css`; document.head.appendChild(css);
      const s = document.createElement('script'); s.src = `https://cdnjs.cloudflare.com/ajax/libs/leaflet/${V}/leaflet.min.js`; s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
    return pronto;
  }
  const km = (a, b) => { const R = 6371, t = x => x * Math.PI / 180, dLat = t(b.lat - a.lat), dLng = t(b.lng - a.lng); return 2 * R * Math.asin(Math.sqrt(Math.sin(dLat / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dLng / 2) ** 2)); };

  async function montar(det, r, salvar) {
    let paradas = (r.rota || []).filter(p => typeof p.lat === 'number');
    const caixa = U.$('#lzMapa', det), lista = U.$('#lzParadas', det), dist = U.$('#lzDist', det);
    const desenharLista = (extra = '') => {
      lista.innerHTML = paradas.map((p, i) => `<li><b class="lz-hora">${i + 1}</b><span>${U.esc(p.nome)}</span>
        ${i > 0 ? `<button class="btn-icone" data-subir="${i}" aria-label="Subir">⬆️</button>` : ''}<button class="btn-icone" data-tirar="${i}" aria-label="Remover">✕</button></li>`).join('') || '<li><span class="vazio">Nenhuma parada ainda.</span></li>';
      let soma = 0; for (let i = 1; i < paradas.length; i++) soma += km(paradas[i - 1], paradas[i]);
      dist.innerHTML = paradas.length > 1 ? `<span>${paradas.length} paradas</span><span>${extra || `em linha reta: cerca de <b>${soma.toFixed(soma < 10 ? 1 : 0)} km</b>`}</span>` : '';
      U.$$('[data-tirar]', lista).forEach(b => b.onclick = () => { paradas.splice(+b.dataset.tirar, 1); mudou(); });
      U.$$('[data-subir]', lista).forEach(b => b.onclick = () => { const i = +b.dataset.subir; [paradas[i - 1], paradas[i]] = [paradas[i], paradas[i - 1]]; mudou(); });
    };
    let mapa, camada;
    const mudou = () => { salvar(paradas.map(p => ({ ...p }))); desenhar(); };
    async function desenhar() {
      desenharLista();
      if (!mapa) return;
      camada.clearLayers();
      paradas.forEach((p, i) => L.marker([p.lat, p.lng], { icon: L.divIcon({ className: 'lz-pino' + (i === paradas.length - 1 ? ' fim' : ''), html: String(i + 1), iconSize: [26, 26] }) }).bindTooltip(p.nome).addTo(camada));
      if (paradas.length > 1) {
        let linha = paradas.map(p => [p.lat, p.lng]), extra = '';
        if (r.tipo === 'carro' || r.tipo === 'passeio' || r.tipo === 'restaurante' || r.tipo === 'bar' || r.tipo === 'cinema') {
          try {
            const pts = paradas.map(p => `${p.lng},${p.lat}`).join(';');
            const resp = await fetch(`https://router.project-osrm.org/route/v1/driving/${pts}?overview=full&geometries=geojson`);
            const j = await resp.json();
            if (j.routes && j.routes[0]) {
              linha = j.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
              const h = Math.round(j.routes[0].duration / 60);
              extra = `de carro: <b>${(j.routes[0].distance / 1000).toFixed(0)} km</b> · ${h >= 60 ? Math.floor(h / 60) + 'h' + String(h % 60).padStart(2, '0') : h + ' min'}`;
            }
          } catch (e) { /* sem rota: fica a linha reta */ }
        }
        L.polyline(linha, { color: '#1E1E1E', weight: 7, opacity: .25 }).addTo(camada);
        L.polyline(linha, { color: '#2E9E5B', weight: 4, dashArray: r.tipo === 'aviao' ? '8 8' : null }).addTo(camada);
        if (extra) desenharLista(extra);
      }
      if (paradas.length) mapa.fitBounds(L.latLngBounds(paradas.map(p => [p.lat, p.lng])).pad(0.25), { maxZoom: 15 });
    }
    function adicionar(lat, lng, nomeSugerido) {
      U.pedirTexto('📍 Nova parada', 'Nome da parada', nomeSugerido || 'Ex.: Café da estrada').then(nome => {
        if (!nome) return; paradas.push({ id: U.uid(), nome, lat, lng }); mudou();
      });
    }
    desenharLista();
    // busca de endereço
    U.$('#lzFBusca', det).onsubmit = async ev => {
      ev.preventDefault();
      const q = U.$('#lzBusca', det).value.trim(), out = U.$('#lzResultados', det);
      out.innerHTML = '<p class="dica">Buscando…</p>';
      try {
        const res = await (await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=pt-BR&countrycodes=br&q=${encodeURIComponent(q)}`)).json();
        out.innerHTML = res.length ? `<ul class="lista-check lz-lista">${res.map((x, i) => `<li><span>${U.esc(x.display_name)}</span><button class="btn mini" data-res="${i}">＋ Parada</button></li>`).join('')}</ul>` : '<p class="dica">Não achei esse lugar. Tente outro nome ou toque no mapa.</p>';
        U.$$('[data-res]', out).forEach(b => b.onclick = () => { const x = res[+b.dataset.res]; out.innerHTML = ''; paradas.push({ id: U.uid(), nome: x.display_name.split(',').slice(0, 2).join(','), lat: +x.lat, lng: +x.lon }); mudou(); });
      } catch (e) { out.innerHTML = '<p class="dica">Sem internet para buscar agora. Você ainda pode tocar no mapa.</p>'; }
    };
    try {
      await carregar();
      if (!document.body.contains(caixa)) return;
      caixa.innerHTML = '';
      mapa = L.map(caixa, { zoomControl: true }).setView([-23.55, -46.63], 10);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(mapa);
      camada = L.layerGroup().addTo(mapa);
      mapa.on('click', e => adicionar(e.latlng.lat, e.latlng.lng));
      setTimeout(() => mapa.invalidateSize(), 200);
      desenhar();
    } catch (e) {
      caixa.innerHTML = '<p class="vazio">O mapa precisa de internet. Use a busca de endereço acima quando estiver online.</p>';
    }
  }
  return { montar };
})();
