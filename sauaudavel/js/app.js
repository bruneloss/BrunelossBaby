// Telas do sAUAUdável. Botões usam data-a="acao" e data-v="valor"; as ações ficam em ACOES.
{
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n0=v=>Math.round(v||0).toLocaleString('pt-BR'),n1=v=>(Math.round((v||0)*10)/10).toLocaleString('pt-BR');
const ICO={casa:'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',grafico:'M4 20V11M10 20V4M16 20v-7M21 20H3',camera:'M3 8h4l2-3h6l2 3h4v11H3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8',plano:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',treino:'M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12',fogo:'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3 0-6 2-10',pessoa:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 4-6 8-6s8 2 8 6',x:'M6 6l12 12M18 6L6 18',mais:'M12 5v14M5 12h14',menos:'M5 12h14',ok:'M5 12.500l4.500 4.500L19 7.500',alerta:'M12 3l10 18H2zM12 10v5M12 18v.1',atencao:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 8v5M12 16v.1',volta:'M15 5l-7 7 7 7',vai:'M9 5l7 7-7 7',lixo:'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',busca:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M16 16l5 5',lapis:'M4 20l1-5L16 4l4 4L9 19z',troca:'M4 8h14l-4-4M20 16H6l4 4',cesta:'M3 9h18l-2 11H5zM8 9l3-6M16 9l-3-6',play:'M7 4l13 8-13 8z',pausa:'M8 5v14M16 5v14',pula:'M5 5l9 7-9 7zM18 5v14',sol:'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',xicara:'M4 8h13v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 5h-2M8 4v1M12 4v1',prato:'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8',maca:'M12 8c-3-3-8-1-8 4 0 4 3 9 6 9 1 0 1-.5 2-.5s1 .5 2 .5c3 0 6-5 6-9 0-5-5-7-8-4M12 8c0-3 1-4 3-5',lua:'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10',imagem:'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M16 9v.1',texto:'M4 6h16M4 12h16M4 18h9',tela:'M7 2h10v20H7zM11 19h2'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[n]}"/></svg>`;
const icRef={cafe:'xicara',almoco:'prato',lanche:'maca',jantar:'lua'};
Camera.icone=ic;
const btn=(a,t,c='',v='',x='')=>`<button class="btn ${c}" data-a="${a}" data-v="${esc(v)}" ${x}>${t}</button>`;
const icb=(a,i,l,v='')=>`<button class="ic" data-a="${a}" data-v="${esc(v)}" aria-label="${esc(l)}">${ic(i)}</button>`;
const chip=(a,v,t,on)=>`<button class="chip" data-a="${a}" data-v="${esc(v)}" aria-pressed="${!!on}">${t}</button>`;
const cabFolha=(t,extra='')=>`<div class="lin entre"><h2 id="tFolha">${t}</h2><div class="lin" style="gap:6px">${extra}${icb('fechar','x','Fechar')}</div></div>`;

const U={tab:'inicio',dia:diaDe(),planoDia:0,planoAba:'cardapio',treinoAba:'hoje',diaSem:new Date().getDay(),filtro:'todos',onb:null,kcalAntes:null};
let A=null,P=null,folhaAtual=null,ultimoFoco=null;

/* ---------- acesso aos dados ---------- */
const perfil=()=>Dados.docs.perfil,meta=()=>metas(perfil());
const refsDe=d=>Dados.tipo('ref_').filter(r=>r.data===d).sort((a,b)=>a.hora-b.hora);
const estoque=()=>Dados.tipo('est_').sort((a,b)=>(a.val||'9999')<(b.val||'9999')?-1:1);
const feitoDe=d=>Dados.docs['dia_'+d]||{f:[],ok:false};
const semana=()=>Dados.docs.semana?.dias||{};
const planejado=d=>semana()[dataDe(d).getDay()]||[];
const pesos=()=>Dados.tipo('peso_').sort((a,b)=>a.data<b.data?-1:1);
function indice(){const c={};let p=null;for(const [k,v] of Object.entries(Dados.docs)){if(k.startsWith('ref_')){c[v.data]=(c[v.data]||0)+1;if(!p||v.data<p)p=v.data}else if(k.startsWith('dia_')){const d=k.slice(4);if(v.ok)c[d]=9;if(!p||d<p)p=d}}return {v:d=>(c[d]||0)>=2,p}}
const ofens=()=>{const i=indice();return {...ofensiva(i.v,diaDe(),i.p),v:i.v}};
const dNome=(s,o={weekday:'long',day:'numeric',month:'long'})=>{const h=diaDe();return s===h?'Hoje':s===maisDias(h,-1)?'Ontem':s===maisDias(h,1)?'Amanhã':dataDe(s).toLocaleDateString('pt-BR',o).replace(/^./,c=>c.toUpperCase())};
const SEM=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const refAgora=()=>{const h=new Date().getHours();return h<10?'cafe':h<15?'almoco':h<18?'lanche':'jantar'};

/* ---------- infraestrutura da tela ---------- */
const ORD=['inicio','historico','plano','treino'];
function abas(){const L=[['inicio','casa','Início'],['historico','grafico','Histórico'],['cam','camera',''],['plano','plano','Plano'],['treino','treino','Treino']];
  const nav=$('#abas');nav.hidden=false;
  if(!nav.firstChild)nav.innerHTML='<div id="gota"></div>'+L.map(([k,i,t])=>k==='cam'?`<button class="cam" data-a="capturar" aria-label="Registrar refeição">${ic(i)}</button>`:`<button data-a="tab" data-v="${k}">${ic(i)}${t}</button>`).join('');
  const pos={inicio:0,historico:1,plano:3,treino:4}[U.tab];$('#gota').style.transform=`translateX(${pos*100}%)`;
  nav.querySelectorAll('[data-a=tab]').forEach(b=>b.dataset.v===U.tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))}
function mandaWidget(){
  if(!NATIVO?.widget||!perfil())return;const h=diaDe(),i=indice(),t=somaRef(refsDe(h)),px=proxima();
  // já manda os próximos dias prontos: o widget vira o dia sozinho mesmo com o app fechado
  const dias=[0,1,2,3,4,5,6,7].map(k=>{const d=maisDias(h,k),o=ofensiva(i.v,d,i.p),s=semanaDe(d);return {n:o.n,ok:o.hojeOk,sem:[0,1,2,3,4,5,6].map(j=>{const x=maisDias(s,j);return i.v(x)?1:o.folga===x?2:0})}});
  try{NATIVO.widget(JSON.stringify({data:h,kcal:Math.round(t.kcal),meta:meta().kcal,seguir:px?REFN[px.r].toLowerCase():'',dias}))}catch(e){console.warn(e)}
}
function pintar(dir=''){
  if(!perfil())return cadastro();
  clearTimeout(mandaWidget.t);mandaWidget.t=setTimeout(mandaWidget,250);NATIVO?.acordado?.(!!P);
  $('#cheia').hidden=!P;abas();const v=$('#vista'),y=v.scrollTop;
  v.className=dir;v.innerHTML=({inicio:tInicio,historico:tHistorico,plano:tPlano,treino:tTreino})[U.tab]();v.scrollTop=dir?0:y;
  requestAnimationFrame(()=>v.querySelectorAll('.arco[data-to]').forEach(a=>a.style.strokeDashoffset=a.dataset.to));
}
function folha(html,alta=false,nome='x'){
  const f=$('#folha'),nova=folhaAtual!==nome;if(nova)$('#aviso').hidden=true;clearTimeout(folha.t);
  if(!folhaAtual)ultimoFoco=document.activeElement;folhaAtual=nome;f.hidden=false;$('#fundo').hidden=false;$('#fundo').className='';f.className=alta?'alta':'';
  const y=f.scrollTop;f.innerHTML=html;f.setAttribute('aria-labelledby','tFolha');f.scrollTop=nova?0:y;
  if(nova){f.style.animation='none';void f.offsetHeight;f.style.animation='';f.tabIndex=-1;f.focus({preventScroll:true})}
}
function fechar(){if(!folhaAtual)return;folhaAtual=null;A?.ctl?.abort();U.ctl?.abort();$('#folha').classList.add('sai');$('#fundo').classList.add('sai');folha.t=setTimeout(()=>{$('#folha').hidden=$('#fundo').hidden=true;$('#folha').innerHTML=''},matchMedia('(prefers-reduced-motion:reduce)').matches?0:300);ultimoFoco?.focus?.({preventScroll:true})}
let desfaz=null;
function aviso(t,rot,fn){const a=$('#aviso');a.hidden=true;void a.offsetHeight;desfaz=fn||null;a.innerHTML=`<span class="cresce">${esc(t)}</span>${rot?`<button data-a="desfazer">${rot}</button>`:''}`;a.hidden=false;clearTimeout(aviso.t);aviso.t=setTimeout(()=>a.hidden=true,rot?7000:3800)}
Dados.aoErro=id=>aviso('Não consegui salvar. Confira a conexão.',id?'Tentar de novo':'',id?()=>Dados.gravar(id):null);

