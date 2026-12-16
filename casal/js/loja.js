/* Lovecoins (a moeda do casal) e a Lojinha do amor */

const Moeda = (() => {
  // lovecoins por ação (desfazer a ação devolve)
  const GANHOS = { tarefa: 2, prioridade: 3, conta: 10, recado: 2, sonho: 5, lazer: 20, indicacao: 3, rega: 2, beijo: 1, mercado: 1, pet: 2 };
  const NOMES = {
    tarefa: '🧹 Tarefa feita', prioridade: '🚨 Prioridade resolvida', conta: '💸 Conta paga', recado: '💌 Recadinho', sonho: '🌈 Passo de sonho',
    lazer: '🎡 Rolê feito', indicacao: '🎬 Indicação concluída', rega: '🪴 Planta regada', beijo: '💋 Beijinho', mercado: '🛒 Mercado', pet: '🐾 Cuidado com o pet',
    dia: '☀️ Entrou no cantinho', ofensiva: '❤️‍🔥 Ofensiva', casa: '🏠 Casa arrumada', casaof: '🧼 Sequência de casa arrumada', jogo: '🎮 Pula-Pet', compra: '🛍️ Compra',
  };
  const LIMITE_JOGO = 60;

  const base = s => (s.coins = s.coins || { saldo: 0, hist: [], marcos: {}, jogo: {} });
  const saldo = () => (Store.get().coins || {}).saldo || 0;

  function somar(s, v, motivo, texto = '') {
    const c = base(s);
    const antes = c.saldo || 0;
    c.saldo = Math.max(0, antes + v);
    const real = c.saldo - antes;
    if (real) {
      c.hist = c.hist || [];
      const ult = c.hist[0];
      // junta ganhos repetidos do mesmo tipo no mesmo dia (ex.: várias tarefas)
      if (ult && ult.m === motivo && !texto && !ult.t && ult.d === U.hoje() && Math.sign(ult.v) === Math.sign(real)) ult.v += real, ult.n = (ult.n || 1) + 1;
      else c.hist.unshift({ d: U.hoje(), v: real, m: motivo, t: texto });
      c.hist = c.hist.slice(0, 80);
    }
    return real;
  }
  const gastar = (s, v, texto) => somar(s, -v, 'compra', texto);
  function porAcao(s, real, motivo) {
    const v = GANHOS[motivo];
    if (!v || !real) return 0;
    return somar(s, real > 0 ? v : -v, motivo);
  }

  /* ---------- marcos: ofensiva (7, 14, 21… dias) e casa arrumada ---------- */
  const sequencia = (temDia, hoje) => { let d = temDia(hoje) ? hoje : U.addDias(hoje, -1), n = 0; while (temDia(d)) { n++; d = U.addDias(d, -1); } return n; };
  const casaArrumada = (s, d) => { const l = (s.tarefas?.dias || {})[d] || []; return l.length > 0 && l.every(t => t.feito); };
  const festas = [];
  function verificar(s) {
    const c = base(s), h = U.hoje(), mk = (c.marcos = c.marcos || {});
    const ativos = new Set(s.diasAtivos || []);
    if (ativos.has(h) && !mk['dia-' + h]) { mk['dia-' + h] = 1; somar(s, 5, 'dia'); }
    const n = sequencia(d => ativos.has(d), h);
    if (ativos.has(h) && n > 0 && n % 7 === 0 && !mk['of-' + h]) {
      mk['of-' + h] = 1;
      const v = (n / 7) * 50;
      somar(s, v, 'ofensiva', `${n} dias seguidos no cantinho`);
      festas.push(`❤️‍🔥 <b>${n} dias de ofensiva!</b> Vocês ganharam <b>${v} lovecoins</b> 🪙`);
    }
    if (casaArrumada(s, h) && !mk['casa-' + h]) {
      mk['casa-' + h] = 1;
      somar(s, 10, 'casa');
      const nc = sequencia(d => casaArrumada(s, d), h);
      if (nc > 0 && nc % 7 === 0) {
        const v = (nc / 7) * 50;
        somar(s, v, 'casaof', `${nc} dias seguidos sem esquecer de arrumar a casa`);
        festas.push(`🧼 <b>${nc} dias de casa arrumada!</b> +<b>${v} lovecoins</b> 🪙`);
      } else festas.push('🏠 Todas as tarefas de hoje feitas! +10 lovecoins 🪙');
    }
    // limpa marcos antigos
    const ks = Object.keys(mk);
    if (ks.length > 150) { const corte = U.addDias(h, -60); ks.forEach(k => { const d = k.slice(k.indexOf('-') + 1); if (d < corte) delete mk[k]; }); }
  }
  function mostrarFestas() { while (festas.length) U.toast(festas.shift(), 'festa'); }

  /* moedas do joguinho, com limite por dia */
  function doJogo(s, n) {
    const c = base(s), h = U.hoje();
    c.jogo = c.jogo || {};
    const ja = c.jogo[h] || 0, pode = Math.max(0, Math.min(n, LIMITE_JOGO - ja));
    c.jogo = { [h]: ja + pode };
    if (pode) somar(s, pode, 'jogo');
    return pode;
  }
  const jogoHoje = () => ((Store.get().coins || {}).jogo || {})[U.hoje()] || 0;

  const icone = (cls = 'lc-ic') => `<svg class="${cls}" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true">${Pixel.grade(['..OOOOOO..', '.OYYYYYYO.', 'OYYPPYPPYO', 'OYPPPPPPYO', 'OYPPPPPPYO', 'OYYPPPPYYO', 'OYYYPPYYYO', 'OYYYYYYYYO', '.OyyyyyyO.', '..OOOOOO..'], { O: '#1E1E1E', Y: '#FFD23F', y: '#E5B520', P: '#FF5C85' })}</svg>`;

  return { GANHOS, NOMES, LIMITE_JOGO, saldo, somar, gastar, porAcao, verificar, mostrarFestas, doJogo, jogoHoje, icone };
})();

