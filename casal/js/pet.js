/* Pet do casal: adoção, necessidades (fome, banho, carinho), cantinho na sala e a tela de cuidados */

const Pet = (() => {
  // quanto cada necessidade cai por hora (100 = cheio)
  const TAXAS = { fome: 5, banho: 2.1, carinho: 4.2 };
  const NEC = { fome: ['🍖', 'Comida'], banho: ['🛁', 'Banho'], carinho: ['💗', 'Carinho'] };
  const COMIDAS = {
    racao: { nome: 'Ração', preco: 0, fome: 30, carinho: 0, so: ['cachorro', 'gato'] },
    sementes: { nome: 'Sementes', preco: 0, fome: 30, carinho: 0, so: ['hamster'] },
    fruta: { nome: 'Frutinha', preco: 2, fome: 20, carinho: 8 },
    petisco: { nome: 'Petisco', preco: 4, fome: 15, carinho: 20 },
    bolo: { nome: 'Bolinho', preco: 10, fome: 55, carinho: 30 },
  };
  const SPR_COMIDA = {
    racao: { l: ['..OOOO..', '.OKKKKO.', 'OKMKKMKO', 'OOOOOOOO', 'ORRRRRRO', '.OOOOOO.'], p: { O: '#1E1E1E', K: '#A86F3A', M: '#7A4A22', R: '#E04848' } },
    sementes: { l: ['..O..O..', '.OYO.OYO', '.OYO.OYO', 'OOOOOOOO', 'OBBBBBBO', '.OOOOOO.'], p: { O: '#1E1E1E', Y: '#F2D19C', B: '#3C8DDE' } },
    fruta: { l: ['....GO..', '...OGO..', '.OOOOOO.', 'ORRRRWRO', 'ORRRRRRO', 'ORRRRRRO', '.ORRRRO.', '..OOOO..'], p: { O: '#1E1E1E', G: '#3DB56A', R: '#E04848', W: '#FFFFFF' } },
    petisco: { l: ['OO....OO', 'OWO..OWO', '.OWWWWO.', '.OWWWWO.', 'OWO..OWO', 'OO....OO'], p: { O: '#1E1E1E', W: '#F3D3A0' } },
    bolo: { l: ['...OO...', '...OY...', '.OOOOOO.', 'OPPPPPPO', 'OWPWWPWO', 'OKKKKKKO', 'OKKKKKKO', 'OOOOOOOO'], p: { O: '#1E1E1E', Y: '#FFD23F', P: '#FF5C85', W: '#FFFFFF', K: '#8B5A35' } },
  };
  const sprComida = k => `<svg viewBox="0 0 8 8" shape-rendering="crispEdges" class="pt-comida-ic">${Pixel.grade(SPR_COMIDA[k].l, SPR_COMIDA[k].p)}</svg>`;
  const GAIOLA_CORES = { azul: '#3C8DDE', rosa: '#F28DB2', verde: '#3DB56A', amarelo: '#F2C230', roxo: '#8E5CC8' };
  const GAIOLA_ITENS = { roda: 'Rodinha', casinha: 'Casinha', tubo: 'Tubo', bebedouro: 'Bebedouro' };

  const eu = () => Local.get().eu || 'A';
  const get = () => Store.get().pet || null;
  const valor = (p, k) => {
    const n = (p && p.nec && p.nec[k]) || { v: 70, t: Date.now() };
    return Math.max(0, Math.min(100, Math.round(n.v - TAXAS[k] * (Date.now() - n.t) / 3600000)));
  };
  const valores = (p = get()) => ({ fome: valor(p, 'fome'), banho: valor(p, 'banho'), carinho: valor(p, 'carinho') });
  const noite = () => { const h = new Date().getHours(); return h >= 23 || h < 7; };
  function humor(p = get(), { acordado = false } = {}) {
    if (!p) return 'neutro';
    if (noite() && !acordado) return 'dormindo';
    const v = valores(p), min = Math.min(v.fome, v.banho, v.carinho);
    if (min < 25) return 'triste';
    if (min >= 65) return 'feliz';
    return 'neutro';
  }
  const sujo = (p = get()) => !!p && valor(p, 'banho') < 35;

  /* Use dentro de Store.atualizar */
  function ajustar(s, k, delta) {
    const p = s.pet; if (!p) return;
    p.nec = p.nec || {};
    const atual = valor(p, k);
    p.nec[k] = { v: Math.max(0, Math.min(100, atual + delta)), t: Date.now() };
  }
  // pontos de amor uma vez por tipo de cuidado, por pessoa, por dia
  function pontuar(s, tipo) {
    const d = Amor.dia(s), q = eu();
    d.pet = d.pet || {};
    const k = tipo + q;
    if (d.pet[k]) return 0;
    d.pet[k] = 1;
    return Amor.somar(s, 5, 'pet');
  }

  /* ---------- desenho no cantinho da sala (entre a planta e o rack) ---------- */
  function gaiolaSVG(p, x, y, esc = 1, hamster = true) {
    const r = [], O = '#1E1E1E', g = p.gaiola || {}, cor = GAIOLA_CORES[g.cor] || GAIOLA_CORES.azul, it = g.itens || {};
    const R = (a, b, w, h, c) => r.push(Pixel.rect(x + a * esc, y + b * esc, w * esc, h * esc, c));
    const mapa = (x0, y0, linhas, pal) => linhas.forEach((l, j) => [...l].forEach((c, i) => { if (c !== '.') R(x0 + i, y0 + j, 1, 1, c === 'O' ? O : pal[c]); }));
    // caixa de acrílico transparente: vidro do fundo, serragem
    R(1, 3, 20, 12, 'rgba(205,235,255,.22)');
    R(1, 13, 20, 2, '#F2D19C'); R(2, 13, 3, 1, '#E3B878'); R(12, 13, 4, 1, '#E3B878');
    if (it.roda) {
      // rodinha vazada: dá para ver através dela
      mapa(2, 5, ['..OOOO..', '.OGGGGO.', 'OGO..OGO', 'OG....GO', 'OG....GO', 'OGO..OGO', '.OGGGGO.', '..OOOO..'], { G: '#C9CED6' });
      R(5, 8, 2, 2, '#8A9099');
    }
    if (it.casinha) mapa(12, 6, ['...OOO...', '..ORRRO..', '.ORRRRRO.', 'OOOOOOOOO', '.OWWWWWO.', '.OWWOOWO.', '.OWWOOWO.'], { R: '#E04848', W: '#FFE8B0' });
    if (it.tubo) { R(1, 3, 11, 1, O); R(1, 5, 11, 1, O); R(1, 4, 11, 1, 'rgba(124,255,176,.55)'); R(11, 3, 1, 3, O); }
    if (it.bebedouro) mapa(18, 3, ['OOO', 'OCO', 'OCO', 'OCO', 'OCO', '.O.', '.O.'], { C: 'rgba(124,196,255,.85)' });
    if (hamster) r.push(`<g transform="translate(${x + 6 * esc} ${y + 4.6 * esc}) scale(${0.42 * esc})">${PetArte.svg(p, { humor: humor(p) })}</g>`);
    // vidro da frente (sem grades): leve reflexo e brilhos
    R(1, 3, 20, 12, 'rgba(220,242,255,.16)');
    R(3, 4, 1, 4, 'rgba(255,255,255,.75)'); R(4, 4, 1, 2, 'rgba(255,255,255,.75)'); R(5, 4, 1, 1, 'rgba(255,255,255,.6)');
    R(18, 11, 1, 2, 'rgba(255,255,255,.55)'); R(17, 12, 1, 1, 'rgba(255,255,255,.45)');
    // quinas do acrílico, tampa colorida e base
    R(0, 3, 1, 12, 'rgba(30,30,30,.5)'); R(21, 3, 1, 12, 'rgba(30,30,30,.5)');
    R(1, 3, 1, 12, 'rgba(255,255,255,.45)');
    R(0, 1, 22, 1, O); R(0, 2, 22, 1, cor); R(1, 2, 20, 1, Pixel.clarear(cor, 0.25)); R(0, 2, 1, 1, O); R(21, 2, 1, 1, O);
    R(0, 15, 22, 3, O); R(1, 16, 20, 1, Pixel.escurecer(cor, 0.2));
    return r.join('');
  }

  function desenhoSala() {
    const p = get(), r = [], O = '#1E1E1E';
    if (!p) {
      // caminha vazia com plaquinha "adote"
      r.push(Pixel.rect(23, 63, 16, 5, O), Pixel.rect(24, 64, 14, 3, '#F28DB2'), Pixel.rect(25, 63, 12, 1, '#FFB3C7'));
      r.push(Pixel.rect(30, 52, 1, 11, '#8B5A35'), Pixel.rect(26, 49, 10, 6, O), Pixel.rect(27, 50, 8, 4, '#FFF4D6'), Pixel.rect(30, 51, 2, 2, '#FF5C85'));
      return `<g class="pet-vazio">${r.join('')}</g>`;
    }
    if (p.especie === 'hamster') return `<g id="petSala">${gaiolaSVG(p, 21, 51, 0.86)}</g>`;
    // caminha + pet sentado (meio tamanho)
    r.push(Pixel.rect(22, 65, 18, 4, O), Pixel.rect(23, 66, 16, 2, '#8E5CC8'), Pixel.rect(23, 65, 16, 1, '#B79CE8'));
    const h = humor(p);
    r.push(`<g id="petSala" class="${h === 'feliz' ? 'pet-abana' : ''}" transform="translate(24.2 53.6) scale(0.56)">${PetArte.svg(p, { humor: h })}</g>`);
    if (h === 'dormindo') r.push('<g class="pet-zz"><text x="37" y="54" font-size="5" fill="#3C8DDE">z</text><text x="40" y="50" font-size="4" fill="#3C8DDE">z</text></g>');
    if (sujo(p)) r.push('<g class="pet-mosca">' + Pixel.rect(38, 55, 1, 1, O) + Pixel.rect(26, 53, 1, 1, O) + '</g>');
    return r.join('');
  }

  /* ---------- adoção / trocar visual ---------- */
  function adotar(editar = false) {
    const atual = get();
    let esp = atual?.especie || 'cachorro', raca = atual?.raca || Object.keys(PetArte.RACAS[esp])[0], pel = atual?.pelagem || 0;
    const m = U.modal({ titulo: editar ? '🐾 Visual do pet' : '🐾 Adotar um pet', largo: true, aoAbrir: mm => desenhar(mm) });
    function desenhar(mm) {
      const rs = PetArte.RACAS[esp];
      if (!rs[raca]) { raca = Object.keys(rs)[0]; pel = 0; }
      const prev = { especie: esp, raca, pelagem: pel, acessorio: atual?.acessorio };
      const nome = U.$('#ptNome', mm.el)?.value ?? atual?.nome ?? '';
      mm.render(`
        <div class="pt-adocao">
          <div class="pt-adocao-previa"><svg viewBox="0 0 24 26" shape-rendering="crispEdges">${PetArte.svg(prev, { humor: 'feliz' })}</svg>
            <b>${U.esc(rs[raca].nome)}</b><small>${U.esc(rs[raca].pel[pel]?.n || '')}</small></div>
          <div class="pt-adocao-opcoes">
            <div class="segmentado">${Object.entries(PetArte.ESPECIES).map(([k, n]) => `<button class="${k === esp ? 'ativo' : ''}" data-esp="${k}">${n}</button>`).join('')}</div>
            <h4>Raça</h4>
            <div class="pt-racas">${Object.entries(rs).map(([k, r]) => `<button class="pt-raca ${k === raca ? 'ativo' : ''}" data-raca="${k}" title="${U.esc(r.nome)}"><svg viewBox="0 0 24 26" shape-rendering="crispEdges">${PetArte.svg({ especie: esp, raca: k, pelagem: 0 })}</svg><span>${U.esc(r.nome)}</span></button>`).join('')}</div>
            ${rs[raca].pel.length > 1 ? `<h4>Pelagem</h4><div class="opcoes">${rs[raca].pel.map((p, i) => `<button class="opcao-txt ${i === pel ? 'ativo' : ''}" data-pel="${i}">${U.esc(p.n)}</button>`).join('')}</div>` : ''}
            <label class="pt-nome-campo">Nome do pet<input id="ptNome" maxlength="18" placeholder="Ex.: Paçoca" value="${U.esc(nome)}"></label>
            <button class="btn primario" id="ptAdotar">${editar ? 'Salvar visual' : '💚 Adotar'}</button>
            ${esp === 'hamster' ? '<p class="dica">O hamster mora numa gaiola que dá para enfeitar com itens da lojinha.</p>' : ''}
          </div>
        </div>`);
      U.$$('[data-esp]', mm.el).forEach(b => b.onclick = () => { esp = b.dataset.esp; raca = Object.keys(PetArte.RACAS[esp])[0]; pel = 0; desenhar(mm); });
      U.$$('[data-raca]', mm.el).forEach(b => b.onclick = () => { raca = b.dataset.raca; pel = 0; desenhar(mm); });
      U.$$('[data-pel]', mm.el).forEach(b => b.onclick = () => { pel = +b.dataset.pel; desenhar(mm); });
      U.$('#ptAdotar', mm.el).onclick = () => {
        const n = U.$('#ptNome', mm.el).value.trim() || (esp === 'gato' ? 'Miau' : esp === 'hamster' ? 'Bolinha' : 'Totó');
        Store.atualizar(s => {
          if (s.pet && editar) { Object.assign(s.pet, { especie: esp, raca, pelagem: pel, nome: n }); return; }
          const agora = Date.now();
          s.pet = { especie: esp, raca, pelagem: pel, nome: n, adotado: agora, por: eu(), acessorio: 'nenhum', gaiola: { cor: 'azul', itens: {} }, recorde: null,
            nec: { fome: { v: 80, t: agora }, banho: { v: 100, t: agora }, carinho: { v: 70, t: agora } } };
        });
        mm.fechar();
        if (!editar) { U.toast(`🐾 ${U.esc(n)} chegou no cantinho! Cuidem bem dele 💚`, 'festa'); setTimeout(abrir, 300); }
        else if (tela) atualizarTela();
      };
    }
    return m;
  }

  /* ---------- tela de cuidados ---------- */
  let tela = null, modo = 'carinho', temp = null, tempAte = 0, quadro = 0, anim = null, desinscrever = null, ultimoCarinho = 0, espuma = 0;

  function abrir() {
    if (!get()) return adotar();
    if (tela) return;
    modo = 'carinho';
    tela = document.createElement('div');
    tela.className = 'pt-tela';
    tela.innerHTML = `
      <header class="pt-topo">
        <button class="pt-fechar" aria-label="Voltar">✕</button>
        <div class="pt-necs">${Object.entries(NEC).map(([k, [ic, n]]) => `<div class="pt-nec" data-nec="${k}" title="${n}"><span>${ic}</span><i><b></b></i></div>`).join('')}</div>
        <button class="pt-moedas" aria-label="Lojinha">${Moeda.icone()}<b></b></button>
      </header>
      <div class="pt-palco">
        <div class="pt-nome"></div>
        <div class="pt-balao"></div>
        <div class="pt-pet" aria-label="Pet: toque para fazer carinho"><svg class="pt-svg" viewBox="-4 -6 32 34" shape-rendering="crispEdges"></svg><div class="pt-efeitos"></div></div>
        <div class="pt-dica"></div>
      </div>
      <div class="pt-gaveta"></div>
      <nav class="pt-acoes">
        <button data-acao="comer"><span>🍖</span>Comer</button>
        <button data-acao="banho"><span>🛁</span>Banho</button>
        <button data-acao="carinho" class="on"><span>💗</span>Carinho</button>
        <button data-acao="jogar"><span>🎮</span>Jogar</button>
        <button data-acao="visual"><span>🎀</span>Visual</button>
      </nav>`;
    document.body.appendChild(tela);
    const c = Cena.casa();
    U.$('.pt-palco', tela).style.cssText = `--pt-parede:${Pixel.parede(c.parede)};--pt-piso:${(Pixel.PISOS[c.piso] || Pixel.PISOS.mel)[1]}`;
    document.documentElement.classList.add('pt-aberto');
    U.$('.pt-fechar', tela).onclick = fechar;
    U.$('.pt-moedas', tela).onclick = () => Loja.abrir('pet');
    U.$$('[data-acao]', tela).forEach(b => b.onclick = () => acao(b.dataset.acao));
    ligarToque();
    desinscrever = Store.assinar(() => atualizarTela());
    document.addEventListener('keydown', tecla);
    atualizarTela();
    clearInterval(anim);
    anim = setInterval(() => { quadro++; desenharPet(); }, 420);
    requestAnimationFrame(() => tela && tela.classList.add('ver'));
  }
  const tecla = e => { if (e.key === 'Escape' && tela && !U.$('.modal-fundo')) fechar(); };
  function fechar() {
    if (!tela) return;
    clearInterval(anim); desinscrever && desinscrever();
    document.removeEventListener('keydown', tecla);
    tela.remove(); tela = null;
    document.documentElement.classList.remove('pt-aberto');
    App.render();
  }

  function humorTela() {
    if (temp && Date.now() < tempAte) return temp;
    const p = get(), h = humor(p, { acordado: true });
    return quadro % 9 === 0 && h !== 'triste' ? 'piscando' : h;
  }
  function desenharPet() {
    const p = get(); if (!tela || !p) return;
    const svg = U.$('.pt-svg', tela), h = humorTela();
    const pet = p.especie === 'hamster' ? `<g>${gaiolaSVG(p, -4, -6, 1.45, false)}</g>` : '';
    svg.innerHTML = pet + PetArte.svg(p, { humor: h, quadro: h === 'feliz' ? quadro : 0 })
      + (sujo(p) && modo !== 'banho' ? '<g class="pt-sujeira">' + [[5, 15], [17, 19], [9, 21], [15, 8]].map(([x, y]) => Pixel.rect(x, y, 2, 1, '#8B6B4A') + Pixel.rect(x + 1, y + 1, 1, 1, '#8B6B4A')).join('') + '</g>' : '');
    U.$('.pt-pet', tela).classList.toggle('sujo', sujo(p) && modo !== 'banho');
  }
  function frase(p) {
    const v = valores(p), n = U.esc(p.nome);
    if (modo === 'banho') return 'Esfrega, esfrega! 🫧';
    if (v.fome < 35) return `${n} está com fominha… 🍖`;
    if (v.banho < 35) return 'Preciso de um banho! 🛁';
    if (v.carinho < 35) return 'Me dá um carinho? 💗';
    const ok = ['Amo vocês dois! 💚', 'Bora jogar? 🎮', 'Que dia gostoso! ☀️', 'Cadê meu petisco? 😋', `${U.esc(Store.nome(eu()))}, você é demais!`];
    return ok[Math.floor(Date.now() / 20000) % ok.length];
  }
  function atualizarTela() {
    const p = get(); if (!tela) return;
    if (!p) return fechar();
    const v = valores(p);
    U.$$('.pt-nec', tela).forEach(el => { const k = el.dataset.nec; const b = U.$('b', el); b.style.width = v[k] + '%'; el.classList.toggle('baixo', v[k] < 30); });
    U.$('.pt-moedas b', tela).textContent = Moeda.saldo();
    U.$('.pt-nome', tela).innerHTML = `<b>${U.esc(p.nome)}</b> <small>${U.esc(PetArte.nomeRaca(p))}</small>`;
    U.$('.pt-balao', tela).innerHTML = frase(p);
    U.$('.pt-dica', tela).textContent = modo === 'banho' ? 'Passe o dedo no pet para fazer espuma 🧽' : modo === 'carinho' ? 'Toque ou passe o dedo no pet para fazer carinho' : '';
    U.$$('[data-acao]', tela).forEach(b => b.classList.toggle('on', b.dataset.acao === modo));
    desenharPet();
  }

  function efeito(cls, html, x, y, dur = 1200) {
    const box = U.$('.pt-efeitos', tela); if (!box) return;
    const e = document.createElement('span');
    e.className = 'pt-fx ' + cls; e.innerHTML = html;
    e.style.left = x + '%'; e.style.top = y + '%';
    box.appendChild(e);
    setTimeout(() => e.remove(), dur);
  }
  function rosto(h, ms) { temp = h; tempAte = Date.now() + ms; desenharPet(); }

  function ligarToque() {
    const alvo = U.$('.pt-pet', tela);
    let ativo = false;
    const pos = ev => { const r = alvo.getBoundingClientRect(); return [((ev.clientX - r.left) / r.width) * 100, ((ev.clientY - r.top) / r.height) * 100]; };
    const tocar = ev => {
      const [x, y] = pos(ev);
      if (modo === 'banho') {
        efeito('bolha', '', x - 4 + Math.random() * 8, y - 4 + Math.random() * 8, 2600);
        espuma++;
        if (espuma === 16) U.$('.pt-dica', tela).innerHTML = '<button class="btn primario mini" id="ptEnxaguar">🚿 Enxaguar</button>';
        const bt = U.$('#ptEnxaguar', tela); if (bt) bt.onclick = enxaguar;
        if (espuma >= 30) enxaguar();
        return;
      }
      const agora = Date.now();
      if (agora - ultimoCarinho < 260) return;
      ultimoCarinho = agora;
      efeito('coracao', '💗', x, y);
      rosto('feliz', 900);
      Store.atualizar(s => { ajustar(s, 'carinho', 5); pontuar(s, 'carinho'); });
    };
    alvo.addEventListener('pointerdown', ev => { ativo = true; alvo.setPointerCapture?.(ev.pointerId); tocar(ev); });
    alvo.addEventListener('pointermove', ev => { if (ativo) tocar(ev); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => alvo.addEventListener(t, () => { ativo = false; }));
  }

  function enxaguar() {
    if (modo !== 'banho') return;
    modo = 'enxague';
    const box = U.$('.pt-efeitos', tela);
    for (let i = 0; i < 18; i++) efeito('gota', '', 8 + Math.random() * 84, -10 - Math.random() * 30, 1400);
    setTimeout(() => {
      if (!tela) return;
      box.querySelectorAll('.bolha').forEach(b => b.remove());
      for (let i = 0; i < 6; i++) efeito('brilho', '✨', 10 + Math.random() * 80, 10 + Math.random() * 70, 1400);
      rosto('feliz', 1600);
      espuma = 0; modo = 'carinho';
      let ganhou = 0;
      Store.atualizar(s => { ajustar(s, 'banho', 100); ganhou = pontuar(s, 'banho'); });
      U.toast(`🛁 ${U.esc(get().nome)} está cheirosinho!${ganhou ? ' +5 de amor' : ''}`);
    }, 1300);
  }

  function gaveta(html) {
    const g = U.$('.pt-gaveta', tela);
    g.innerHTML = html; g.classList.toggle('aberta', !!html);
  }

  function acao(a) {
    const p = get();
    if (a === 'jogar') { gaveta(''); return PulaPet.abrir(); }
    if (a === 'banho') {
      gaveta(''); modo = 'banho'; espuma = 0;
      if (valor(p, 'banho') >= 98) U.toast(`${U.esc(p.nome)} já está limpinho, mas um banho extra não faz mal 🫧`);
      return atualizarTela();
    }
    if (a === 'carinho') { gaveta(''); modo = 'carinho'; return atualizarTela(); }
    if (a === 'comer') { modo = 'comer'; atualizarTela(); return gavetaComida(); }
    if (a === 'visual') { modo = 'visual'; atualizarTela(); return gavetaVisual(); }
  }

  function gavetaComida() {
    const p = get();
    const lista = Object.entries(COMIDAS).filter(([, c]) => !c.so || c.so.includes(p.especie));
    gaveta(`<div class="pt-bandeja">${lista.map(([k, c]) => `<button class="pt-item" data-comida="${k}">${sprComida(k)}<b>${c.nome}</b><small>${c.preco ? `${Moeda.icone()} ${c.preco}` : 'grátis'}</small></button>`).join('')}</div>`);
    U.$$('[data-comida]', tela).forEach(b => b.onclick = () => comer(b.dataset.comida));
  }
  function comer(k) {
    const c = COMIDAS[k], p = get();
    if (valor(p, 'fome') >= 96) { U.$('.pt-balao', tela).textContent = 'Tô cheinho! 😋'; rosto('feliz', 900); return; }
    if (c.preco && Moeda.saldo() < c.preco) { U.toast(`Faltam ${c.preco - Moeda.saldo()} lovecoins para o ${c.nome.toLowerCase()} 🪙`, 'erro'); return; }
    const box = U.$('.pt-efeitos', tela);
    const f = document.createElement('span');
    f.className = 'pt-fx comida'; f.innerHTML = sprComida(k);
    box.appendChild(f);
    requestAnimationFrame(() => f.classList.add('vai'));
    setTimeout(() => {
      f.remove();
      let n = 0;
      const mastiga = setInterval(() => { rosto(n % 2 ? 'feliz' : 'comendo', 400); if (++n >= 5) clearInterval(mastiga); }, 220);
      for (let i = 0; i < 4; i++) efeito('farelo', '', 44 + Math.random() * 12, 52 + Math.random() * 8, 900);
      let ganhou = 0;
      Store.atualizar(s => {
        if (c.preco) Moeda.gastar(s, c.preco, `${c.nome} para ${s.pet.nome}`);
        ajustar(s, 'fome', c.fome); if (c.carinho) ajustar(s, 'carinho', c.carinho);
        ganhou = pontuar(s, 'comida');
      });
      if (ganhou) U.toast(`🍖 ${U.esc(get().nome)} comeu! +5 de amor`);
    }, 650);
  }

  function gavetaVisual() {
    const p = get();
    const accs = Object.entries(PetArte.ACESSORIOS);
    const [accAtual, corAtual = 'vermelho'] = String(p.acessorio || 'nenhum').split(':');
    let html = `<div class="pt-visual"><h4>Acessório</h4><div class="pt-bandeja">${accs.map(([k, n]) => {
      const tem = k === 'nenhum' || Loja.tem('pet', k);
      const item = Loja.item('pet:' + k);
      return `<button class="pt-item ${k === accAtual ? 'on' : ''} ${tem ? '' : 'bloq'}" data-acc="${k}"><svg viewBox="0 0 24 26" shape-rendering="crispEdges">${PetArte.svg({ ...p, acessorio: k === 'nenhum' ? 'nenhum' : k + ':' + corAtual }, { humor: 'feliz' })}</svg><b>${n}</b><small>${tem ? (k === accAtual ? 'usando' : 'usar') : `🔒 ${item ? item.preco : ''}`}</small></button>`;
    }).join('')}</div>`;
    if (accAtual !== 'nenhum' && !['coroa', 'oculos'].includes(accAtual)) html += `<h4>Cor</h4><div class="opcoes">${Object.entries(PetArte.CORES_ACC).map(([k, c]) => `<button class="amostra ${k === corAtual ? 'ativo' : ''}" data-cor="${k}" style="--c:${c}" aria-label="${k}"></button>`).join('')}</div>`;
    if (p.especie === 'hamster') {
      const g = p.gaiola || {};
      html += `<h4>Gaiola</h4><div class="opcoes">${Object.entries(GAIOLA_CORES).map(([k, c]) => `<button class="amostra ${k === (g.cor || 'azul') ? 'ativo' : ''}" data-gcor="${k}" style="--c:${c}" aria-label="${k}"></button>`).join('')}</div>
        <div class="pt-bandeja">${Object.entries(GAIOLA_ITENS).map(([k, n]) => { const tem = Loja.tem('gaiola', k); const it = Loja.item('gaiola:' + k); return `<button class="pt-item ${(g.itens || {})[k] ? 'on' : ''} ${tem ? '' : 'bloq'}" data-gitem="${k}"><svg viewBox="0 0 22 18" shape-rendering="crispEdges">${gaiolaSVG({ ...p, gaiola: { cor: g.cor, itens: { [k]: true } } }, 0, 0, 1, false)}</svg><b>${n}</b><small>${tem ? ((g.itens || {})[k] ? 'na gaiola' : 'colocar') : `🔒 ${it ? it.preco : ''}`}</small></button>`; }).join('')}</div>`;
    }
    html += `<div class="botoes"><button class="btn mini" id="ptTrocar">✏️ Nome e raça</button></div></div>`;
    gaveta(html);
    U.$$('[data-acc]', tela).forEach(b => b.onclick = () => {
      const k = b.dataset.acc;
      if (k !== 'nenhum' && !Loja.tem('pet', k)) return Loja.oferecer('pet:' + k, () => gavetaVisual());
      Store.atualizar(s => { s.pet.acessorio = k === 'nenhum' ? 'nenhum' : k + ':' + corAtual; }, { registrar: false });
      gavetaVisual();
    });
    U.$$('[data-cor]', tela).forEach(b => b.onclick = () => { Store.atualizar(s => { s.pet.acessorio = accAtual + ':' + b.dataset.cor; }, { registrar: false }); gavetaVisual(); });
    U.$$('[data-gcor]', tela).forEach(b => b.onclick = () => { Store.atualizar(s => { s.pet.gaiola = { ...(s.pet.gaiola || {}), cor: b.dataset.gcor }; }, { registrar: false }); gavetaVisual(); });
    U.$$('[data-gitem]', tela).forEach(b => b.onclick = () => {
      const k = b.dataset.gitem;
      if (!Loja.tem('gaiola', k)) return Loja.oferecer('gaiola:' + k, () => gavetaVisual());
      Store.atualizar(s => { const g = (s.pet.gaiola = s.pet.gaiola || { cor: 'azul', itens: {} }); g.itens = g.itens || {}; g.itens[k] = !g.itens[k]; }, { registrar: false });
      gavetaVisual();
    });
    U.$('#ptTrocar', tela).onclick = () => adotar(true);
  }

  /* pontuação do joguinho */
  function registrarJogo(s, pts) {
    const p = s.pet; if (!p) return false;
    if (!p.recorde || pts > p.recorde.pts) { p.recorde = { pts, quem: eu(), data: U.hoje() }; return true; }
    return false;
  }

  return { get, abrir, fechar, adotar, desenhoSala, humor, valores, sujo, gaiolaSVG, registrarJogo, TAXAS, aberto: () => !!tela, atualizarTela };
})();