/* ---------- INÍCIO ---------- */
function medidor(t,m,humor){
  const r=t.kcal/m.kcal,C=2*Math.PI*104,L=C*.75,of=x=>(L*(1-lim(x,0,1))).toFixed(1),cor=r>1.1?'#FFB45C':'#fff';
  const arco=(x,c,de,extra='')=>`<circle class="arco" cx="120" cy="120" r="104" fill="none" stroke="${c}" stroke-width="16" ${x>0?'stroke-linecap="round"':''} stroke-dasharray="${L} ${C}" stroke-dashoffset="${of(de)}" data-to="${of(x)}" transform="rotate(135 120 120)" ${extra}/>`;
  const an=(U.kcalAntes??0)/m.kcal,mudou=Math.round(U.kcalAntes??-1)!==Math.round(t.kcal);U.kcalAntes=t.kcal;
  return `<div class="med"><svg viewBox="0 0 240 224" aria-hidden="true"><circle cx="120" cy="120" r="104" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="16" stroke-linecap="round" stroke-dasharray="${L} ${C}" transform="rotate(135 120 120)"/>${t.kcal?arco(t.hi/m.kcal,'#A98BF5',an)+arco(r,cor,an):''}</svg>${cao(humor)}<p class="num ${mudou?'pop':''}">${n0(t.kcal)}</p></div>`;
}
function tInicio(){
  const h=diaDe(),m=meta(),rs=refsDe(h),t=somaRef(rs),hora=new Date().getHours(),s=situacao(t,m,hora,rs.length),o=ofens(),prox=proxima();
  const pl=planejado(h),f=feitoDe(h),risco=hora>=18&&o.n>0&&!o.hojeOk;
  const mac=(k,l)=>`<div><small>${l}</small><br><b class="num">${n0(t[k])}</b> <small>/ ${m[k]} g</small><div class="barra" role="meter" aria-label="${l}" aria-valuemin="0" aria-valuemax="${m[k]}" aria-valuenow="${Math.round(t[k])}"><i style="width:${lim(t[k]/m[k]*100,0,100)}%"></i></div></div>`;
  return `<section class="hero"><div class="lin"><p class="marca">sAUAUdável</p><button class="pil" data-a="ofensiva" aria-label="Ofensiva de ${o.n} dias">${ic('fogo')}${o.n}</button>${icb('perfil','pessoa','Perfil e metas')}</div>
   ${medidor(t,m,s.humor)}<p class="sub">de ${n0(m.kcal)} kcal</p><p class="faixa">${rs.length?`Provavelmente entre ${n0(t.lo)} e ${n0(t.hi)} kcal`:'Nenhuma refeição registrada hoje'}</p></section>
  <section class="sec"><div class="sit ${s.id}" role="${s.id==='passou'||s.id==='pouco'?'alert':'note'}">${ic(s.icone||'sol')}<div><h3>${s.titulo}</h3><p>${s.texto}</p></div></div>
   <div class="mac">${mac('p','Proteína')}${mac('c','Carboidrato')}${mac('gor','Gordura')}</div>
   ${risco?`<div class="sit quase">${ic('fogo')}<div><h3>Sua ofensiva de ${o.n} ${o.n===1?'dia':'dias'} ainda não contou hoje</h3><p>Registre 2 refeições ou conclua o treino do dia.</p></div></div>`:''}</section>
  <section class="sec"><div class="lin entre"><h2>Refeições de hoje</h2>${rs.length?btn('capturar',ic('mais')+'Adicionar','vz pq'):''}</div>
   ${rs.length?`<div>${rs.map(linhaRef).join('')}</div>`:`<div class="vazio"><p>Fotografe o prato, descreva por texto ou procure na tabela.</p>${btn('capturar',ic('camera')+'Registrar refeição')}${Dados.tipo('ref_').length?'':btn('exemplo','Carregar 7 dias de exemplo','vz')}</div>`}</section>
  ${prox?`<section class="sec"><h2>Próxima do cardápio</h2><div class="roxo"><div class="lin entre"><small>${REFN[prox.r]}</small><small>${n0(totalItens(prox.itens).kcal)} kcal</small></div><h3>${esc(prox.nome)}</h3><p>${prox.itens.map(([id,g])=>`${esc(nomeCurto(id))} ${g} g`).join(', ')}</p>${btn('comi','Comi isso','br',diaDe()+'|'+prox.r)}</div></section>`:''}
  <section class="sec"><h2>Movimento</h2><button class="linha" data-a="tab" data-v="treino"><span class="mini">${ic('treino')}</span><span class="cresce"><b>${pl.length?(f.ok?'Treino de hoje concluído':'Treino de hoje'):'Nada marcado para hoje'}</b><br><small>${pl.length?`${f.f.filter(x=>pl.includes(x)).length} de ${pl.length} exercícios`:'Escolha uma rotina ou um alongamento rápido'}</small></span>${ic('vai')}</button></section>`;
}
const linhaRef=r=>`<button class="linha" data-a="verRef" data-v="${r._id}">${r.foto&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(r.foto)?`<img class="mini" src="${r.foto}" alt="">`:`<span class="mini">${ic(icRef[r.ref]||'prato')}</span>`}<span class="cresce"><b>${esc(r.nome)}</b><br><small>${REFN[r.ref]||''}, ${new Date(r.hora).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}${r.demo?' · exemplo':''}</small></span><b class="num">${n0(r.kcal)}</b><small>kcal</small></button>`;
function proxima(){const p=Dados.docs.plano;if(!p)return null;const h=diaDe(),i=Math.round((dataDe(h)-dataDe(p.inicio))/864e5),d=p.dias[i];if(!d)return null;const c=new Set(refsDe(h).map(r=>r.plano)),reg=new Set(refsDe(h).map(r=>r.ref)),ag=ordemRef(refAgora());return d.find(r=>ordemRef(r.r)>=ag&&!c.has(h+'|'+r.r)&&!reg.has(r.r))||null}
const ordemRef=k=>REFS.findIndex(r=>r[0]===k);

/* ---------- HISTÓRICO ---------- */
function tHistorico(){
  const h=diaDe(),m=meta(),ds=Array.from({length:14},(_,i)=>maisDias(h,i-13)),T=ds.map(d=>somaRef(refsDe(d))),max=Math.max(m.kcal*1.3,...T.map(t=>t.kcal*1.05)),com=T.slice(0,13).filter(t=>t.kcal>0);
  const rs=refsDe(U.dia),t=somaRef(rs),f=feitoDe(U.dia),ps=pesos();
  const media=com.length?com.reduce((s,x)=>s+x.kcal,0)/com.length:0,area=166;
  return `<header class="topo"><h1>Histórico</h1>${icb('perfil','pessoa','Perfil e metas')}</header>
  <section class="sec"><p>${com.length?`Média de <b>${n0(media)} kcal</b> nos ${com.length} dias registrados, para uma meta de ${n0(m.kcal)}.`:'Os dias registrados aparecem aqui. Toque numa barra para abrir o dia.'}</p>
   <div class="dias" role="group" aria-label="Calorias dos últimos 14 dias"><div class="metaL" style="bottom:${28+area*m.kcal/max}px"><em>meta</em></div>${ds.map((d,i)=>`<button data-a="verDia" data-v="${d}" aria-pressed="${d===U.dia}" aria-label="${dNome(d)}: ${n0(T[i].kcal)} kcal${T[i].kcal>m.kcal*1.1?', acima da meta':''}" title="${dNome(d)}: ${n0(T[i].kcal)} kcal"><span class="${T[i].kcal>m.kcal*1.1?'mais':''}" style="height:${area*T[i].kcal/max}px"></span>${dataDe(d).getDate()}</button>`).join('')}</div>
   ${T.some(t=>t.kcal>m.kcal*1.1)?`<p class="lin peq" style="gap:7px"><i style="width:12px;height:12px;border-radius:3px;background:var(--laranja)"></i>Mais de 10% acima da meta</p>`:''}</section>
  <section class="sec"><div class="lin entre">${icb('moveDia','volta','Dia anterior',-1)}<h2>${dNome(U.dia)}</h2><button class="ic" data-a="moveDia" data-v="1" aria-label="Dia seguinte" ${U.dia>=h?'disabled':''}>${ic('vai')}</button></div>
   ${rs.length?`<div class="caixa"><div class="lin entre"><b class="num" style="font-size:30px">${n0(t.kcal)} kcal</b><span class="tag ${t.kcal>m.kcal*1.1?'al':''}">${Math.round(t.kcal/m.kcal*100)}% da meta</span></div><small>Faixa: ${n0(t.lo)} a ${n0(t.hi)} kcal</small><p>Proteína ${n0(t.p)} g, carboidrato ${n0(t.c)} g, gordura ${n0(t.gor)} g</p>${f.f.length?`<p class="lin" style="gap:8px">${ic('treino')}${f.f.length} ${f.f.length===1?'exercício feito':'exercícios feitos'}</p>`:''}</div><div>${rs.map(linhaRef).join('')}</div>`:`<div class="vazio">${cao('dormindo',{busto:false})}<p>Nada registrado neste dia.</p>${U.dia<=h?btn('capturar','Registrar refeição','pq'):''}</div>`}</section>
  <section class="sec"><div class="lin entre"><h2>Peso</h2>${btn('pesar',ic('mais')+'Registrar','vz pq')}</div>${ps.length>1?grafPeso(ps):`<p>${ps.length?`Último registro: <b>${n1(ps[0].kg)} kg</b>. Com mais um registro, a linha aparece aqui.`:'Pese-se uma vez por semana, no mesmo horário.'}</p>`}</section>`;
}
function grafPeso(ps){ps=ps.slice(-16);const v=ps.map(p=>p.kg),a=Math.min(...v)-.6,b=Math.max(...v)+.6,x0=dataDe(ps[0].data),dx=dataDe(ps.at(-1).data)-x0||1,X=p=>12+(dataDe(p.data)-x0)/dx*330,Y=k=>104-(k-a)/(b-a)*76,u=ps.at(-1),d=u.kg-ps[0].kg;
  return `<p><b class="num" style="font-size:28px">${n1(u.kg)} kg</b> <small>${d>0?'+':''}${n1(d)} kg desde ${dataDe(ps[0].data).toLocaleDateString('pt-BR',{day:'numeric',month:'short'})}</small></p><svg class="peso" viewBox="0 0 360 130" preserveAspectRatio="none" role="img" aria-label="Peso de ${n1(ps[0].kg)} a ${n1(u.kg)} quilos"><path d="M${ps.map(p=>X(p).toFixed(1)+' '+Y(p.kg).toFixed(1)).join('L')}" fill="none" stroke="var(--roxo)" stroke-width="2.500" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>${ps.map(p=>`<path d="M${X(p)} ${Y(p.kg)}h.01" stroke="var(--roxo)" stroke-width="9" stroke-linecap="round" vector-effect="non-scaling-stroke"><title>${dNome(p.data)}: ${n1(p.kg)} kg</title></path>`).join('')}</svg>`}

