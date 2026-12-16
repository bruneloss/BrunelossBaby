/* Personalização da casa: bonecos, sofá, TV, rack, paredes e escritório — com prévia ao vivo */

const Decorar = (() => {
  const ROUPAS = { ...Pixel.CORES, branco: ['Branco', '#F4F4F4'] };
  const TAPETES = { nenhum: ['Sem tapete', '#FFFFFF'], ...Pixel.CORES };
  let aba = null, ambiente = 'sala';

  // cat: categoria da lojinha (itens não comprados aparecem com cadeado)
  function opcoes(nome, lista, atual, tipo = 'texto', cat = null) {
    return `<div class="opcoes" role="group" aria-label="${nome}">${Object.entries(lista).map(([k, v]) => {
      const bloq = cat && !Loja.tem(cat, k) && k !== atual;
      const dado = bloq ? `data-loja="${cat}:${k}"` : `data-v="${k}"`;
      const preco = bloq ? ` (${Loja.item(cat + ':' + k)?.preco} lovecoins)` : '';
      if (tipo === 'cor') return `<button class="amostra ${k === atual ? 'ativo' : ''} ${k === 'nenhum' ? 'sem' : ''} ${bloq ? 'bloq' : ''}" ${dado} style="--c:${v[1]}" title="${v[0]}${preco}" aria-label="${v[0]}${preco}"></button>`;
      return `<button class="opcao-txt ${k === atual ? 'ativo' : ''} ${bloq ? 'bloq' : ''}" ${dado} ${bloq ? `title="Na lojinha${preco}"` : ''}>${bloq ? '🔒 ' : ''}${Array.isArray(v) ? v[0] : v}</button>`;
    }).join('')}</div>`;
  }
  const grupo = (titulo, campo, html) => `<div class="grupo-deco" data-campo="${campo}"><h4>${titulo}</h4>${html}</div>`;
  const semIds = s => s.replace(/ id="[^"]*"/g, '');

  function previa() {
    const svg = ambiente === 'relax' ? Views.relax.cenaSVG() : Cena.svg().svg;
    return `<div class="deco-previa"><div class="mini-cena">${semIds(svg)}</div></div>`;
  }
  const boneco = cfg => `<svg class="previa-boneco" viewBox="-2 -2 20 32" shape-rendering="crispEdges">${Pixel.desenharPersonagem(cfg)}</svg>`;

  function corpo() {
    const c = Cena.casa(), e = Store.get();
    const abas = ambiente === 'sala'
      ? [['A', e.casal.A], ['B', e.casal.B], ['sofa', 'Sofá'], ['tv', 'TV e rack'], ['parede', 'Parede e piso'], ['enfeites', 'Luz, planta e quadro']]
      : [['rparede', 'Parede e piso'], ['rtapete', 'Tapete'], ['A', e.casal.A], ['B', e.casal.B]];
    if (!abas.some(([k]) => k === aba)) aba = abas[0][0];
    let html = previa() + `
      <div class="segmentado ambientes"><button class="${ambiente === 'sala' ? 'ativo' : ''}" data-amb="sala">🛋️ Sala</button><button class="${ambiente === 'relax' ? 'ativo' : ''}" data-amb="relax">💻 Escritório</button></div>
      <div class="segmentado abas-deco">${abas.map(([k, n]) => `<button class="${aba === k ? 'ativo' : ''}" data-aba="${k}">${U.esc(n)}</button>`).join('')}</div>`;
    if (aba === 'A' || aba === 'B') {
      const p = { ...CASA_PADRAO()[aba], ...c[aba] };
      html += `<div class="deco-boneco">${boneco(p)}<div class="deco-campos" data-alvo="${aba}">
        ${grupo('Cor da pele', 'pele', opcoes('pele', Pixel.PELES, p.pele, 'cor'))}
        ${grupo('Cor do cabelo', 'cabelo', opcoes('cabelo', Pixel.CABELOS, p.cabelo, 'cor'))}
        ${grupo('Penteado', 'penteado', opcoes('penteado', Pixel.PENTEADOS, p.penteado, 'texto', 'penteado'))}
        ${grupo('Acessório', 'acessorio', opcoes('acessorio', Pixel.ACESSORIOS, p.acessorio, 'texto', 'acessorio'))}
        ${p.acessorio !== 'nenhum' ? grupo('Cor do acessório', 'corAcessorio', opcoes('cor do acessório', ROUPAS, p.corAcessorio, 'cor', 'cor')) : ''}
        ${grupo('Cor da roupa', 'roupa', opcoes('roupa', ROUPAS, p.roupa, 'cor', 'cor'))}
        ${grupo('Estampa da camiseta', 'estampa', opcoes('estampa', Pixel.ESTAMPAS, p.estampa || 'lisa', 'texto', 'estampa'))}
      </div></div>`;
    } else if (aba === 'sofa') {
      html += `<div class="deco-campos" data-alvo="sofa">
        ${grupo('Estilo do sofá', 'estilo', opcoes('estilo', Pixel.SOFAS, c.sofa.estilo, 'texto', 'sofa'))}
        ${grupo('Cor do sofá', 'cor', opcoes('cor', Pixel.CORES, c.sofa.cor, 'cor', 'cor'))}</div>`;
    } else if (aba === 'tv') {
      html += `<div class="deco-campos" data-alvo="tv">
        ${grupo('Estilo da TV', 'estilo', opcoes('estilo', Pixel.TVS, c.tv.estilo, 'texto', 'tv'))}
        ${grupo('Cor da TV', 'cor', opcoes('cor', Pixel.CORES, c.tv.cor, 'cor', 'cor'))}</div>
        <div class="deco-campos" data-alvo="rack">
        ${grupo('Estilo do rack', 'estilo', opcoes('estilo', Pixel.RACKS, c.rack.estilo, 'texto', 'rack'))}
        ${grupo('Cor do rack', 'cor', opcoes('cor', Pixel.CORES, c.rack.cor, 'cor', 'cor'))}</div>`;
    } else if (aba === 'parede') {
      html += `<div class="deco-campos" data-alvo="parede">${grupo('Cor da parede da sala', '', opcoes('parede', Pixel.PAREDES, c.parede, 'cor', 'parede'))}</div>
        <div class="deco-campos" data-alvo="papel">${grupo('Papel de parede', '', opcoes('papel', Itens.PAPEIS, c.papel || 'listras', 'texto', 'papel'))}</div>
        <div class="deco-campos" data-alvo="piso">${grupo('Piso da sala', '', opcoes('piso', Pixel.PISOS, c.piso || 'mel', 'texto', 'piso'))}</div>`;
    } else if (aba === 'enfeites') {
      html += `<div class="deco-campos" data-alvo="luz">${grupo('Luminária', '', opcoes('luminária', Itens.LUZES, c.luz || 'pe', 'texto', 'luz'))}</div>
        <div class="deco-campos" data-alvo="plantaTipo">${grupo('Planta', '', opcoes('planta', Itens.PLANTAS, c.plantaTipo || 'folhagem', 'texto', 'planta'))}</div>
        <div class="deco-campos" data-alvo="quadro">${grupo('Quadro da parede', '', opcoes('quadro', Itens.QUADROS, c.quadro || 'nenhum', 'texto', 'quadro'))}</div>`;
    } else {
      const r = { ...CASA_PADRAO().relax, ...(c.relax || {}) };
      html += aba === 'rparede'
        ? `<div class="deco-campos" data-alvo="relax">${grupo('Cor da parede do escritório', 'parede', opcoes('parede', Pixel.PAREDES, r.parede, 'cor', 'parede'))}
            ${grupo('Piso', 'piso', opcoes('piso', Pixel.PISOS, r.piso, 'texto', 'piso'))}</div>`
        : `<div class="deco-campos" data-alvo="relax">${grupo('Cor do tapete', 'tapete', opcoes('tapete', TAPETES, r.tapete, 'cor', 'cor'))}</div>`;
    }
    return html + `<p class="dica">As mudanças aparecem na prévia acima e na casa de vocês dois. Itens com 🔒 estão na <button class="link" data-abreloja="1">lojinha</button> (${Moeda.icone()} ${Moeda.saldo()} lovecoins).</p>`;
  }

  function abrir(qual, amb = 'sala') {
    ambiente = amb;
    aba = qual || Local.get().eu || 'A';
    const m = U.modal({ titulo: '🎨 Decorar a casa', largo: true, aoAbrir: mm => ligar(mm) });
    function ligar(mm) {
      const rolagem = mm.el.scrollTop;
      mm.render(corpo());
      mm.el.scrollTop = rolagem;
      U.$$('[data-amb]', mm.el).forEach(b => b.onclick = () => { ambiente = b.dataset.amb; aba = null; ligar(mm); });
      U.$$('[data-aba]', mm.el).forEach(b => b.onclick = () => { aba = b.dataset.aba; ligar(mm); });
      U.$$('[data-loja]', mm.el).forEach(b => b.onclick = () => Loja.oferecer(b.dataset.loja, () => ligar(mm)));
      U.$$('[data-abreloja]', mm.el).forEach(b => b.onclick = () => { mm.fechar(); Loja.abrir(); });
      U.$$('.deco-campos', mm.el).forEach(box => {
        const alvo = box.dataset.alvo;
        U.$$('.grupo-deco', box).forEach(g => U.$$('[data-v]', g).forEach(b => b.onclick = () => {
          Store.atualizar(s => {
            const base = CASA_PADRAO();
            s.casa = { ...base, ...(s.casa || {}) };
            if (!g.dataset.campo) s.casa[alvo] = b.dataset.v; // valor simples (parede da sala)
            else s.casa[alvo] = { ...base[alvo], ...s.casa[alvo], [g.dataset.campo]: b.dataset.v };
          }, { registrar: false });
          ligar(mm);
        }));
      });
    }
    return m;
  }
  return { abrir };
})();
