/* Pula-Pet: joguinho rápido em que o pet do casal sobe pulando nas plataformas e pega lovecoins */

const PulaPet = (() => {
  const LW = 360, LH = 640;           // tamanho lógico da tela do jogo
  const G = 0.36, PULO = -11.2, MOLA = -17.5;
  let el = null, cv, ctx, raf = 0, estado, sprites = {}, entrada = { dir: 0, alvoX: null, inclina: 0 }, som = true, audio = null;

  /* ---------- sons (bipes de 8 bits) ---------- */
  function bip(f1, f2, dur = 0.12, tipo = 'square', vol = 0.06) {
    if (!som) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
      o.type = tipo; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + dur);
    } catch (e) {}
  }

  /* ---------- sprites ---------- */
  function desenharGrade(linhas, pal, esc) {
    const c = document.createElement('canvas');
    c.width = linhas[0].length * esc; c.height = linhas.length * esc;
    const x = c.getContext('2d');
    linhas.forEach((l, j) => [...l].forEach((ch, i) => { if (pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(i * esc, j * esc, esc, esc); } }));
    return c;
  }
  function prepararSprites() {
    const p = Pet.get();
    sprites.feliz = PetArte.canvas(p, { humor: 'feliz', esc: 2 });
    sprites.neutro = PetArte.canvas(p, { humor: 'neutro', esc: 2 });
    sprites.triste = PetArte.canvas(p, { humor: 'triste', esc: 2 });
    sprites.moeda = desenharGrade(['..OOOOOO..', '.OYYYYYYO.', 'OYYPPYPPYO', 'OYPPPPPPYO', 'OYPPPPPPYO', 'OYYPPPPYYO', 'OYYYPPYYYO', 'OYYYYYYYYO', '.OyyyyyyO.', '..OOOOOO..'], { O: '#1E1E1E', Y: '#FFD23F', y: '#E5B520', P: '#FF5C85' }, 2);
    sprites.mola = desenharGrade(['OOOOOOOO', 'ORRRRRRO', 'OOOOOOOO', '.OKKKKO.', '..OKKO..', '.OKKKKO.', '..OKKO..', '.OOOOOO.'], { O: '#1E1E1E', R: '#E04848', K: '#9AA0A6' }, 2);
  }

  /* ---------- mundo ---------- */
  function novaPlataforma(y, alt) {
    const largura = Math.max(46, 70 - alt / 400);
    const r = Math.random();
    let tipo = 'grama';
    if (alt > 1500 && r < 0.18) tipo = 'move';
    else if (alt > 700 && r < 0.3) tipo = 'nuvem';
    const p = { x: Math.random() * (LW - largura), y, w: largura, h: 12, tipo, vx: tipo === 'move' ? (Math.random() < 0.5 ? -1 : 1) * (1 + Math.min(2, alt / 4000)) : 0, quebrou: false };
    if (tipo !== 'nuvem' && Math.random() < 0.09) p.mola = true;
    return p;
  }
  function iniciar() {
    estado = {
      pet: { x: LW / 2 - 24, y: LH - 140, vx: 0, vy: PULO, w: 48, h: 52, olhando: 1 },
      plats: [], moedas: [], fx: [], cam: 0, altura: 0, pts: 0, moedasPegas: 0, fim: false, pausa: false, topo: LH - 80, ultimoT: 0,
    };
    estado.plats.push({ x: LW / 2 - 40, y: LH - 60, w: 80, h: 12, tipo: 'grama' });
    let y = LH - 60;
    while (y > -LH) { y -= 70 + Math.random() * 30; estado.plats.push(novaPlataforma(y, 0)); }
    estado.topo = y;
  }
  function gerar() {
    const e = estado;
    while (e.topo > e.cam - LH) {
      const alt = -e.topo;
      const gap = Math.min(150, 68 + alt / 120) + Math.random() * 28;
      e.topo -= gap;
      const p = novaPlataforma(e.topo, alt);
      e.plats.push(p);
      if (Math.random() < 0.32) e.moedas.push({ x: p.x + p.w / 2 - 10, y: p.y - 36 - Math.random() * 30, pega: false, fase: Math.random() * 6 });
      else if (Math.random() < 0.12) e.moedas.push({ x: 20 + Math.random() * (LW - 60), y: p.y - gap / 2, pega: false, fase: Math.random() * 6 });
    }
    e.plats = e.plats.filter(p => p.y < e.cam + LH + 40 && !(p.quebrou && p.sumiu));
    e.moedas = e.moedas.filter(m => m.y < e.cam + LH + 40 && !m.pega);
  }

  /* ---------- laço do jogo ---------- */
  function passo() {
    const e = estado, pt = e.pet;
    // controle: teclado/toque (dir), arrastar (alvoX) ou inclinar o celular
    let alvoVx = entrada.dir * 5.6;
    if (entrada.alvoX !== null) alvoVx = Math.max(-6.5, Math.min(6.5, (entrada.alvoX - (pt.x + pt.w / 2)) * 0.18));
    else if (Math.abs(entrada.inclina) > 2) alvoVx = Math.max(-6.5, Math.min(6.5, entrada.inclina * 0.32));
    pt.vx += (alvoVx - pt.vx) * 0.25;
    if (Math.abs(pt.vx) > 0.3) pt.olhando = pt.vx > 0 ? 1 : -1;
    pt.x += pt.vx;
    if (pt.x + pt.w / 2 < 0) pt.x += LW; else if (pt.x + pt.w / 2 > LW) pt.x -= LW;
    pt.vy += G;
    const antesY = pt.y;
    pt.y += pt.vy;
    // pouso só caindo, pelos pés
    if (pt.vy > 0) {
      const pes = pt.y + pt.h, pesAntes = antesY + pt.h;
      for (const p of e.plats) {
        if (p.quebrou) continue;
        if (pesAntes <= p.y + 2 && pes >= p.y && pt.x + pt.w - 12 > p.x && pt.x + 12 < p.x + p.w) {
          if (p.mola && pt.x + pt.w / 2 > p.x + p.w / 2 - 14 && pt.x + pt.w / 2 < p.x + p.w / 2 + 14) { pt.vy = MOLA; bip(300, 1200, 0.25); e.fx.push({ t: 'texto', x: pt.x, y: p.y - 20, s: 'boing!', v: 30 }); }
          else { pt.vy = PULO; bip(420, 760, 0.09); }
          pt.y = p.y - pt.h;
          if (p.tipo === 'nuvem') { p.quebrou = true; p.queda = 0; bip(600, 200, 0.15, 'triangle'); }
          break;
        }
      }
    }
    e.plats.forEach(p => {
      if (p.tipo === 'move') { p.x += p.vx; if (p.x < 0 || p.x + p.w > LW) p.vx *= -1; }
      if (p.quebrou) { p.queda += 1; p.y += 3; if (p.queda > 30) p.sumiu = true; }
    });
    // moedas
    for (const m of e.moedas) {
      if (m.pega) continue;
      if (pt.x + 8 < m.x + 20 && pt.x + pt.w - 8 > m.x && pt.y + 6 < m.y + 20 && pt.y + pt.h > m.y) {
        m.pega = true; e.moedasPegas++; bip(880, 1760, 0.1, 'square', 0.05);
        e.fx.push({ t: 'texto', x: m.x - 4, y: m.y, s: '+1', v: 26 });
      }
    }
    // câmera sobe junto
    const linha = e.cam + LH * 0.42;
    if (pt.y < linha) e.cam = pt.y - LH * 0.42;
    e.altura = Math.max(e.altura, -(pt.y - (LH - 140)));
    e.pts = Math.floor(e.altura / 10);
    e.fx.forEach(f => { f.y -= 1; f.v--; });
    e.fx = e.fx.filter(f => f.v > 0);
    gerar();
    if (pt.y > e.cam + LH + 10) acabar();
  }

  /* ---------- desenho ---------- */
  const misturar = (a, b, t) => { const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)); const A = h(a), B = h(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
  function ceu(alt) {
    const faixas = [[0, '#9BE3FF', '#E5F6EB'], [3000, '#FFC48C', '#FFE3D1'], [6500, '#2B2D5B', '#5A4C8C'], [11000, '#0B0B25', '#22224A']];
    let i = 0; while (i < faixas.length - 2 && alt > faixas[i + 1][0]) i++;
    const [a0, c0, d0] = faixas[i], [a1, c1, d1] = faixas[i + 1];
    const t = Math.max(0, Math.min(1, (alt - a0) / (a1 - a0)));
    return [misturar(c0, c1, t), misturar(d0, d1, t), alt > 5200];
  }
  function desenhar() {
    const e = estado, pt = e.pet;
    const [topo, baixo, noite] = ceu(e.altura);
    const gr = ctx.createLinearGradient(0, 0, 0, LH);
    gr.addColorStop(0, topo); gr.addColorStop(1, baixo);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, LW, LH);
    // estrelas ou nuvenzinhas de fundo (parallax)
    for (let i = 0; i < 14; i++) {
      const y = ((i * 97 - e.cam * 0.3) % (LH + 60) + LH + 60) % (LH + 60) - 30, x = (i * 151) % LW;
      if (noite) { ctx.fillStyle = i % 3 ? '#FFFFFF' : '#FFE680'; ctx.fillRect(x, y, 3, 3); }
      else { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(x, y, 42, 10); ctx.fillRect(x + 8, y - 6, 22, 8); }
    }
    ctx.save();
    ctx.translate(0, -Math.round(e.cam));
    // plataformas
    for (const p of e.plats) {
      const x = Math.round(p.x), y = Math.round(p.y);
      if (p.tipo === 'nuvem') {
        ctx.globalAlpha = p.quebrou ? Math.max(0, 1 - p.queda / 30) : 1;
        ctx.fillStyle = '#1E1E1E'; ctx.fillRect(x, y, p.w, p.h);
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x + 2, y + 2, p.w - 4, p.h - 4);
        ctx.fillStyle = '#D6EBF9'; ctx.fillRect(x + 2, y + p.h - 4, p.w - 4, 2);
        ctx.globalAlpha = 1;
      } else {
        const terra = p.tipo === 'move' ? '#8E5CC8' : '#A8703F', grama = p.tipo === 'move' ? '#B79CE8' : '#3DB56A';
        ctx.fillStyle = '#1E1E1E'; ctx.fillRect(x, y, p.w, p.h);
        ctx.fillStyle = terra; ctx.fillRect(x + 2, y + 2, p.w - 4, p.h - 4);
        ctx.fillStyle = grama; ctx.fillRect(x + 2, y + 2, p.w - 4, 4);
        ctx.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 6; i < p.w - 6; i += 10) ctx.fillRect(x + i, y + 8, 3, 2);
      }
      if (p.mola) ctx.drawImage(sprites.mola, x + p.w / 2 - 8, y - 16);
    }
    // moedas girando
    const t = performance.now() / 160;
    for (const m of e.moedas) {
      const larg = Math.abs(Math.cos(t + m.fase)) * 20;
      ctx.drawImage(sprites.moeda, Math.round(m.x + 10 - larg / 2), Math.round(m.y + Math.sin(t / 2 + m.fase) * 2), Math.max(2, larg), 20);
    }
    // pet (vira para o lado que anda, estica na subida)
    const spr = e.fim ? sprites.triste : pt.vy < 0 ? sprites.feliz : sprites.neutro;
    const estica = pt.vy < -6 ? 1.08 : pt.vy > 6 ? 0.95 : 1;
    ctx.save();
    ctx.translate(Math.round(pt.x + pt.w / 2), Math.round(pt.y + pt.h));
    ctx.scale(pt.olhando, estica);
    ctx.drawImage(spr, -pt.w / 2, -pt.h, pt.w, pt.h);
    ctx.restore();
    ctx.font = 'bold 16px Ubuntu, sans-serif'; ctx.textAlign = 'center';
    e.fx.forEach(f => { ctx.globalAlpha = Math.min(1, f.v / 12); ctx.fillStyle = '#1E1E1E'; ctx.fillText(f.s, f.x + 11, f.y + 1); ctx.fillStyle = '#FFD23F'; ctx.fillText(f.s, f.x + 10, f.y); });
    ctx.globalAlpha = 1;
    ctx.restore();
    // placar
    U.$('.pp-pts', el).textContent = e.pts;
    U.$('.pp-moedas b', el).textContent = e.moedasPegas;
  }

  function laco(t) {
    if (!el) return;
    raf = requestAnimationFrame(laco);
    if (estado.pausa || estado.fim) return;
    // passo fixo de ~60 fps, independente da tela
    if (!estado.ultimoT) estado.ultimoT = t;
    let dt = Math.min(100, t - estado.ultimoT);
    estado.ultimoT = t;
    while (dt >= 0) { passo(); dt -= 16.7; if (estado.fim) break; }
    desenhar();
  }

  /* ---------- fim de jogo ---------- */
  function acabar() {
    const e = estado;
    e.fim = true;
    bip(500, 90, 0.5, 'triangle', 0.08);
    let ganhas = 0, recorde = false;
    const antes = Pet.get()?.recorde;
    Store.atualizar(s => {
      ganhas = e.moedasPegas ? Moeda.doJogo(s, e.moedasPegas) : 0;
      recorde = Pet.registrarJogo(s, e.pts);
      if (e.pts >= 100) Amor.somar(s, 3, 'pet');
    });
    desenhar();
    const p = Pet.get(), lim = Moeda.jogoHoje() >= Moeda.LIMITE_JOGO;
    U.$('.pp-fim', el).innerHTML = `
      <div class="pp-cartao">
        <h3>${recorde ? '🏆 Novo recorde!' : 'Fim de jogo'}</h3>
        <p class="pp-grande">${e.pts}<small> pontos</small></p>
        <p>${Moeda.icone()} <b>+${ganhas}</b> lovecoins${e.moedasPegas > ganhas ? `<br><small>${lim ? `Limite de ${Moeda.LIMITE_JOGO} lovecoins por dia no jogo atingido. Amanhã tem mais!` : ''}</small>` : ''}</p>
        <p><small>Recorde do casal: <b>${p.recorde ? p.recorde.pts : e.pts}</b>${p.recorde ? ` · ${U.esc(Store.nome(p.recorde.quem))}` : ''}${!recorde && antes ? '' : ''}</small></p>
        <div class="botoes"><button class="btn primario" id="ppDeNovo">↻ Jogar de novo</button><button class="btn" id="ppSair">Sair</button></div>
      </div>`;
    U.$('.pp-fim', el).classList.add('ver');
    U.$('#ppDeNovo', el).onclick = recomecar;
    U.$('#ppSair', el).onclick = fechar;
  }
  function recomecar() {
    U.$('.pp-fim', el).classList.remove('ver');
    U.$('.pp-fim', el).innerHTML = '';
    prepararSprites();
    iniciar();
  }

  /* ---------- controles ---------- */
  const tecla = ev => {
    if (!el) return;
    if (ev.key === 'ArrowLeft' || ev.key === 'a') entrada.dir = ev.type === 'keydown' ? -1 : (entrada.dir === -1 ? 0 : entrada.dir);
    if (ev.key === 'ArrowRight' || ev.key === 'd') entrada.dir = ev.type === 'keydown' ? 1 : (entrada.dir === 1 ? 0 : entrada.dir);
    if (ev.type === 'keydown' && ev.key === 'Escape') fechar();
    if (ev.type === 'keydown' && (ev.key === 'p' || ev.key === ' ')) pausar();
  };
  const inclinar = ev => { if (ev.gamma != null) entrada.inclina = ev.gamma; };
  function ligarToque() {
    const area = U.$('.pp-area', el);
    const x = ev => { const r = cv.getBoundingClientRect(); return (ev.clientX - r.left) / r.width * LW; };
    area.addEventListener('pointerdown', ev => { if (ev.target.closest('button')) return; area.setPointerCapture?.(ev.pointerId); entrada.alvoX = x(ev); });
    area.addEventListener('pointermove', ev => { if (entrada.alvoX !== null) entrada.alvoX = x(ev); });
    ['pointerup', 'pointercancel'].forEach(t => area.addEventListener(t, () => { entrada.alvoX = null; }));
  }
  function pausar() {
    if (!estado || estado.fim) return;
    estado.pausa = !estado.pausa; estado.ultimoT = 0;
    U.$('.pp-pausa', el).textContent = estado.pausa ? '▶' : '❚❚';
    U.$('.pp-aviso', el).classList.toggle('ver', estado.pausa);
  }

  function abrir() {
    if (!Pet.get() || el) return;
    try { som = localStorage.getItem('casal.pulapet.som') !== '0'; } catch (e) {}
    el = document.createElement('div');
    el.className = 'pp-tela';
    el.innerHTML = `
      <div class="pp-area">
        <canvas width="${LW}" height="${LH}"></canvas>
        <div class="pp-hud">
          <div><span class="pp-pts">0</span><span class="pp-moedas">${Moeda.icone()}<b>0</b></span></div>
          <div><button class="pp-btn pp-som" aria-label="Som">${som ? '🔊' : '🔈'}</button><button class="pp-btn pp-pausa" aria-label="Pausar">❚❚</button><button class="pp-btn pp-x" aria-label="Sair">✕</button></div>
        </div>
        <div class="pp-aviso"><b>Pausado</b><small>Arraste o dedo para os lados (ou use as setas / incline o celular)</small></div>
        <div class="pp-fim"></div>
        <div class="pp-intro"><b>Pula-Pet</b><small>Arraste o dedo para os lados para guiar ${U.esc(Pet.get().nome)}. Pegue os ${Moeda.icone()} e suba o máximo que der!</small><small>Hoje: ${Moeda.jogoHoje()}/${Moeda.LIMITE_JOGO} lovecoins do jogo</small></div>
      </div>`;
    document.body.appendChild(el);
    cv = U.$('canvas', el); ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    U.$('.pp-x', el).onclick = fechar;
    U.$('.pp-pausa', el).onclick = pausar;
    U.$('.pp-som', el).onclick = ev => { som = !som; ev.currentTarget.textContent = som ? '🔊' : '🔈'; try { localStorage.setItem('casal.pulapet.som', som ? '1' : '0'); } catch (e) {} };
    ligarToque();
    addEventListener('keydown', tecla); addEventListener('keyup', tecla);
    addEventListener('deviceorientation', inclinar);
    prepararSprites();
    iniciar();
    setTimeout(() => U.$('.pp-intro', el)?.classList.add('some'), 2600);
    raf = requestAnimationFrame(laco);
  }
  function fechar() {
    if (!el) return;
    cancelAnimationFrame(raf);
    removeEventListener('keydown', tecla); removeEventListener('keyup', tecla);
    removeEventListener('deviceorientation', inclinar);
    entrada = { dir: 0, alvoX: null, inclina: 0 };
    el.remove(); el = null;
    if (Pet.aberto()) Pet.atualizarTela();
  }

  return { abrir, fechar, aberto: () => !!el };
})();