/* ---------- PLANO ---------- */
function tPlano(){
  const abasP=[['cardapio','Cardápio'],['despensa','Despensa'],['compras','Compras']];
  return `<header class="topo"><h1>Plano</h1>${icb('perfil','pessoa','Perfil e metas')}</header><section class="sec"><div class="seg">${abasP.map(([k,t])=>`<button data-a="planoAba" data-v="${k}" aria-pressed="${U.planoAba===k}">${t}</button>`).join('')}</div></section>${({cardapio:pCardapio,despensa:pDespensa,compras:pCompras})[U.planoAba]()}`;
}
function pCardapio(){
  const p=Dados.docs.plano,m=meta(),h=diaDe();
  const gera=`${btn('gerar',p?'Refazer 7 dias':'Montar 7 dias','lg','7')}${btn('gerar',p?'Refazer só hoje':'Montar só hoje','sec2 lg','1')}`;
  if(!p)return `<section class="sec"><div class="vazio">${cao('atento')}<h2>O que tem para comer?</h2><p>O cardápio usa primeiro o que está na sua despensa, respeita suas restrições e fecha perto de ${n0(m.kcal)} kcal por dia.</p>${estoque().length?'':btn('planoAba','Preencher a despensa antes','vz','despensa')}</div>${gera}</section>`;
  const i=lim(U.planoDia,0,p.dias.length-1),d=p.dias[i],data=maisDias(p.inicio,i),t=totalItens(d.flatMap(r=>r.itens)),feitas=new Set(refsDe(data).map(r=>r.plano));
  return `<section class="sec">${p.dias.length>1?`<div class="rola">${p.dias.map((_,j)=>{const x=dataDe(maisDias(p.inicio,j));return `<button class="diaB" data-a="planoDia" data-v="${j}" aria-pressed="${i===j}">${SEM[x.getDay()]}<b>${x.getDate()}</b></button>`}).join('')}</div>`:''}
   <div><h2>${dNome(data)}</h2><p>${n0(t.kcal)} kcal, com ${n0(t.p)} g de proteína, ${n0(t.c)} g de carboidrato e ${n0(t.gor)} g de gordura.</p>${p.kcal!==m.kcal?'<p class="peq">Sua meta mudou depois deste cardápio. Refaça para ajustar as porções.</p>':''}</div>
   ${d.map((r,j)=>{const tr=totalItens(r.itens),fe=feitas.has(data+'|'+r.r);return `<article class="caixa"><div class="lin"><span class="mini">${ic(icRef[r.r])}</span><div class="cresce"><small>${REFN[r.r]}, ${n0(tr.kcal)} kcal</small><h3>${esc(r.nome)}</h3></div>${fe?'':icb('trocar','troca','Trocar esta refeição',i+'|'+j)}</div><ul>${r.itens.map(([id,g])=>`<li class="lin entre"><span>${esc(nomeCurto(id))}${AL[id].est?' <span class="tag">estimado</span>':''}</span><b>${g} g</b></li>`).join('')}</ul>${r.preparo?`<p class="peq">${esc(r.preparo)}</p>`:''}${fe?`<p class="lin" style="gap:7px">${ic('ok')}Registrada no diário</p>`:data<=h?btn('comi','Comi isso','sec2 pq',data+'|'+r.r):''}</article>`}).join('')}
   <p class="peq">${p.ia?'Combinações sugeridas pela IA. ':'Combinações montadas pelo próprio app. '}Pesos e calorias calculados com a tabela TACO. Este cardápio não substitui a orientação de um nutricionista.</p>${gera}</section>`;
}
function pDespensa(){
  const e=estoque(),h=diaDe(),v=x=>{if(!x.val)return '';const d=Math.round((dataDe(x.val)-dataDe(h))/864e5);return d<0?'<span class="tag al">Vencido</span>':d<=3?`<span class="tag al">Vence ${d===0?'hoje':d===1?'amanhã':'em '+d+' dias'}</span>`:`<small>Vence ${dataDe(x.val).toLocaleDateString('pt-BR',{day:'numeric',month:'short'})}</small>`};
  const rap=[[4,1,'kg'],[562,1,'kg'],[489,12,'un'],[53,6,'un'],[409,1,'kg'],[182,6,'un'],[157,5,'un'],[110,4,'un'],[901,1,'L'],[461,300,'g'],[7,500,'g'],[92,6,'un']].filter(r=>!e.some(x=>x.id===r[0]));
  const loc=k=>e.filter(x=>(x.loc||'arm')===k);
  return `<section class="sec">${btn('addEst',ic('mais')+'Adicionar alimento','lg')}
   ${e.length?[['gel','Geladeira'],['arm','Armário']].filter(([k])=>loc(k).length).map(([k,t])=>`<h2>${t}</h2><div>${loc(k).map(x=>`<button class="linha" data-a="edEst" data-v="${x._id}"><span class="cresce"><b>${esc(nomeCompra(x.id)||AL[x.id].nome)}</b><br>${v(x)}</span><b>${n1(x.q)} ${x.un}</b>${ic('lapis')}</button>`).join('')}</div>`).join(''):`<div class="vazio">${cao('fome')}<h2>Despensa vazia</h2><p>Conte o que tem na geladeira e no armário. O cardápio parte daqui.</p></div>`}
   ${rap.length?`<h3>Toque para incluir</h3><div class="chips">${rap.map(r=>`<button class="chip" data-a="rapEst" data-v="${r.join('|')}">${esc(nomeCompra(r[0]).split(',')[0]+(r[0]===901?' de vaca':r[0]===409?' (peito)':r[0]===461?' minas':''))}, ${r[1]} ${r[2]}</button>`).join('')}</div>`:''}</section>`;
}
function listaCompras(){const p=Dados.docs.plano;if(!p)return [];const h=diaDe();const fut=p.dias.flatMap((d,i)=>{const dt=maisDias(p.inicio,i);if(dt<h)return [];const c=new Set(refsDe(dt).map(r=>r.plano));return d.filter(r=>!c.has(dt+'|'+r.r))});return compras(fut,estoque().filter(e=>!e.val||e.val>=h))}
function pCompras(){
  const p=Dados.docs.plano;if(!p)return `<section class="sec"><div class="vazio">${cao('atento')}<h2>Monte o cardápio primeiro</h2><p>A lista mostra só o que falta comprar para cumprir o plano.</p>${btn('planoAba','Ir para o cardápio','','cardapio')}</div></section>`;
  const l=listaCompras(),m=p.comprado||{};if(!l.length)return `<section class="sec"><div class="vazio">${cao('feliz')}<h2>Nada para comprar</h2><p>Sua despensa cobre o restante do cardápio.</p></div></section>`;
  const cats=[...new Set(l.map(x=>AL[x.id].cat))];
  return `<section class="sec"><p>O que falta para o restante do cardápio, em peso cru.</p>${cats.map(c=>`<h3>${TACO_CAT[c]}</h3><div>${l.filter(x=>AL[x.id].cat===c).map(x=>`<button class="linha ${m[x.k]?'on':''}" data-a="comprar" data-v="${esc(x.k)}" aria-pressed="${!!m[x.k]}"><span class="check">${ic('ok')}</span><span class="cresce">${esc(nomeCompra(x.id)||nomeCurto(x.id))}</span><b>${x.g>=1000?n1(x.g/1000)+' kg':Math.ceil(x.g/10)*10+' g'}</b></button>`).join('')}</div>`).join('')}${btn('guardarCompra','Guardar marcados na despensa','lg','',l.some(x=>m[x.k])?'':'disabled')}</section>`;
}

/* ---------- TREINO ---------- */
const minutos=l=>Math.max(1,Math.round(l.reduce((s,id)=>{const e=EXM[id];return s+e.series*(e.seg+e.desc)},0)/60));
function tTreino(){
  return `<header class="topo"><h1>Treino</h1>${icb('ofensiva','fogo','Ver ofensiva')}</header><section class="sec"><div class="seg">${[['hoje','Hoje'],['semana','Semana'],['lista','Exercícios']].map(([k,t])=>`<button data-a="treinoAba" data-v="${k}" aria-pressed="${U.treinoAba===k}">${t}</button>`).join('')}</div></section>${({hoje:xHoje,semana:xSemana,lista:xLista})[U.treinoAba]()}`;
}
function xHoje(){
  const h=diaDe(),pl=planejado(h),f=feitoDe(h),nf=pl.filter(x=>f.f.includes(x)).length;
  if(!pl.length)return `<section class="sec"><div class="vazio">${quadroEx(EXM['gato-vaca'],0,'anda')}<h2>${Object.values(semana()).some(l=>l.length)?'Hoje é dia de descanso':'Monte sua semana'}</h2><p>${Object.values(semana()).some(l=>l.length)?'Se quiser, faça um alongamento leve.':'Comece com uma rotina pronta e ajuste depois.'}</p>${btn('treinoAba','Planejar a semana','','semana')}${btn('rapido','Alongar por 3 minutos','vz')}</div></section>`;
  return `<section class="sec"><div class="roxo"><div class="lin entre"><h2>${f.ok?'Treino concluído':`${pl.length} exercícios, ${minutos(pl)} min`}</h2><b>${nf}/${pl.length}</b></div>${quadroEx(EXM[pl.find(x=>!f.f.includes(x))||pl[0]],0,'anda')}${f.ok?'<p>O dia já conta para a sua ofensiva.</p>':btn('iniciar',ic('play')+(nf?'Continuar treino':'Começar treino'),'br')}</div>
  <h2>Checklist de hoje</h2><div>${pl.map(id=>{const e=EXM[id],on=f.f.includes(id);return `<div class="linha"><button class="toque ${on?'on':''}" data-a="marcar" data-v="${id}" aria-pressed="${on}" aria-label="Marcar ${e.nome} como feito"><span class="check">${ic('ok')}</span></button><button class="lin cresce" data-a="verEx" data-v="${id}">${quadroEx(e,(e.ms||900)*.9)}<span class="cresce"><b>${e.nome}</b><br><small>${e.series} × ${e.reps.toLowerCase()}</small></span></button></div>`}).join('')}</div></section>`;
}
function xSemana(){
  const s=semana(),d=U.diaSem,l=s[d]||[];
  return `<section class="sec"><div class="rola">${[1,2,3,4,5,6,0].map(k=>`<button class="diaB" data-a="diaSem" data-v="${k}" aria-pressed="${k===d}">${SEM[k]}<b>${(s[k]||[]).length||'–'}</b></button>`).join('')}</div>
  <div class="lin entre"><h2>${['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'][d]}</h2>${l.length?`<small>cerca de ${minutos(l)} min</small>`:''}</div>
  ${l.length?`<div>${l.map((id,i)=>`<div class="linha">${quadroEx(EXM[id],(EXM[id].ms||900)*.9)}<span class="cresce"><b>${EXM[id].nome}</b><br><small>${EXM[id].alvo}</small></span>${i?icb('subir','volta','Mover para cima: '+EXM[id].nome,i).replace('class="ic"','class="ic" style="transform:rotate(90deg)"'):''}${icb('tirarEx','x','Tirar '+EXM[id].nome,id)}</div>`).join('')}</div>`:'<p>Dia de descanso.</p>'}
  ${btn('escolherEx',ic('mais')+'Escolher exercícios','sec2 lg')}
  <h2>Rotinas prontas</h2><p class="peq">Escolher uma rotina substitui a semana inteira. Dá para desfazer.</p>${ROTINAS.map((r,i)=>`<button class="op" data-a="rotina" data-v="${i}"><span class="mini">${ic('treino')}</span><span><b>${r.nome}</b><small>${r.info}</small></span></button>`).join('')}</section>`;
}
const FIL=[['todos','Todos'],['forca','Força'],['cardio','Fôlego'],['along','Alongamento']];
const filtrados=()=>EXS.filter(e=>U.filtro==='todos'||e.tipo===U.filtro);
const xLista=()=>`<section class="sec"><div class="rola">${FIL.map(([k,t])=>chip('filtro',k,t,U.filtro===k)).join('')}</div><div class="exs">${filtrados().map(e=>`<button data-a="verEx" data-v="${e.id}">${quadroEx(e,(e.ms||900)*.9)}<b>${e.nome}</b><small>${e.alvo}</small></button>`).join('')}</div></section>`;
function fEx(id){const e=EXM[id];folha(`${cabFolha(e.nome)}${quadroEx(e,0,'anda')}<div class="chips"><span class="tag">${e.alvo}</span><span class="tag">${['','Iniciante','Intermediário','Avançado'][e.nivel]}</span><span class="tag">${e.series} × ${e.reps.toLowerCase()}</span></div>
  ${btn('iniciarUm',ic('play')+`Fazer com cronômetro (${e.seg} s)`,'lg',id)}<h3>Como fazer</h3><ol class="passos">${e.passos.map(p=>`<li>${p}</li>`).join('')}</ol><h3>Evite</h3><ul style="display:grid;gap:8px">${e.erros.map(p=>`<li class="lin" style="gap:8px">${ic('x')}${p}</li>`).join('')}</ul><div class="caixa"><h3>Mais fácil</h3><p>${e.facil}</p></div><p class="peq">Pare se sentir dor, tontura ou falta de ar fora do normal.</p>`,true,'ex')}
function fEscolher(){const l=semana()[U.diaSem]||[];folha(`${cabFolha('Escolher exercícios')}<div class="rola">${FIL.map(([k,t])=>chip('filtroE',k,t,U.filtro===k)).join('')}</div><div>${filtrados().map(e=>`<button class="linha ${l.includes(e.id)?'on':''}" data-a="porEx" data-v="${e.id}" aria-pressed="${l.includes(e.id)}">${quadroEx(e,(e.ms||900)*.9)}<span class="cresce"><b>${e.nome}</b><br><small>${e.alvo}</small></span><span class="check">${ic('ok')}</span></button>`).join('')}</div>${btn('fechar','Pronto','lg')}`,true,'escolher')}
const porSemana=dias=>Dados.por('semana',{dias});
function marcar(id,forca){const h=diaDe(),d=structuredClone(feitoDe(h)),tem=d.f.includes(id),pl=planejado(h);if(tem&&!forca)d.f=d.f.filter(x=>x!==id);else if(!tem)d.f=[...d.f,id];const era=d.ok;d.ok=pl.length?pl.every(x=>d.f.includes(x)):d.f.length>=3;Dados.por('dia_'+h,d);return d.ok&&!era}