const Loja = (() => {
  /* ---------- catálogo ---------- */
  // cada item: id "categoria:chave", preço e como aplicar
  const it = (cat, k, nome, preco, extra = {}) => ({ id: `${cat}:${k}`, cat, k, nome, preco, ...extra });
  const CATS = [
    ['roupa', '👕 Roupas'], ['cabelo', '💇 Cabelo'], ['acessorio', '🎀 Acessórios'], ['cor', '🎨 Cores'], ['moveis', '🛋️ Móveis'],
    ['parede', '🧱 Parede e piso'], ['luz', '💡 Luminárias'], ['planta', '🪴 Plantas'], ['quadro', '🖼️ Quadros'], ['musica', '🎵 Músicas'], ['pet', '🐾 Pet'],
  ];
  const CATALOGO = [
    it('estampa', 'listras', 'Camiseta listrada', 40, { grupo: 'roupa', pessoa: 'estampa' }),
    it('estampa', 'bolinhas', 'Camiseta de bolinhas', 40, { grupo: 'roupa', pessoa: 'estampa' }),
    it('estampa', 'xadrez', 'Camisa xadrez', 60, { grupo: 'roupa', pessoa: 'estampa' }),
    it('estampa', 'coracao', 'Camiseta de coração', 80, { grupo: 'roupa', pessoa: 'estampa' }),
    it('estampa', 'estrela', 'Camiseta estrela', 80, { grupo: 'roupa', pessoa: 'estampa' }),
    it('estampa', 'raio', 'Camiseta raio', 80, { grupo: 'roupa', pessoa: 'estampa' }),
    it('penteado', 'afro', 'Black power', 120, { grupo: 'cabelo', pessoa: 'penteado' }),
    it('penteado', 'chanel', 'Corte chanel', 120, { grupo: 'cabelo', pessoa: 'penteado' }),
    it('penteado', 'chiquinhas', 'Maria-chiquinha', 120, { grupo: 'cabelo', pessoa: 'penteado' }),
    it('penteado', 'raspado', 'Raspadinho', 90, { grupo: 'cabelo', pessoa: 'penteado' }),
    it('acessorio', 'coroa', 'Coroa', 150, { grupo: 'acessorio', pessoa: 'acessorio' }),
    it('acessorio', 'fone', 'Fone de ouvido', 100, { grupo: 'acessorio', pessoa: 'acessorio' }),
    it('acessorio', 'gorro', 'Gorro', 70, { grupo: 'acessorio', pessoa: 'acessorio' }),
    it('acessorio', 'orelhas', 'Orelhinhas de gato', 90, { grupo: 'acessorio', pessoa: 'acessorio' }),
    it('acessorio', 'chapeu', 'Chapéu de palha', 80, { grupo: 'acessorio', pessoa: 'acessorio' }),
    ...['turquesa', 'vinho', 'lavanda', 'coral', 'dourado', 'menta'].map(k => it('cor', k, 'Cor ' + Pixel.CORES[k][0].toLowerCase(), 30, { grupo: 'cor' })),
    it('sofa', 'capitone', 'Sofá capitonê', 250, { grupo: 'moveis', casa: ['sofa', 'estilo'] }),
    it('tv', 'projetor', 'Projetor com telão', 300, { grupo: 'moveis', casa: ['tv', 'estilo'] }),
    it('rack', 'vintage', 'Rack vintage', 200, { grupo: 'moveis', casa: ['rack', 'estilo'] }),
    ...['bolinhas', 'tijolinho', 'xadrez', 'coracoes', 'estrelas'].map(k => it('papel', k, 'Papel de parede ' + Itens.PAPEIS[k].toLowerCase(), 70, { grupo: 'parede', casa: ['papel'] })),
    ...['verdeagua', 'terracota', 'noite', 'grafite'].map(k => it('parede', k, 'Parede ' + Pixel.PAREDES[k][0].toLowerCase(), 50, { grupo: 'parede', casa: ['parede'] })),
    ...['ladrilho', 'taco', 'marmore', 'azulejo'].map(k => it('piso', k, 'Piso ' + Pixel.PISOS[k][0].toLowerCase(), 120, { grupo: 'parede', casa: ['piso'] })),
    it('luz', 'arco', 'Luminária de arco', 140, { grupo: 'luz', casa: ['luz'] }),
    it('luz', 'globo', 'Pendente globo', 120, { grupo: 'luz', casa: ['luz'] }),
    it('luz', 'lava', 'Abajur de lava', 160, { grupo: 'luz', casa: ['luz'] }),
    it('luz', 'pisca', 'Pisca-pisca', 100, { grupo: 'luz', casa: ['luz'] }),
    ...['cacto', 'girassol', 'monstera', 'samambaia', 'orquidea'].map((k, i) => it('planta', k, Itens.PLANTAS[k], [80, 100, 130, 110, 150][i], { grupo: 'planta', casa: ['plantaTipo'] })),
    ...['paisagem', 'lua', 'casal', 'pet', 'abstrato'].map((k, i) => it('quadro', k, 'Quadro ' + Itens.QUADROS[k].toLowerCase(), [60, 60, 90, 90, 60][i], { grupo: 'quadro', casa: ['quadro'] })),
    ...Object.entries(Musica.LOJA || {}).map(([k, f]) => it('musica', k, f.nome, 150, { grupo: 'musica' })),
    ...['coleira', 'laco', 'bandana', 'gravata', 'chapeu', 'oculos', 'coroa'].map((k, i) => it('pet', k, PetArte.ACESSORIOS[k] + ' do pet', [40, 50, 60, 60, 80, 90, 120][i], { grupo: 'pet' })),
    ...Object.entries({ roda: 80, casinha: 100, tubo: 70, bebedouro: 50 }).map(([k, p]) => it('gaiola', k, { roda: 'Rodinha', casinha: 'Casinha', tubo: 'Tubo', bebedouro: 'Bebedouro' }[k] + ' da gaiola', p, { grupo: 'pet', hamster: true })),
  ];
  const PORID = Object.fromEntries(CATALOGO.map(i => [i.id, i]));
  const item = id => PORID[id];
  const compras = () => (Store.get().loja || {}).compras || {};
  // itens que não estão no catálogo são grátis
  const tem = (cat, k) => !PORID[`${cat}:${k}`] || !!compras()[`${cat}:${k}`];

  function comprar(id) {
    const i = PORID[id]; if (!i) return false;
    if (compras()[id]) return true;
    if (Moeda.saldo() < i.preco) { U.toast(`Faltam <b>${i.preco - Moeda.saldo()}</b> lovecoins para ${U.esc(i.nome)} 🪙`, 'erro'); return false; }
    Store.atualizar(s => {
      s.loja = s.loja || { compras: {} };
      s.loja.compras = s.loja.compras || {};
      s.loja.compras[id] = { quem: Local.get().eu || 'A', data: U.hoje() };
      Moeda.gastar(s, i.preco, i.nome);
    }, { registrar: false });
    U.toast(`🛍️ <b>${U.esc(i.nome)}</b> é de vocês!`, 'festa');
    return true;
  }
  async function oferecer(id, depois) {
    const i = PORID[id]; if (!i) return;
    const ok = await U.confirmar(`Comprar <b>${U.esc(i.nome)}</b> por <b>${i.preco} lovecoins</b>? Vocês têm ${Moeda.saldo()}.`, { ok: `Comprar por ${i.preco} 🪙`, perigo: false });
    if (ok && comprar(id) && depois) depois();
  }

  /* aplicar um item comprado */
  function usar(i, pessoa) {
    Store.atualizar(s => {
      s.casa = { ...CASA_PADRAO(), ...(s.casa || {}) };
      if (i.pessoa) s.casa[pessoa] = { ...CASA_PADRAO()[pessoa], ...s.casa[pessoa], [i.pessoa]: i.k };
      else if (i.casa && i.casa.length === 2) s.casa[i.casa[0]] = { ...s.casa[i.casa[0]], [i.casa[1]]: i.k };
      else if (i.casa) s.casa[i.casa[0]] = i.k;
      else if (i.cat === 'pet' && s.pet) s.pet.acessorio = i.k + ':' + (String(s.pet.acessorio || '').split(':')[1] || 'vermelho');
      else if (i.cat === 'gaiola' && s.pet) { s.pet.gaiola = s.pet.gaiola || { cor: 'azul', itens: {} }; s.pet.gaiola.itens = { ...(s.pet.gaiola.itens || {}), [i.k]: true }; }
    }, { registrar: false });
    if (i.cat === 'musica') { Musica.setMudo(false); Musica.tocar(i.k); Store.atualizar(s => { s.casa = { ...CASA_PADRAO(), ...(s.casa || {}) }; s.casa.musica = { faixa: i.k }; }, { registrar: false }); }
    U.toast(`✨ ${U.esc(i.nome)} aplicado!`);
  }
  function emUso(i) {
    const c = Cena.casa(), p = Store.get().pet;
    if (i.pessoa) return ['A', 'B'].filter(q => (c[q] || {})[i.pessoa] === i.k);
    if (i.casa && i.casa.length === 2) return (c[i.casa[0]] || {})[i.casa[1]] === i.k;
    if (i.casa) return c[i.casa[0]] === i.k;
    if (i.cat === 'musica') return c.musica?.faixa === i.k;
    if (i.cat === 'pet') return !!p && String(p.acessorio || '').split(':')[0] === i.k;
    if (i.cat === 'gaiola') return !!p && !!(p.gaiola?.itens || {})[i.k];
    return false;
  }

  /* ---------- prévias ---------- */
  const v = (vb, conteudo) => `<svg viewBox="${vb}" shape-rendering="crispEdges">${conteudo}</svg>`;
  function previa(i) {
    const c = Cena.casa(), quem = Local.get().eu || 'A';
    if (i.pessoa) return v('-2 -2 20 32', Pixel.desenharPersonagem({ ...CASA_PADRAO()[quem], ...c[quem], [i.pessoa]: i.k }));
    if (i.cat === 'cor') return `<span class="lj-cor" style="--c:${Pixel.cor(i.k)}"></span>`;
    if (i.cat === 'sofa') return v('8 62 144 40', Pixel.sofa(i.k, c.sofa.cor));
    if (i.cat === 'tv') return v('28 0 104 56', Pixel.rack(c.rack.estilo, c.rack.cor) + Pixel.tv(i.k, c.tv.cor).svg);
    if (i.cat === 'rack') return v('38 48 84 22', Pixel.rack(i.k, c.rack.cor));
    if (i.cat === 'papel' || i.cat === 'parede') { const r = []; const cor = Pixel.parede(i.cat === 'parede' ? i.k : c.parede); r.push(Pixel.rect(0, 0, 40, 30, cor)); Itens.papel(r, i.cat === 'papel' ? i.k : (c.papel || 'listras'), cor, 40, 32); return v('0 0 40 30', r.join('')); }
    if (i.cat === 'piso') { const r = []; Pixel.desenharPiso(r, i.k, 0, 0, 40, 30); return v('0 0 40 30', r.join('')); }
    if (i.cat === 'luz') { const r = []; Itens.luz(r, i.k); return v(i.k === 'pisca' ? '0 0 60 14' : '136 0 24 70', r.join('')); }
    if (i.cat === 'planta') { const r = [Itens.planta(i.k, false)]; Pixel.caixa(r, 4, 53, 16, 15, '#1E1E1E', '#FFD23F'); return v('0 24 24 46', r.join('')); }
    if (i.cat === 'quadro') { const r = []; Itens.quadro(r, i.k, c); return v('124 6 20 24', r.join('')); }
    if (i.cat === 'musica') { const f = Musica.FAIXAS[i.k] || {}; return `<span class="lj-disco" style="--c:${f.capa || '#3DB56A'}"><i></i></span>`; }
    if (i.cat === 'pet') { const p = Store.get().pet || { especie: 'cachorro', raca: 'srd', pelagem: 0 }; return v('0 0 24 26', PetArte.svg({ ...p, acessorio: i.k + ':vermelho' }, { humor: 'feliz' })); }
    if (i.cat === 'gaiola') { const p = Store.get().pet || { especie: 'hamster', raca: 'sirio', pelagem: 0 }; return v('0 0 22 18', Pet.gaiolaSVG({ ...p, gaiola: { cor: p.gaiola?.cor, itens: { [i.k]: true } } }, 0, 0, 1, false)); }
    return '';
  }

  /* ---------- tela da loja ---------- */
  let aba = 'roupa';
  function abrir(cat) {
    if (cat) aba = CATS.some(([k]) => k === cat) ? cat : aba;
    const m = U.modal({ titulo: `${Moeda.icone('lc-ic grande')} Lojinha do amor`, largo: true, aoAbrir: mm => desenhar(mm) });
    const sair = Store.assinar(() => U.$('.lj-saldo b', m.el) && (U.$('.lj-saldo b', m.el).textContent = Moeda.saldo()));
    const fecharOrig = m.fechar; m.fechar = () => { sair(); fecharOrig(); };
    function desenhar(mm) {
      const rol = U.$('.lj-grade', mm.el)?.scrollTop || 0;
      const cs = compras(), saldo = Moeda.saldo();
      const lista = aba === 'extrato' ? [] : CATALOGO.filter(i => i.grupo === aba && (!i.hamster || (Store.get().pet || {}).especie === 'hamster' || cs[i.id]));
      mm.render(`
        <div class="lj-topo">
          <div class="lj-saldo">${Moeda.icone('lc-ic grande')}<div><b>${saldo}</b><small>lovecoins do casal</small></div></div>
          <button class="btn mini" data-aba="extrato">📜 Como ganhar e extrato</button>
        </div>
        <div class="lj-abas">${CATS.map(([k, n]) => `<button class="${k === aba ? 'on' : ''}" data-aba="${k}">${n}</button>`).join('')}</div>
        ${aba === 'extrato' ? extrato() : `<div class="lj-grade">${lista.map(i => {
          const tem = !!cs[i.id], uso = tem && emUso(i);
          let acao;
          if (!tem) acao = `<button class="btn mini ${saldo >= i.preco ? 'primario' : ''}" data-comprar="${i.id}">${Moeda.icone()} ${i.preco}</button>`;
          else if (i.pessoa) acao = `<div class="lj-quem">${['A', 'B'].map(q => `<button class="btn mini ${uso.includes(q) ? 'usando' : ''}" data-usar="${i.id}" data-p="${q}">${uso.includes(q) ? '✓ ' : ''}${U.esc(Store.nome(q))}</button>`).join('')}</div>`;
          else if (i.cat === 'cor') acao = `<button class="btn mini" data-decorar="1">🎨 Usar no Decorar</button>`;
          else if ((i.cat === 'pet' || i.cat === 'gaiola') && !Store.get().pet) acao = '<small>adote um pet primeiro</small>';
          else acao = `<button class="btn mini ${uso ? 'usando' : ''}" data-usar="${i.id}">${uso ? '✓ Em uso' : i.cat === 'musica' ? '▶ Tocar' : 'Usar'}</button>`;
          return `<div class="lj-item ${tem ? 'tem' : ''}"><div class="lj-prev">${previa(i)}</div><b>${U.esc(i.nome)}</b>${acao}</div>`;
        }).join('')}</div>`}
        <p class="dica">Tudo o que vocês compram é do casal e aparece também em 🎨 Decorar.</p>`);
      const g = U.$('.lj-grade', mm.el); if (g) g.scrollTop = rol;
      U.$$('[data-aba]', mm.el).forEach(b => b.onclick = () => { aba = b.dataset.aba; desenhar(mm); });
      U.$$('[data-comprar]', mm.el).forEach(b => b.onclick = async () => { await oferecer(b.dataset.comprar); desenhar(mm); });
      U.$$('[data-usar]', mm.el).forEach(b => b.onclick = () => { const i = PORID[b.dataset.usar]; usar(i, b.dataset.p); desenhar(mm); if (Pet.aberto()) Pet.atualizarTela(); });
      U.$$('[data-decorar]', mm.el).forEach(b => b.onclick = () => { mm.fechar(); Decorar.abrir(); });
    }
    return m;
  }

  function extrato() {
    const c = Store.get().coins || {}, h = c.hist || [];
    const G = Moeda.GANHOS;
    return `<div class="lj-extrato">
      <div class="caixa-info"><h4>Como ganhar lovecoins</h4>
        <ul class="lj-ganhos">
          <li><span>❤️‍🔥 Ofensiva de 7, 14, 21… dias</span><b>+50, +100, +150…</b></li>
          <li><span>🧼 7, 14, 21… dias seguidos com todas as tarefas feitas</span><b>+50, +100, +150…</b></li>
          <li><span>🏠 Todas as tarefas do dia feitas</span><b>+10</b></li>
          <li><span>💸 Conta paga</span><b>+${G.conta}</b></li>
          <li><span>🎡 Rolê feito</span><b>+${G.lazer}</b></li>
          <li><span>☀️ Entrar no cantinho (1x por dia)</span><b>+5</b></li>
          <li><span>🌈 Passo de sonho · 🎬 indicação · 🚨 prioridade</span><b>+${G.sonho} · +${G.indicacao} · +${G.prioridade}</b></li>
          <li><span>🧹 Tarefa · 💌 recado · 🪴 regar · 🐾 cuidar do pet</span><b>+${G.tarefa} cada</b></li>
          <li><span>🎮 Pegar moedas no Pula-Pet</span><b>até ${Moeda.LIMITE_JOGO} por dia</b></li>
        </ul></div>
      <h4>Últimas movimentações</h4>
      ${h.length ? `<ul class="lj-hist">${h.slice(0, 40).map(x => `<li><span>${Moeda.NOMES[x.m] || x.m}${x.t ? ` · <small>${U.esc(x.t)}</small>` : ''}${x.n > 1 ? ` <small>×${x.n}</small>` : ''}</span><small>${U.dataCurta(x.d)}</small><b class="${x.v > 0 ? 'mais' : 'menos'}">${x.v > 0 ? '+' : ''}${x.v}</b></li>`).join('')}</ul>` : '<p class="vazio">Ainda sem movimentações. Que tal fazer uma tarefa? 🧹</p>'}
    </div>`;
  }

  return { CATALOGO, CATS, item, tem, comprar, oferecer, abrir, compras };
})();