/* cronômetro */
let som;const bipe=(f=880,t=.12)=>{try{som??=new (window.AudioContext||window.webkitAudioContext)();const o=som.createOscillator(),g=som.createGain();o.frequency.value=f;g.gain.setValueAtTime(.16,som.currentTime);g.gain.exponentialRampToValueAtTime(.001,som.currentTime+t);o.connect(g).connect(som.destination);o.start();o.stop(som.currentTime+t)}catch{}};
function iniciar(l){if(!l.length)return;fechar();bipe(660);NATIVO?.acordado?.(true);P={l,i:0,s:1,fase:'prep',dur:5,resta:5,ini:performance.now(),pausa:false,ult:9};pPintar();$('#cheia').hidden=false}
function pPintar(){
  const c=$('#cheia');if(P.fase==='fim'){const o=ofens();c.innerHTML=`<div class="capa"><h1>Muito bem!</h1><p>${P.l.length===1?'Exercício concluído.':`${P.l.length} exercícios concluídos.`} ${o.hojeOk?`Ofensiva: ${o.n} ${o.n===1?'dia':'dias'}.`:''}</p>${cao('feliz')}<div class="mesa">${btn('sairPlayer','Voltar ao treino','lg')}</div></div>`;return}
  const e=EXM[P.l[P.i]],prox=EXM[P.l[P.i+1]];
  c.innerHTML=`<div class="play"><div class="lin entre">${icb('sairPlayer','x','Sair do treino')}<b>Exercício ${P.i+1} de ${P.l.length}</b><span style="width:44px"></span></div><div class="prog"><i id="pBar"></i></div>${quadroEx(e,0,'anda')}<div><h2 style="font-size:28px">${P.fase==='desc'?'Descanse':e.nome}</h2><p>${P.fase==='prep'?'Prepare-se':P.fase==='desc'?`Depois: ${P.s<=e.series?e.nome:prox?.nome||''}`:`Série ${P.s} de ${e.series}. ${e.reps}`}</p></div><p class="num" id="pNum" role="timer">${Math.ceil(P.resta)}</p><p>${P.fase==='trab'?e.passos[(P.s-1)%e.passos.length]:'Mais fácil: '+e.facil[0].toLowerCase()+e.facil.slice(1)}</p><div class="barraT">${icb('menosP','volta','Voltar exercício')}<button class="ic grande" data-a="pausar" aria-label="${P.pausa?'Continuar':'Pausar'}">${ic(P.pausa?'play':'pausa')}</button>${icb('pular','pula','Pular etapa')}</div></div>`;
}
function fase(f,d){P.fase=f;P.dur=P.resta=d;P.ini=performance.now();P.ult=9;pPintar()}
function avanca(){
  const e=EXM[P.l[P.i]];
  if(P.fase==='prep'){bipe(990,.3);return fase('trab',e.seg)}
  if(P.fase==='trab'){bipe(520,.35);navigator.vibrate?.(200);P.s++;
    if(P.s>e.series){marcar(e.id,true);if(P.i===P.l.length-1){pintar();return fase('fim',0)}}
    return e.desc?fase('desc',e.desc):avanca()}
  if(P.s>e.series){P.i++;P.s=1}
  bipe(990,.3);fase('trab',EXM[P.l[P.i]].seg);
}
function quadro(t){
  const parado=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(!parado)document.querySelectorAll('svg.anda').forEach(s=>{if(P?.pausa&&s.closest('.play'))return;s.innerHTML=cenaEx(EXM[s.dataset.ex],t)});
  if(P&&P.fase!=='fim'&&!P.pausa){P.resta=P.dur-(performance.now()-P.ini)/1000;const n=Math.ceil(P.resta);
    if(P.resta<=0)avanca();else{const x=$('#pNum');if(x&&x.textContent!==String(n)){x.textContent=n;if(n<=3)bipe(740,.08)}const b=$('#pBar');if(b)b.style.width=(1-P.resta/P.dur)*100+'%'}}
  requestAnimationFrame(quadro);
}

/* ---------- REGISTRAR REFEIÇÃO ---------- */
const novoA=()=>({et:'escolha',fotos:{},prev:{},cm:perfil().prato||null,ref:refAgora(),data:U.tab==='historico'?U.dia:diaDe(),texto:'',itens:[],inv:{},invs:[],nome:''});
function fCaptura(){
  if(A.et==='analisando')return folha(`${cabFolha('Olhando o seu prato')}<div class="vazio farejando" style="flex:1">${cao('atento',{biscoito:false})}<h3>Separando cada alimento</h3><p>O Biscoito mede a área e a altura de cada item. Costuma levar de 10 a 60 segundos.</p>${btn('pararIA','Parar','sec2')}</div>`,true,'cap');
  if(A.et==='resultado')return fResultado();
  const f=A.prev,al=(k,t,s)=>`<button class="alvo" data-a="tirar" data-v="${k}" aria-label="${t}">${f[k]?`<img src="${f[k]}" alt="${t}"><span class="tag" style="position:absolute;left:10px;bottom:10px">${t}</span>`:`${ic('camera')}<b>${t}</b><small>${s}</small>`}</button>`;
  folha(`${cabFolha('Registrar refeição')}<div class="rola">${REFS.map(r=>chip('ref',r[0],r[1],A.ref===r[0])).join('')}</div>${A.data!==diaDe()?`<p>Registrando em <b>${dNome(A.data)}</b>.</p>`:''}
  ${A.erro?`<p class="erro" role="alert">${esc(A.erro)}</p>`:''}
  <div class="duas">${al('cima','Foto de cima','Prato inteiro na imagem')}${al('lado','Foto de lado','Opcional, mede a altura')}</div>
  <div class="lin quebra" style="gap:4px">${btn('galeria',ic('imagem')+'Escolher da galeria','vz pq','cima')}${btn('pratoEx','Usar prato de exemplo','vz pq')}</div>
  <div><h3 style="margin-bottom:8px">Diâmetro do prato</h3>${chipsPrato()}</div>
  <label class="c">Quer contar algo que a foto não mostra?<textarea id="obsTxt" maxlength="600" placeholder="Ex.: feijão por baixo do arroz, frango frito no azeite. Sem foto, descreva a refeição toda.">${esc(A.texto)}</textarea></label>
  ${btn('analisar','Analisar com IA','lg','',IA.fn?'':'disabled')}${IA.fn?(IA.img?'':'<p class="peq">Esta tela não consegue enviar fotos. A análise usa só o texto.</p>'):'<p class="peq">A análise por IA não está disponível agora. Você ainda pode procurar na tabela ou usar o prato de exemplo.</p>'}
  ${btn('manual',ic('busca')+'Procurar na tabela','sec2 lg')}<p class="peq">A foto é enviada ${NATIVO?'à IA na Cloudflare':'ao Claude'} só para a análise. No diário fica apenas uma miniatura.</p>`,true,'cap');
}
const chipsPrato=()=>{const p=[[26,'Raso 26 cm'],[22,'Fundo 22 cm'],[19,'Sobremesa 19 cm']],x=perfil().prato;if(x&&!p.some(y=>y[0]===x))p.unshift([x,`O meu, ${x} cm`]);return `<div class="chips">${p.map(([v,t])=>chip('cm',v,t,A.cm===v)).join('')}${chip('cm','','Não sei',!A.cm)}</div>`};
async function reduzir(b,lado,q){const u=URL.createObjectURL(b);try{const im=new Image();im.src=u;await im.decode();const e=Math.min(1,lado/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*e);c.height=Math.round(im.height*e);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return await new Promise((ok,no)=>c.toBlob(x=>x?ok({blob:x,url:c.toDataURL('image/jpeg',q)}):no(0),'image/jpeg',q))}finally{URL.revokeObjectURL(u)}}
let alvoFoto='cima';
async function poeFoto(alvo,f){const g=await reduzir(f,NATIVO?1100:1280,.85),m=await reduzir(f,200,.6);A.fotos[alvo]=g.blob;A.prev[alvo]=g.url;if(alvo==='cima')A.mini=m.url;A.erro=''}
function abrirCamera(alvo){const eu=A;guardaTxt();Camera.abrir({alvo,temLado:!!A.fotos.lado,
  aoUsar:async(a,c,segue)=>{if(A!==eu)return;try{await poeFoto(a,await new Promise(ok=>c.toBlob(ok,'image/jpeg',.92)))}catch{A.erro='Não consegui guardar essa foto. Tente de novo.'}if(!segue)fCaptura()},
  aoFechar:()=>{if(A===eu)fCaptura()},sistema:a=>{alvoFoto=a;$('#fotoCam').click()},galeria:a=>{alvoFoto=a;$('#fotoGal').click()}})}
async function recebeFoto(e){const f=e.target.files[0];e.target.value='';if(!f||!A)return;guardaTxt();try{await poeFoto(alvoFoto,f)}catch{A.erro='Não consegui abrir essa imagem. Use uma foto em JPG ou PNG.'}fCaptura()}
$('#fotoCam').onchange=$('#fotoGal').onchange=recebeFoto;
const guardaTxt=()=>{const t=$('#obsTxt');if(t&&A)A.texto=t.value};
async function analisar(){
  guardaTxt();const fotos=IA.img?[A.fotos.cima,A.fotos.lado].filter(Boolean):[];
  if(!A.fotos.cima&&A.fotos.lado){A.erro='Falta a foto de cima, que mostra o prato inteiro.';return fCaptura()}
  if(!fotos.length&&A.texto.trim().length<4){A.erro=IA.img?'Tire uma foto de cima ou descreva a refeição.':'Descreva a refeição por texto.';return fCaptura()}
  const eu=A;A.erro='';A.et='analisando';A.ctl=new AbortController();fCaptura();
  try{const r=await IA.prato({fotos,texto:A.texto,cm:fotos.length?A.cm:null,sinal:A.ctl.signal});if(A!==eu)return;
    if(!r.itens.length){A.et='escolha';A.erro=r.obs||'Não encontrei comida nessa foto. Tente de novo com mais luz e o prato inteiro.'}
    else Object.assign(A,{et:'resultado',itens:r.itens,invs:r.invs,inv:Object.fromEntries(r.invs.map(x=>[x.t,'ns'])),nome:r.nome,obs:r.obs,lateral:fotos.length>1,cmEst:r.cmEst,comFoto:fotos.length>0});
  }catch(e){if(A!==eu)return;A.et='escolha';if(e?.code!=='cancelled')A.erro=IA.erro(e)}
  if(folhaAtual==='cap')fCaptura();
}
const PRATO=`<svg viewBox="0 0 240 200" role="img" aria-label="Prato de exemplo ilustrado"><circle cx="120" cy="100" r="96" fill="#fff"/><circle cx="120" cy="100" r="76" fill="#F1EBFF"/><path d="M62 78Q80 38 122 40Q126 74 108 98Q82 112 58 102Z" fill="#fff" stroke="#DDD2F5" stroke-width="3"/><path d="M58 106Q88 116 112 102Q126 126 116 166Q74 158 58 106Z" fill="#8A4B2A"/><path d="M76 122h.1M92 134h.1M96 116h.1M104 148h.1M86 146h.1" stroke="#5E2F18" stroke-width="9" stroke-linecap="round"/><path d="M128 46Q176 48 182 88Q160 104 122 94Q132 70 128 46Z" fill="#E0A458"/><path d="M140 62l22 20M152 58l18 20" stroke="#A8682A" stroke-width="5" stroke-linecap="round"/><path d="M124 104Q156 112 184 98Q182 146 126 168Q134 132 124 104Z" fill="#54A15A"/><circle cx="150" cy="128" r="14" fill="#E4483C"/><circle cx="166" cy="112" r="10" fill="#E4483C"/></svg>`;
function pratoExemplo(){Object.assign(A,{et:'resultado',ex:true,nome:'Arroz, feijão, frango e salada',cm:A.cm||26,lateral:false,comFoto:true,obs:'',invs:[{t:'oleo',por:'O frango grelhado e o arroz costumam levar óleo.'},{t:'molho',por:'A salada pode ter tempero que não aparece de cima.'}],inv:{oleo:'ns',molho:'ns'},itens:[
  {n:'Arroz branco',id:3,forma:'camada',pct:18,alt:2,dens:.75,conf:'media',ve:'Monte irregular, a altura foi estimada só de cima.'},{n:'Feijão carioca',id:561,forma:'camada',pct:16,alt:1.4,dens:1,conf:'media',ve:'Parte pode estar por baixo do arroz.'},{n:'Peito de frango grelhado',id:410,forma:'camada',pct:13,alt:1.7,dens:1,conf:'alta',ve:'Filé inteiro e bem visível.'},{n:'Alface',id:78,forma:'camada',pct:15,alt:2.500,dens:.12,conf:'baixa',ve:'Folhas soltas ocupam área e pesam pouco.'},{n:'Tomate',id:157,forma:'camada',pct:7,alt:1,dens:.95,conf:'alta',ve:'Rodelas separadas.'}]});fCaptura()}
function fResultado(){
  const t=somaPrato(A),esc2=t.hi*1.1||1,m=meta(),dia=somaRef(refsDe(A.data).filter(r=>r._id!==A.edita)),dep=dia.kcal+t.kcal;
  folha(`${cabFolha(A.edita?'Editar refeição':'Confira o prato',A.edita?'':icb('voltarCap','volta','Voltar'))}
  ${A.ex?`<div class="foto">${PRATO}<span class="tag">Prato de exemplo</span></div>`:A.prev.cima?`<div class="foto"><img src="${A.prev.cima}" alt="Foto do prato"></div>`:''}
  <div class="roxo total"><small>Estimativa da refeição</small><p class="num">${n0(t.kcal)} kcal</p><div class="fx" aria-hidden="true"><i style="left:${t.lo/esc2*100}%;width:${(t.hi-t.lo)/esc2*100}%"></i><b style="left:${t.kcal/esc2*100}%"></b></div><p>Entre ${n0(t.lo)} e ${n0(t.hi)} kcal, com cerca de ${n0(t.gr)} g</p><p>Proteína ${n0(t.p)} g, carboidrato ${n0(t.c)} g, gordura ${n0(t.gor)} g</p></div>
  ${dep>m.kcal*1.1?`<div class="sit passou">${ic('alerta')}<p>Com esta refeição o dia vai a ${n0(dep)} kcal, acima da meta de ${n0(m.kcal)}.</p></div>`:''}
  <label class="c">Nome<input id="nomeRef" maxlength="70" value="${esc(A.nome)}" placeholder="Ex.: Almoço em casa"></label><div class="rola">${REFS.map(r=>chip('ref',r[0],r[1],A.ref===r[0])).join('')}</div>
  ${A.comFoto?`<div><h3 style="margin-bottom:8px">Escala: diâmetro do prato</h3>${chipsPrato()}${!A.cm&&A.cmEst?`<p class="peq" style="margin-top:8px">Pela foto, o prato parece ter ${n0(A.cmEst)} cm. Confirmar a medida reduz a margem de erro.</p>`:''}</div>`:''}
  <div><h2>Alimentos</h2>${A.itens.map((i,k)=>{const g=gramasDe(i,A.cm||A.cmEst),n=nut(por100(i),g),mg=margemDe(i,A);return `<div class="item"><div class="lin entre"><b>${esc(i.n)}</b>${icb('tirarItem','lixo','Tirar '+i.n,k)}</div><div class="lin entre quebra"><div class="gr">${icb('gMenos','menos','Diminuir '+i.n,k)}<input id="g${k}" data-g="${k}" inputmode="numeric" value="${g}" aria-label="Gramas de ${esc(i.n)}">${icb('gMais','mais','Aumentar '+i.n,k)}<span>g</span></div><div style="text-align:end"><b class="num">${n0(n.kcal)} kcal</b><br><small>${n0(n.kcal*(1-mg))} a ${n0(n.kcal*(1+mg))}</small></div></div>
   <p class="peq">${i.manual!=null?'Peso informado por você.':i.forma==='camada'?`${n0(i.pct)}% do prato, ${n1(i.alt)} cm de altura. ${esc(i.ve)}`:esc(i.ve||'')}</p><div class="chips">${i.conf==='baixa'&&i.manual==null?'<span class="tag al">Difícil de ver</span>':''}${i.id&&!AL[i.id].est?`<span class="tag" style="white-space:normal">TACO: ${esc(nomeCurto(i.id))}</span>`:'<span class="tag al">Valor estimado</span>'}</div></div>`}).join('')||'<p>Nenhum alimento ainda.</p>'}</div>
  ${btn('manual',ic('mais')+'Adicionar alimento','sec2 lg')}
  <div class="caixa"><h2>O que a câmera não vê</h2>${Object.keys(INV).map(k=>{const v=A.invs.find(x=>x.t===k),on=k in A.inv;return on?`<div style="display:grid;gap:8px"><h3>${INV[k].t}</h3>${v?.por?`<p class="peq">${esc(v.por)}</p>`:''}<div class="chips">${INV[k].op.map(o=>chip('inv',k+'|'+o[0],o[1],A.inv[k]===o[0])).join('')}</div></div>`:btn('addInv',ic('mais')+INV[k].t,'vz pq',k)}).join('')}</div>
  ${A.obs?`<p class="peq">${esc(A.obs)}</p>`:''}${btn('salvarRef',A.edita?'Salvar alterações':'Salvar no diário','lg','',A.itens.length?'':'disabled')}`,true,'cap');
}
function salvarRef(){
  A.nome=$('#nomeRef')?.value.trim()||A.nome;const cm=A.cm||A.cmEst,t=somaPrato({...A,cm:A.cm,itens:A.itens.map(i=>i.manual==null&&!A.cm&&A.cmEst&&i.forma==='camada'?{...i,forma:'unidade',g:gramasDe(i,cm)}:i)});
  const id=A.edita||novoId('ref_'),ant=Dados.docs[id]||{};
  let hora=ant.hora;if(!hora){const d=dataDe(A.data),ag=new Date();A.data===diaDe()?d.setHours(ag.getHours(),ag.getMinutes()):d.setHours(REFS[ordemRef(A.ref)][3]);hora=d.getTime()}
  Dados.por(id,{...ant,data:A.data,hora,ref:A.ref,nome:A.nome||REFN[A.ref],itens:A.itens.map(i=>({n:i.n,id:i.id||null,m:i.id?null:i.m,gr:gramasDe(i,cm),conf:i.manual!=null?'manual':i.conf||'media'})),inv:A.inv,kcal:t.kcal,lo:t.lo,hi:t.hi,p:t.p,c:t.c,gor:t.gor,gr:t.gr,foto:A.mini||ant.foto||null});
  delete Dados.docs[id].demo;const ed=A.edita;A=null;fechar();pintar();const o=ofens();aviso(ed?'Refeição atualizada.':o.hojeOk&&refsDe(diaDe()).length===2?`Ofensiva garantida: ${o.n} ${o.n===1?'dia':'dias'}!`:'Refeição salva no diário.');
}
function fBusca(destino){U.dest=destino;folha(`${cabFolha(destino==='est'?'Adicionar à despensa':'Procurar alimento',destino==='est'?'':icb('voltarRes','volta','Voltar'))}<label class="c">Nome do alimento<input id="busca" type="search" autocomplete="off" placeholder="Ex.: arroz cozido"></label><div id="res"><p class="peq">591 alimentos da tabela TACO e ${EXTRA.length} complementos estimados.</p></div>`,true,'busca');$('#busca').focus()}
function resBusca(){const q=$('#busca').value,l=buscar(q);$('#res').innerHTML=q.trim()?(l.length?l.map(a=>`<button class="linha" data-a="escolheAl" data-v="${a.id}"><span class="cresce">${esc(a.nome)}${a.est?' <span class="tag">estimado</span>':''}</span><b>${a.kcal}</b><small>kcal/100 g</small></button>`).join(''):`<p>Nada com esse nome. ${U.dest==='est'?'Tente um nome mais simples.':'Tente um nome mais simples ou descreva a refeição para a IA.'}</p>`):''}
function fRef(id){const r=Dados.docs[id];if(!r)return;folha(`${cabFolha(esc(r.nome))}<p>${REFN[r.ref]}, ${dNome(r.data)}</p><div class="roxo total"><p class="num">${n0(r.kcal)} kcal</p><p>Entre ${n0(r.lo)} e ${n0(r.hi)} kcal</p><p>Proteína ${n0(r.p)} g, carboidrato ${n0(r.c)} g, gordura ${n0(r.gor)} g</p></div><div>${r.itens.map(i=>`<div class="linha"><span class="cresce">${esc(i.n)}</span><b>${n0(i.gr)} g</b><small>${n0(nut(por100(i),i.gr).kcal)} kcal</small></div>`).join('')}${Object.entries(r.inv||{}).map(([k,v])=>`<div class="linha"><span class="cresce">${INV[k].t}</span><small>${INV[k].op.find(o=>o[0]===v)?.[1]}</small></div>`).join('')}</div><div class="grade2">${btn('editarRef',ic('lapis')+'Editar','sec2',id)}${btn('apagarRef',ic('lixo')+'Apagar','sec2',id)}</div>${btn('repetir','Repetir hoje','vz',id)}`,false,'ref')}

/* despensa */
function fEst(id,al){const e=id?Dados.docs[id]:{id:al,q:'',un:/^(ovo|pao, trigo, fr|banana|maca|laranja)/.test(norm(AL[al].nome))?'un':'g',val:'',loc:[1,2,4,5,6,8].includes(AL[al].cat)?'gel':'arm'};U.est={id,al:e.id,loc:e.loc||'arm'};
  folha(`${cabFolha(esc(AL[e.id].nome))}<div class="grade2"><label class="c">Quantidade<input id="eq" inputmode="decimal" value="${String(e.q).replace('.',',')}" placeholder="500"></label><label class="c">Medida<select id="eun">${[['g','gramas'],['kg','quilos'],['ml','ml'],['L','litros'],['un','unidades']].map(([k,t])=>`<option value="${k}" ${e.un===k?'selected':''}>${t}</option>`).join('')}</select></label></div><label class="c">Validade (opcional)<input id="eval" type="date" value="${esc(e.val||'')}"></label><div class="chips" id="eloc">${chip('eloc','gel','Geladeira',e.loc==='gel')}${chip('eloc','arm','Armário',e.loc!=='gel')}</div><p class="erro" id="eerr" role="alert"></p>${btn('salvarEst','Salvar','lg')}${id?btn('tirarEst','Tirar da despensa','vz',id):''}`,false,'est')}
function baixa(r){ // desconta da despensa o que a refeição usou
  const es=estoque(),l=r.itens.map(([id,g])=>{const e=es.find(x=>chave(x.id)===chave(id));return e?{e,g:Math.min(emGramas(e),cozido(AL[e.id])?g:g*fatorCru(id))}:null}).filter(Boolean);
  if(!l.length)return false;U.baixa=l;folha(`${cabFolha('Dar baixa na despensa?')}<p>Esta refeição usou itens que você tem em casa.</p><div>${l.map(x=>`<div class="linha"><span class="cresce">${esc(nomeCompra(x.e.id))}</span><b>−${x.e.un==='un'?n1(deGramas(x.g,x.e))+' un':n0(x.g)+' g'}</b></div>`).join('')}</div>${btn('darBaixa','Descontar','lg')}${btn('fechar','Agora não','vz')}`,false,'baixa');return true}

/* gerar plano */
async function gerar(dias){
  const p=perfil(),m=meta(),al=permitidos(p),ok=new Set(al.map(a=>a.id)),es=estoque().filter(e=>ok.has(e.id)&&(!e.val||e.val>=diaDe()));
  const salvar=(d,ia)=>{Dados.por('plano',{inicio:diaDe(),dias:d,ia,kcal:m.kcal,comprado:{}});U.planoDia=0;U.planoAba='cardapio';if(folhaAtual==='gera')fechar();pintar('vai');aviso(ia?'Cardápio pronto.':'Cardápio pronto, montado sem IA.')};
  U.semIA=()=>salvar(planoBase(dias,ok,es,m.kcal),false);
  if(!IA.fn)return U.semIA();
  const tot=dias*4;U.ctl=new AbortController();const ctl=U.ctl;
  folha(`${cabFolha('Montando o cardápio')}<div class="vazio farejando">${cao('atento',{biscoito:false})}<p id="gTxt">Conferindo sua despensa. Costuma levar até 1 minuto.</p><div class="prog" style="width:100%;flex:none"><i id="gBar" style="width:3%"></i></div></div>${btn('semIA','Montar sem IA, agora','sec2 lg')}`,false,'gera');
  try{const d=await IA.plano({dias,perfil:p,meta:m,estoque:es,ok:al,sinal:ctl.signal,aoAndar:n=>{if($('#gTxt')&&n){$('#gTxt').textContent=`${Math.min(n,tot)} de ${tot} refeições`;$('#gBar').style.width=lim(n/tot*100,3,100)+'%'}}});if(!ctl.signal.aborted)salvar(d,true)}
  catch(e){if(ctl.signal.aborted||folhaAtual!=='gera')return;folha(`${cabFolha('Não deu certo')}<p>${IA.erro(e)}</p>${btn('gerar','Tentar de novo','lg',dias)}${btn('semIA','Montar sem IA','sec2 lg')}`,false,'gera')}
}

/* ---------- OFENSIVA, WIDGETS, PERFIL ---------- */
const semDias=o=>{const s=semanaDe(diaDe());return `<div class="sem">${[0,1,2,3,4,5,6].map(i=>{const d=maisDias(s,i),f=o.v(d),g=o.folga===d;return `<div class="${f?'f':g?'g':''}" aria-label="${dNome(d)}: ${f?'cumprido':g?'folga':'sem registro'}"><i>${f?ic('ok'):''}</i>${'STQQSSD'[i]}</div>`}).join('')}</div>`};
function fOfensiva(){
  const o=ofens(),h=diaDe(),m=meta(),t=somaRef(refsDe(h)),r=lim(t.kcal/m.kcal,0,1),px=proxima(),hum=o.hojeOk?'feliz':new Date().getHours()>=18?'preocupado':'atento';
  folha(`${cabFolha('Ofensiva')}<div class="roxo"><div class="lin"><div class="cresce"><p class="num" style="font-size:64px">${o.n}</p><p>${o.n===1?'dia seguido':'dias seguidos'}</p></div><div style="width:120px">${cao(hum,{busto:false})}</div></div>${semDias(o)}<p>${o.hojeOk?'Hoje já contou.':'Para contar hoje: 2 refeições registradas ou o treino do dia.'} ${o.folgaUsada?'A folga desta semana já foi usada.':'Você tem 1 folga nesta semana.'}</p></div>
  <h2>Widgets</h2><p>Prévia com os seus dados. ${NATIVO?'Eles se atualizam sozinhos quando você registra algo.':'Eles funcionam de verdade no app Android.'}</p>${NATIVO?`<div class="lin quebra">${btn('fixar','Colocar o pequeno','sec2 pq','p')}${btn('fixar','Colocar o médio','sec2 pq','m')}</div>`:''}
  <div class="celu"><div class="wid wp"><p class="num">${o.n}</p><b>${o.n===1?'dia':'dias'}</b>${cao(hum,{busto:false})}</div>
   <div class="wid wm"><svg viewBox="0 0 90 90" role="img" aria-label="${n0(t.kcal)} de ${n0(m.kcal)} kcal"><circle cx="45" cy="45" r="37" fill="none" stroke="#E8E0FC" stroke-width="10"/><circle cx="45" cy="45" r="37" fill="none" stroke="${t.kcal>m.kcal*1.1?'#B65200':'#6B35E8'}" stroke-width="10" ${r?'stroke-linecap="round"':'stroke-opacity="0"'} stroke-dasharray="${232.5*r} 233" transform="rotate(-90 45 45)"/><text x="45" y="50" text-anchor="middle" font-family="Gabarito" font-weight="700" font-size="17" fill="#15111C">${Math.round(t.kcal/m.kcal*100)}%</text></svg><div style="display:grid;gap:8px"><div><b>${n0(t.kcal)} de ${n0(m.kcal)} kcal</b><br><small>${px?`A seguir: ${REFN[px.r].toLowerCase()}`:`Ofensiva de ${o.n} ${o.n===1?'dia':'dias'}`}</small></div>${semDias(o)}</div></div>
   <div class="apps"><i class="nosso">${cao('feliz',{busto:false,biscoito:false})}</i><i></i><i></i><i></i></div></div>`,true,'of')}
function fPerfil(){
  const p=perfil(),m=meta(),modo=lerModo();
  folha(`${cabFolha(p.nome?esc(p.nome):'Seu perfil')}<div class="roxo"><small>Meta diária</small><p class="num" style="font-size:44px">${n0(m.kcal)} kcal</p><p>Proteína ${m.p} g, carboidrato ${m.c} g, gordura ${m.gor} g</p></div>${m.avisos.map(a=>`<div class="sit quase">${ic('atencao')}<p>${a}</p></div>`).join('')}
  <div class="caixa"><h3>De onde vem esse número</h3><p>Em repouso, seu corpo gasta perto de ${n0(m.tmb)} kcal (fórmula de Mifflin-St Jeor). Com a sua rotina, ${n0(m.gasto)} kcal. Objetivo em uso: ${OBJ[m.obj].toLowerCase()}. Proteína a ${n1(m.gkg)} g por quilo.</p><p class="peq">IMC de ${n1(m.imc)}. O treino não aumenta a meta, porque o nível de atividade já entra na conta. Tudo aqui é estimativa e não substitui médico ou nutricionista.</p></div>
  ${btn('editarPerfil',ic('lapis')+'Alterar meus dados e objetivo','lg')}
  <div><h3 style="margin-bottom:8px">Aparência</h3><div class="seg">${[['auto','Automático'],['claro','Claro'],['escuro','Escuro']].map(([k,t])=>`<button data-a="modo" data-v="${k}" aria-pressed="${modo===k}">${t}</button>`).join('')}</div></div>
  ${NATIVO?'':'<claude-share></claude-share>'}
  <div class="caixa"><h3>Seus dados</h3><p>${Dados.modo==='conta'?'Salvos no seu espaço privado. Outras pessoas que abrirem o app têm o próprio diário.':NATIVO?'Salvos só neste celular. Se desinstalar o app, o diário vai junto.':'Salvos só neste aparelho e navegador.'}</p>${Dados.tipo('').some(d=>d.demo)?btn('tirarExemplo','Remover os dados de exemplo','sec2 pq'):btn('exemplo','Carregar 7 dias de exemplo','sec2 pq')}</div>
  <p class="peq">Alimentos: Tabela Brasileira de Composição de Alimentos (TACO), NEPA/Unicamp. Itens com o selo “estimado” não vêm da tabela.</p>`,true,'perfil')}
const lerModo=()=>{try{return localStorage.getItem('modo')||'auto'}catch{return 'auto'}};
const usaModo=m=>{m==='auto'?delete document.documentElement.dataset.modo:document.documentElement.dataset.modo=m};usaModo(lerModo());

/* ---------- CADASTRO ---------- */
const PASSOS=['capa','obj','voce','ativ','saude','comida','fim'];
function cadastro(){
  U.onb??={i:0,d:{obj:null,ritmo:'leve',sexo:null,ativ:null,cond:[],restr:[],prato:26,nome:'',idade:'',altura:'',peso:'',evita:''}};
  const {i,d}=U.onb,k=PASSOS[i],c=$('#cheia');c.hidden=false;$('#abas').hidden=true;
  if(k==='capa'){c.innerHTML=`<div class="capa"><h1>sAUAUdável</h1><p>Fotografe o prato e veja se o dia está no rumo certo.</p>${cao('feliz')}<div class="mesa">${btn('onbVai','Começar','lg')}${Dados.modo==='local'?'<small style="color:#5D5668">Os dados ficam só neste aparelho.</small>':''}</div></div>`;return}
  const cp=(id,l,at='')=>`<label class="c">${l}<input id="o_${id}" data-o="${id}" value="${esc(d[id])}" ${at}></label>`,op=(ch,v,t,s)=>`<button class="op" data-a="onbOp" data-v="${ch}|${v}" aria-pressed="${d[ch]===v}"><span><b>${t}</b>${s?`<small>${s}</small>`:''}</span></button>`;
  const T={
   obj:()=>`<h1>Qual é o seu objetivo?</h1>${op('obj','emagrecer','Emagrecer','Perder gordura aos poucos')}${op('obj','manter','Manter o peso','Comer melhor, sem mudar o peso')}${op('obj','massa','Ganhar massa muscular','Mais proteína e um pouco mais de energia')}${op('obj','engordar','Ganhar peso','Subir o peso de forma gradual')}${d.obj&&d.obj!=='manter'?`<h3>Em que ritmo?</h3><div class="chips">${chip('onbOp','ritmo|leve','Leve',d.ritmo==='leve')}${chip('onbOp','ritmo|moderado','Moderado',d.ritmo==='moderado')}</div>`:''}`,
   voce:()=>`<h1>Sobre você</h1>${cp('nome','Como quer ser chamado? (opcional)','maxlength="30" autocomplete="given-name"')}<div><h3 style="margin-bottom:8px">Sexo usado na fórmula</h3><div class="chips">${chip('onbOp','sexo|f','Feminino',d.sexo==='f')}${chip('onbOp','sexo|m','Masculino',d.sexo==='m')}${chip('onbOp','sexo|x','Prefiro a média',d.sexo==='x')}</div></div><div class="grade2">${cp('idade','Idade','inputmode="numeric" placeholder="anos"')}${cp('altura','Altura','inputmode="numeric" placeholder="cm"')}</div>${cp('peso','Peso','inputmode="decimal" placeholder="kg"')}`,
   ativ:()=>`<h1>Como é a sua rotina?</h1>${ATIV.map(a=>op('ativ',a[0],a[1],a[2])).join('')}`,
   saude:()=>`<h1>Algo que devemos saber?</h1><p>Nesses casos o app não corta calorias e recomenda acompanhamento profissional.</p>${Object.entries(COND).map(([c,t])=>`<button class="op" data-a="onbMul" data-v="cond|${c}" aria-pressed="${d.cond.includes(c)}"><b>${t}</b></button>`).join('')}<p class="peq">Nada disso? É só continuar.</p>`,
   comida:()=>`<h1>O que fica fora do prato?</h1><div class="chips">${Object.entries(RESTR).map(([c,t])=>chip('onbMul','restr|'+c,t,d.restr.includes(c))).join('')}</div>${cp('evita','Outros alimentos que você não come','placeholder="Ex.: fígado, quiabo" maxlength="200"')}<div><h3 style="margin-bottom:8px">Seu prato mais usado</h3><p class="peq" style="margin-bottom:10px">Meça de borda a borda. É a régua do app nas fotos.</p>${cp('prato','Diâmetro em cm','inputmode="numeric"')}</div>${d.restr.length?'<p class="peq">O filtro usa o nome dos alimentos. Em caso de alergia, confira sempre o rótulo.</p>':''}`,
   fim:()=>{const m=metas(d);return `<h1>${d.nome?esc(d.nome)+', sua':'Sua'} meta está pronta</h1><div class="roxo total"><p class="num">${n0(m.kcal)} kcal</p><p>por dia</p><p>Proteína ${m.p} g, carboidrato ${m.c} g, gordura ${m.gor} g</p></div>${m.avisos.map(a=>`<div class="sit quase">${ic('atencao')}<p>${a}</p></div>`).join('')}<p>Seu corpo gasta perto de ${n0(m.gasto)} kcal por dia. Objetivo em uso: ${OBJ[m.obj].toLowerCase()}.</p><div style="width:150px;margin:auto">${cao('feliz')}</div><p class="peq">É uma estimativa para adultos saudáveis, não uma prescrição.</p>`}};
  c.innerHTML=`<div class="cad"><div class="lin">${icb('onbVolta','volta','Voltar')}<div class="prog"><i style="width:${i/(PASSOS.length-1)*100}%"></i></div>${U.onb.ed?icb('onbSai','x','Cancelar'):''}</div><div class="corpo ${U.onb.dir||''}">${T[k]()}<p class="erro" role="alert">${U.onb.erro||''}</p></div>${btn(k==='fim'?'onbFim':'onbVai',k==='fim'?'Entrar no app':'Continuar','lg')}</div>`;U.onb.dir='';
}
const numBr=v=>Number(String(v).replace(',','.'));
function validaOnb(){const {i,d}=U.onb,k=PASSOS[i];
  if(k==='obj'&&!d.obj)return 'Escolha um objetivo.';if(k==='ativ'&&!d.ativ)return 'Escolha a opção mais parecida.';
  if(k==='voce'){if(!d.sexo)return 'Escolha uma opção para a fórmula.';const a=numBr(d.idade),h=numBr(d.altura),p=numBr(d.peso);if(!(a>=12&&a<=100))return 'Informe a idade, de 12 a 100 anos.';if(!(h>=120&&h<=230))return 'Informe a altura em centímetros, como 165.';if(!(p>=30&&p<=300))return 'Informe o peso em quilos, como 68,5.';Object.assign(d,{idade:a,altura:h,peso:p})}
  if(k==='comida'){const c=numBr(d.prato);if(!(c>=12&&c<=40))return 'O diâmetro do prato costuma ficar entre 12 e 40 cm.';d.prato=c}
  return ''}

/* exemplo */
function exemplo(){
  const h=diaDe(),M=[['cafe','Pão com ovo e banana',[[53,50],[490,60],[182,90],[471,150]]],['almoco','Arroz, feijão e frango',[[3,170],[561,130],[410,130],[78,40],[157,60],[260,8]]],['lanche','Iogurte com granola',[[448,170],[905,35],[239,80]]],['jantar','Omelete com salada',[[484,150],[157,80],[52,50]]],['almoco','Feijoada com couve',[[540,350],[3,150],[116,60],[208,120]]],['jantar','Macarrão à bolonhesa',[[542,380],[464,15]]],['cafe','Cuscuz com queijo',[[533,160],[461,50],[471,150]]],['almoco','Carne moída com batata',[[326,140],[91,200],[109,70],[3,100]]],['jantar','Peixe com legumes',[[317,140],[100,100],[88,180]]],['lanche','Pastel e caldo de cana',[[56,130],[473,300]]]];
  const D=[[6,1,2,3],[0,7,2,8],[0,1,3],[6,4,9,5],[0,1,2,8],[],[0,7,2,5],[0]],k=meta().kcal/1900;
  D.forEach((l,i)=>{const data=maisDias(h,i-7);l.forEach((x,j)=>{const [ref,nome,it]=M[x],itens=it.map(([id,g])=>({n:nomeCurto(id),id,m:null,gr:Math.round(g*(g>40?k:1)/5)*5,conf:'media'})),t=totalItens(itens.map(y=>[y.id,y.gr])),d=dataDe(data);d.setHours(REFS[ordemRef(ref)][3],15+j);
    Dados.por(`ref_ex${i}${j}`,{data,hora:i===7?Math.min(d.getTime(),Date.now()):d.getTime(),ref,nome,itens,inv:{},...t,lo:t.kcal*.82,hi:t.kcal*1.2,gr:itens.reduce((s,y)=>s+y.gr,0),foto:null,demo:true})})});
  if(!Object.values(semana()).some(l=>l.length))Dados.por('semana',{dias:ROTINAS[0].dias,demo:true});
  for(const i of [1,3,6]){const d='dia_'+maisDias(h,-i);if(!Dados.docs[d])Dados.por(d,{f:['agachamento','flexao-joelhos','ponte'],ok:true,demo:true})}
  const p=perfil().peso;[[42,1.4],[35,1.1],[28,.9],[21,.9],[14,.4],[7,.2]].forEach(([d,x])=>{const dt=maisDias(h,-d);if(!Dados.docs['peso_'+dt])Dados.por('peso_'+dt,{data:dt,kg:Math.round((p+x)*10)/10,demo:true})});
  if(!estoque().length)[[4,2,'kg','','arm'],[562,1,'kg','','arm'],[489,12,'un',maisDias(h,9),'gel'],[409,800,'g',maisDias(h,2),'gel'],[182,6,'un',maisDias(h,3),'gel'],[157,5,'un',maisDias(h,5),'gel'],[7,400,'g','','arm']].forEach(([id,q,un,val,loc],i)=>Dados.por('est_ex'+i,{id,q,un,val,loc,demo:true}));
}

/* ---------- AÇÕES ---------- */
const mexeG=(k,d)=>{A.nome=$('#nomeRef')?.value??A.nome;const i=A.itens[k];i.manual=lim(gramasDe(i,A.cm||A.cmEst)+d,1,3000);fResultado()};
const ACOES={
 tab(v){if(v===U.tab)return $('#vista').scrollTo({top:0,behavior:'smooth'});const d=ORD.indexOf(v)>ORD.indexOf(U.tab)?'vai':'vem';U.tab=v;pintar(d)},
 fechar(){A?.ctl?.abort();A=folhaAtual==='cap'||folhaAtual==='busca'?null:A;fechar()},desfazer(){$('#aviso').hidden=true;desfaz?.()},
 capturar(){A=novoA();let ja=!!NATIVO;try{ja=ja||!!localStorage.getItem('camera')}catch{}if(ja&&Camera.existe)abrirCamera('cima');else fCaptura()},ofensiva:fOfensiva,perfil:fPerfil,
 fixar(v){if(!NATIVO.fixar(v))aviso('Segure um espaço vazio da tela inicial, toque em Widgets e procure sAUAUdável.')},
 ref(v){A.nome=$('#nomeRef')?.value??A.nome;guardaTxt();A.ref=v;fCaptura()},cm(v){A.nome=$('#nomeRef')?.value??A.nome;guardaTxt();A.cm=v?Number(v):null;fCaptura()},
 tirar(v){if(Camera.recusada&&!NATIVO){alvoFoto=v;return $('#fotoCam').click()}abrirCamera(v)},galeria(v){alvoFoto=v;$('#fotoGal').click()},pratoEx(){pratoExemplo()},analisar,pararIA(){A.ctl?.abort();A.et='escolha';fCaptura()},
 voltarCap(){Object.assign(A,{et:'escolha',itens:[],inv:{},invs:[],ex:false,comFoto:false});fCaptura()},voltarRes(){A.et=A.itens.length||A.et==='resultado'?'resultado':'escolha';fCaptura()},
 manual(){guardaTxt();A.nome=$('#nomeRef')?.value??A.nome;fBusca('ref')},
 escolheAl(v){const id=Number(v);if(U.dest==='est')return fEst(null,id);A.itens.push({n:nomeCurto(id),id,forma:'unidade',g:100,manual:gUn(id),conf:'alta',ve:''});A.et='resultado';fCaptura()},
 gMenos(v){mexeG(+v,-10)},gMais(v){mexeG(+v,10)},tirarItem(v){A.nome=$('#nomeRef')?.value??A.nome;A.itens.splice(+v,1);fResultado()},
 inv(v){const [k,o]=v.split('|');A.nome=$('#nomeRef')?.value??A.nome;A.inv[k]=o;fResultado()},addInv(k){A.nome=$('#nomeRef')?.value??A.nome;A.inv[k]='ns';fResultado()},salvarRef,
 verRef:fRef,apagarRef(id){const v=Dados.tirar(id);fechar();pintar();aviso('Refeição apagada.','Desfazer',()=>{Dados.por(id,v);pintar()})},
 editarRef(id){const r=Dados.docs[id];A={...novoA(),et:'resultado',edita:id,data:r.data,ref:r.ref,nome:r.nome,inv:{...r.inv},itens:r.itens.map(i=>({...i,forma:'unidade',g:i.gr,manual:i.conf==='manual'?i.gr:null,ve:''})),mini:r.foto,cm:26,lateral:true};fCaptura()},
 repetir(id){const r=Dados.docs[id],n=novoId('ref_');Dados.por(n,{...r,data:diaDe(),hora:Date.now(),plano:null,demo:false});fechar();pintar();aviso('Refeição repetida hoje.','Desfazer',()=>{Dados.tirar(n);pintar()})},
 verDia(v){U.dia=v;pintar()},moveDia(v){U.dia=maisDias(U.dia,+v);pintar()},
 pesar(){folha(`${cabFolha('Registrar peso')}<label class="c">Peso de hoje, em kg<input id="kg" inputmode="decimal" placeholder="${n1(perfil().peso)}"></label><p class="erro" id="kerr" role="alert"></p><p class="peq">O peso novo também atualiza sua meta diária.</p>${btn('salvarPeso','Salvar','lg')}`,false,'peso');$('#kg').focus()},
 salvarPeso(){const k=numBr($('#kg').value);if(!(k>=30&&k<=300)){$('#kerr').textContent='Informe um peso entre 30 e 300 kg.';return}const h=diaDe();Dados.por('peso_'+h,{data:h,kg:k});Dados.por('perfil',{...perfil(),peso:k});fechar();pintar();aviso('Peso salvo.')},
 planoAba(v){U.planoAba=v;pintar()},planoDia(v){U.planoDia=+v;pintar()},gerar(v){gerar(+v)},semIA(){U.ctl?.abort();U.semIA()},
 trocar(v){const [i,j]=v.split('|').map(Number),p=structuredClone(Dados.docs.plano),ant=Dados.docs.plano,ok=new Set(permitidos(perfil()).map(a=>a.id)),velha=p.dias[i][j],alvo=totalItens(velha.itens).kcal;let nova;for(let t=0;t<6;t++){nova=refeicaoBase(velha.r,ok,estoque(),Math.random);if(nova.nome!==velha.nome)break}ajustarDia([nova],alvo);p.dias[i][j]=nova;Dados.por('plano',p);pintar();aviso('Refeição trocada.','Desfazer',()=>{Dados.por('plano',ant);pintar()})},
 comi(v){const [data,k]=v.split('|'),p=Dados.docs.plano,r=p.dias[Math.round((dataDe(data)-dataDe(p.inicio))/864e5)].find(x=>x.r===k),t=totalItens(r.itens),d=dataDe(data);data===diaDe()?d.setTime(Date.now()):d.setHours(REFS[ordemRef(k)][3]);Dados.por(novoId('ref_'),{data,hora:d.getTime(),ref:k,nome:r.nome,itens:r.itens.map(([id,g])=>({n:nomeCurto(id),id,m:null,gr:g,conf:'media'})),inv:{},...t,lo:t.kcal*.88,hi:t.kcal*1.15,gr:r.itens.reduce((s,x)=>s+x[1],0),foto:null,plano:v});pintar();if(!baixa(r))aviso('Registrada no diário.')},
 darBaixa(){for(const {e,g} of U.baixa){const {_id,...x}=e,q=x.q-deGramas(g,x);q<=.01?Dados.tirar(_id):Dados.por(_id,{...x,q:Math.round(q*100)/100})}fechar();pintar();aviso('Despensa atualizada.')},
 addEst(){fBusca('est')},edEst(v){fEst(v)},rapEst(v){const [id,q,un]=v.split('|');Dados.por(novoId('est_'),{id:+id,q:+q,un,val:'',loc:[1,2,4,5,6,8].includes(AL[id].cat)?'gel':'arm'});pintar()},
 eloc(v){U.est.loc=v;document.querySelectorAll('#eloc .chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v))},
 salvarEst(){const q=numBr($('#eq').value);if(!(q>0&&q<100000)){$('#eerr').textContent='Informe a quantidade.';return}Dados.por(U.est.id||novoId('est_'),{id:U.est.al,q,un:$('#eun').value,val:$('#eval').value,loc:U.est.loc});fechar();pintar()},
 tirarEst(id){const v=Dados.tirar(id);fechar();pintar();aviso('Item removido.','Desfazer',()=>{Dados.por(id,v);pintar()})},
 comprar(k){const p=structuredClone(Dados.docs.plano);p.comprado??={};p.comprado[k]?delete p.comprado[k]:p.comprado[k]=1;Dados.por('plano',p);pintar()},
 guardarCompra(){const p=structuredClone(Dados.docs.plano);for(const x of listaCompras())if(p.comprado?.[x.k]){delete p.comprado[x.k];const cru=lista.find(a=>chave(a.id)===x.k&&!cozido(a))?.id||x.id,f=cru===x.id&&cozido(AL[x.id])?1/fatorCru(x.id):1;Dados.por(novoId('est_'),{id:cru,q:Math.ceil(x.g*f/10)*10,un:'g',val:'',loc:[1,2,4,5,6,8].includes(AL[cru].cat)?'gel':'arm'})}Dados.por('plano',p);pintar();aviso('Compras guardadas na despensa.')},
 treinoAba(v){U.treinoAba=v;U.filtro='todos';pintar()},diaSem(v){U.diaSem=+v;pintar()},filtro(v){U.filtro=v;pintar()},filtroE(v){U.filtro=v;fEscolher()},verEx:fEx,escolherEx(){U.filtro='todos';fEscolher()},
 porEx(v){const s=structuredClone(semana()),l=s[U.diaSem]||[];s[U.diaSem]=l.includes(v)?l.filter(x=>x!==v):[...l,v];porSemana(s);fEscolher();pintar()},
 tirarEx(v){const s=structuredClone(semana());s[U.diaSem]=s[U.diaSem].filter(x=>x!==v);porSemana(s);pintar()},subir(v){const s=structuredClone(semana()),l=s[U.diaSem];[l[v-1],l[v]]=[l[v],l[v-1]];porSemana(s);pintar()},
 rotina(v){const ant=semana();porSemana(ROTINAS[v].dias);pintar();aviso(`Rotina “${ROTINAS[v].nome}” na sua semana.`,'Desfazer',()=>{porSemana(ant);pintar()})},
 marcar(v){const fim=marcar(v);pintar();if(fim)aviso('Treino do dia concluído!')},iniciar(){const h=diaDe(),f=feitoDe(h).f;iniciar(planejado(h).filter(x=>!f.includes(x)))},iniciarUm(v){iniciar([v])},rapido(){iniciar(['gato-vaca','posterior','crianca'])},
 pausar(){if(P.pausa)P.ini=performance.now()-(P.dur-P.resta)*1000;P.pausa=!P.pausa;pPintar();const b=$('#pBar');if(b)b.style.width=(1-P.resta/P.dur)*100+'%'},pular(){P.pausa=false;if(P.fase==='trab'){P.s=EXM[P.l[P.i]].series+1;if(P.i===P.l.length-1){P=null;$('#cheia').hidden=true;return pintar()}P.i++;P.s=1;return fase('prep',5)}avanca()},
 menosP(){P.pausa=false;if(P.i&&P.s===1)P.i--;P.s=1;fase('prep',5)},sairPlayer(){P=null;$('#cheia').hidden=true;$('#cheia').innerHTML='';pintar()},
 modo(v){try{localStorage.setItem('modo',v)}catch{}usaModo(v);fPerfil()},
 exemplo(){exemplo();fechar();U.tab='inicio';pintar('vai');aviso('Exemplo carregado. Remova quando quiser no perfil.')},
 tirarExemplo(){for(const d of Dados.tipo(''))if(d.demo)Dados.tirar(d._id);fechar();pintar();aviso('Dados de exemplo removidos.')},
 editarPerfil(){U.onb={i:1,ed:true,d:structuredClone({...perfil(),evita:perfil().evita||''})};fechar();cadastro()},
 onbVai(){const e=validaOnb();U.onb.erro=e;if(!e){U.onb.i++;U.onb.dir='vai'}cadastro();if(e)$('#cheia .erro').classList.add('treme');else $('#cheia').scrollTop=0},onbVolta(){U.onb.erro='';if(U.onb.ed&&U.onb.i===1)return ACOES.onbSai();U.onb.i--;U.onb.dir='vem';cadastro()},onbSai(){U.onb=null;$('#cheia').hidden=true;pintar()},
 onbOp(v){const [k,x]=v.split('|');U.onb.d[k]=x;U.onb.erro='';cadastro()},onbMul(v){const [k,x]=v.split('|'),l=U.onb.d[k];U.onb.d[k]=l.includes(x)?l.filter(y=>y!==x):[...l,x];cadastro()},
 onbFim(){const d=U.onb.d,h=diaDe(),novo=!perfil();Dados.por('perfil',d);if(novo||pesos().at(-1)?.kg!==d.peso)Dados.por('peso_'+h,{data:h,kg:d.peso});U.onb=null;$('#cheia').hidden=true;U.kcalAntes=null;pintar('vai')},
 soAqui(){if(!Dados.modo){Dados.local();pintar()}},recarregar(){abrir()}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)ACOES[b.dataset.a]?.(b.dataset.v)});
$('#fundo').onclick=()=>ACOES.fechar();
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(Camera.aberta)return Camera.fechar();if(folhaAtual)ACOES.fechar()}if(e.key==='Tab'&&folhaAtual&&!Camera.aberta){const f=[...$('#folha').querySelectorAll('button:not(:disabled),input,select,textarea')];if(!f.length)return;if(e.shiftKey&&(document.activeElement===f[0]||document.activeElement===$('#folha'))){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===f.at(-1)){e.preventDefault();f[0].focus()}}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='busca')resBusca();if(t.dataset.o)U.onb.d[t.dataset.o]=t.value;if(t.id==='obsTxt'&&A)A.texto=t.value;if(t.id==='nomeRef'&&A)A.nome=t.value});
document.addEventListener('change',e=>{const k=e.target.dataset.g;if(k!=null&&A){const v=numBr(e.target.value);if(v>0)A.itens[k].manual=lim(Math.round(v),1,3000);fResultado()}});
let saiu=0;document.addEventListener('visibilitychange',async()=>{if(document.hidden){saiu=Date.now();return}if(Date.now()-saiu>60000&&!folhaAtual&&!P&&!U.onb){try{await Dados.recarregar()}catch{}if(!folhaAtual&&!P&&!U.onb&&Dados.modo)pintar()}});

/* ---------- partida ---------- */
async function abrir(){
  $('#vista').innerHTML=`<div class="carrega"><div class="farejando">${cao('feliz')}</div><p class="marca">sAUAUdável</p><p id="carregaTxt">Abrindo o seu diário…</p></div>`;
  const t=setTimeout(()=>{const x=$('#carregaTxt');if(x&&!Dados.modo)x.innerHTML=`Está demorando mais que o normal.<br>${btn('soAqui','Usar só neste aparelho','br')}`},10000);
  try{await Dados.iniciar();if(!$('#vista .carrega')&&!U.onb)return;pintar()}
  catch(e){console.warn(e);if(!Dados.modo)$('#vista').innerHTML=`<div class="carrega">${cao('preocupado')}<p>Não consegui abrir o seu diário. Nada foi perdido.</p>${btn('recarregar','Tentar de novo','br')}</div>`}
  finally{clearTimeout(t)}
}
// botão voltar do Android: devolve false quando já está na tela inicial (aí o app fecha)
window.voltarApp=()=>{
  if(Camera.aberta){Camera.fechar();return true}
  if(folhaAtual){ACOES.fechar();return true}
  if(P){ACOES.sairPlayer();return true}
  if(U.onb){if(U.onb.i>0){ACOES.onbVolta();return true}return false}
  if(U.tab!=='inicio'){ACOES.tab('inicio');return true}
  return false};
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({tab:U.tab,onb:U.onb}));
const partir=d=>{if(d?.tab&&ORD.includes(d.tab))U.tab=d.tab;if(d?.onb)U.onb=d.onb;requestAnimationFrame(quadro);IA.iniciar().then(()=>{if(folhaAtual==='cap'&&A?.et==='escolha'){guardaTxt();fCaptura()}});abrir().then(()=>{if(U.onb&&perfil())cadastro()})};
hot?.ready?hot.ready(partir):partir(hot?.data);
}
