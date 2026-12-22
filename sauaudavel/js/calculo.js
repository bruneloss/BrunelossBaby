// Contas do sAUAUdável. Nada aqui depende da tela.
const AL=Object.fromEntries([...TACO,...EXTRA].map(a=>[a[0],{id:a[0],nome:a[1],cat:a[2],kcal:a[3],p:a[4],c:a[5],gor:a[6],fib:a[7],est:a[0]>900}]));
const lista=Object.values(AL);
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const diaDe=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dataDe=s=>{const [a,m,d]=s.split('-').map(Number);return new Date(a,m-1,d)};
const maisDias=(s,n)=>{const d=dataDe(s);d.setDate(d.getDate()+n);return diaDe(d)};
const semanaDe=s=>maisDias(s,-((dataDe(s).getDay()+6)%7)); // segunda-feira
const lim=(v,a,b)=>Math.min(b,Math.max(a,v));
const nut=(a,g)=>({kcal:a.kcal*g/100,p:a.p*g/100,c:a.c*g/100,gor:a.gor*g/100});

function buscar(q,n=30){
  const t=norm(q).split(/[^a-z0-9]+/).filter(Boolean);if(!t.length)return [];
  return lista.map(a=>{const k=norm(a.nome);if(!t.every(x=>k.includes(x)))return null;
    return [a,(k.startsWith(t[0])?0:4)+(/ cru|, crua/.test(k)?2:0)+k.length/60]}).filter(Boolean).sort((a,b)=>a[1]-b[1]).slice(0,n).map(x=>x[0]);
}

const OBJ={emagrecer:'Emagrecer',manter:'Manter o peso',massa:'Ganhar massa muscular',engordar:'Ganhar peso'};
const ATIV=[['1','Quase parado','Trabalho sentado, sem exercício',1.2],['2','Pouco ativo','Exercício leve 1 a 3 dias por semana',1.375],['3','Ativo','Exercício 3 a 5 dias por semana',1.55],['4','Muito ativo','Exercício intenso 6 a 7 dias por semana',1.725]];
const COND={gestante:'Gestante ou amamentando',diabetes:'Diabetes',renal:'Doença renal',alimentar:'Histórico de transtorno alimentar'};
const RESTR={leite:'Leite e lactose',gluten:'Glúten',ovo:'Ovo',amendoim:'Amendoim',castanhas:'Castanhas e nozes',peixe:'Peixe',camarao:'Frutos do mar',soja:'Soja',vegetariano:'Vegetariano',vegano:'Vegano'};

function metas(p){
  const imc=p.peso/((p.altura/100)**2),s=p.sexo==='m'?5:p.sexo==='f'?-161:-78;
  const tmb=10*p.peso+6.25*p.altura-5*p.idade+s,gasto=tmb*ATIV.find(a=>a[0]===p.ativ)[3];
  const avisos=[];let obj=p.obj;
  const cuidado=p.idade<18||(p.cond||[]).length>0;
  if(cuidado){avisos.push('Pelo que você contou, a meta precisa ser definida com médico ou nutricionista. Até lá, o app mostra só a estimativa de manutenção, sem corte de calorias.');obj='manter'}
  else if(obj==='emagrecer'&&imc<18.5){avisos.push('Seu peso já está abaixo da faixa de referência para a sua altura. Emagrecer não é indicado: a meta ficou em manutenção. Vale conversar com um profissional.');obj='manter'}
  const mod=p.ritmo==='moderado',f={emagrecer:mod?.8:.9,manter:1,massa:mod?1.1:1.05,engordar:mod?1.18:1.1}[obj];
  let kcal=gasto*f;
  const piso=Math.max(p.sexo==='m'?1500:p.sexo==='f'?1200:1350,tmb);
  if(kcal<piso){if(obj==='emagrecer')avisos.push('O corte foi reduzido para a meta não ficar abaixo do que o seu corpo gasta em repouso.');kcal=piso}
  kcal=Math.round(kcal/10)*10;
  const pesoRef=imc>30?25*(p.altura/100)**2+.25*(p.peso-25*(p.altura/100)**2):p.peso;
  const gkg=(p.cond||[]).includes('renal')?.8:{emagrecer:1.6,manter:1.2,massa:1.8,engordar:1.4}[obj];
  const prot=Math.round(Math.min(pesoRef*gkg,kcal*.35/4)),gor=Math.round(kcal*.28/9),carb=Math.round((kcal-prot*4-gor*9)/4);
  return {kcal,p:prot,c:carb,gor,tmb:Math.round(tmb),gasto:Math.round(gasto),imc,obj,avisos,cuidado,gkg};
}

/* ---- Prato: geometria → gramas → faixa ---- */
const OLEO=[['nada','Quase nada',0,0,3],['fio','Um fio',5,3,8],['normal','Normal',10,7,15],['muito','Bastante',20,14,28],['ns','Não sei',6,0,15]];
const MOLHO=[['nada','Sem molho',0,0,0,161],['leve','Leve, tipo tomate',40,25,60,159],['crem','Cremoso, 1 colher',15,10,22,524],['crem2','Cremoso, 2 colheres',30,22,42,524],['ns','Não sei',7,0,20,524]];
const ACUCAR=[['nada','Sem açúcar',0,0,0],['um','1 colher de chá',5,3,7],['dois','2 colheres',10,7,13],['tres','3 ou mais',17,13,25],['ns','Não sei',5,0,12]];
const INV={oleo:{t:'Óleo no preparo',op:OLEO,id:272},molho:{t:'Molho',op:MOLHO,id:524},acucar:{t:'Açúcar na bebida',op:ACUCAR,id:494}};
function gramasDe(i,cm){
  if(i.manual!=null)return i.manual;
  if(i.forma!=='camada')return Math.round(i.g);
  return Math.max(1,Math.round(gramasReais(i,cm)));
}
function gramasReais(i,cm){const r=(cm||25)/2;return Math.PI*r*r*(i.pct/100)*i.alt*i.dens}
function margemDe(i,a){
  if(i.manual!=null)return .06;
  let m={alta:.15,media:.25,baixa:.4}[i.conf]??.3;
  if(i.forma==='camada'){if(!a.cm)m+=.1;if(!a.lateral)m+=.05}
  if(a.comFoto)m+=.2; // medido em pratos de balança: sem isso a faixa prometia mais do que a foto entrega
  if(!i.id)m+=.05;
  return m;
}
const por100=i=>i.id&&AL[i.id]?AL[i.id]:i.m;
function somaPrato(a){
  const t={kcal:0,p:0,c:0,gor:0,lo:0,hi:0,gr:0};
  for(const i of a.itens){const g=gramasDe(i,a.cm),n=nut(por100(i),g),m=margemDe(i,a);t.kcal+=n.kcal;t.p+=n.p;t.c+=n.c;t.gor+=n.gor;t.gr+=g;t.lo+=n.kcal*(1-m);t.hi+=n.kcal*(1+m)}
  for(const k in a.inv||{}){const o=INV[k].op.find(x=>x[0]===a.inv[k]);if(!o)continue;const f=AL[o[5]||INV[k].id],n=nut(f,o[2]);t.kcal+=n.kcal;t.p+=n.p;t.c+=n.c;t.gor+=n.gor;t.gr+=o[2];t.lo+=nut(f,o[3]).kcal;t.hi+=nut(f,o[4]).kcal}
  return t;
}

/* ---- Dia, situação e ofensiva ---- */
const somaRef=rs=>rs.reduce((t,r)=>{for(const k of ['kcal','lo','hi','p','c','gor'])t[k]+=r[k]||0;return t},{kcal:0,lo:0,hi:0,p:0,c:0,gor:0});
function situacao(t,m,hora,n){
  const r=t.kcal/m.kcal,dif=Math.round(m.kcal-t.kcal),falta=Math.abs(dif).toLocaleString('pt-BR');
  if(!n)return {id:'branco',humor:hora<11?'dormindo':'fome',titulo:hora<11?'Bom dia! Vamos começar?':'Seu dia ainda está em branco',texto:'Registre a primeira refeição para o medidor andar.'};
  if(r>1.1)return {id:'passou',humor:'preocupado',icone:'alerta',titulo:`Passou ${falta} kcal da meta`,texto:'Acontece, um dia não define nada. Siga com as refeições normais amanhã, sem pular nem compensar.'};
  if(r>1)return {id:'dentro',humor:'feliz',icone:'ok',titulo:'Meta do dia alcançada',texto:`Você está ${falta} kcal acima, dentro da margem de erro da estimativa.`};
  if(r>=.9)return {id:'quase',humor:'atento',icone:'atencao',titulo:'Chegando na meta',texto:`Faltam cerca de ${falta} kcal. Se a fome vier, prefira algo leve.`};
  if(hora>=20&&r<.6)return {id:'pouco',humor:'fome',icone:'atencao',titulo:'Você comeu pouco hoje',texto:`Ainda faltam ${falta} kcal. Faça uma refeição completa: comer pouco demais também atrapalha.`};
  if(r>(hora-5)/16+.25)return {id:'ritmo',humor:'atento',titulo:'Um pouco adiantado para o horário',texto:`Restam ${falta} kcal para o resto do dia. Dá para equilibrar no próximo prato.`};
  return {id:'ok',humor:'feliz',titulo:'No caminho certo',texto:`Restam ${falta} kcal para hoje.`};
}
function ofensiva(valido,hoje,primeiro){
  let n=valido(hoje)?1:0,d=hoje;const folga={};
  while(primeiro&&d>primeiro){d=maisDias(d,-1);if(valido(d))n++;else{const s=semanaDe(d);if(folga[s])break;folga[s]=d}}
  const s=semanaDe(hoje);
  return {n,hojeOk:valido(hoje),folgaUsada:n>0&&!!folga[s],folga:n>0?folga[s]:null};
}

/* ---- Restrições ---- */
const RX={leite:/leite|queijo|iogurte|requeij|manteiga|creme de leite|lactea|mucarela|mussarela|mozarela|parmes|ricota|whey|capuccino|chantilly|bolo|chocolate|biscoito, doce|petit|quindim|cocada|margarina|achocolatado|curau|pure|pudim/,
 gluten:/trigo|cereal matinal|mingau|pao|macarrao|biscoito|bolo|torrada|centeio|cevada|aveia|pastel|lasanha|empada|coxinha|croquete|quibe|milanesa|farinha, lactea|farinha, de rosca|cerveja|nhoque|cereais, mistura|tabule|shoyu|granola|pizza|hamburguer/,
 ovo:/ovo|omelete|maionese|bolo|quindim|macarrao, trigo, cru, com ovos|milanesa|empada|nhoque|pastel|salpicao|biscoito, doce|croquete|pao, de queijo/,
 amendoim:/amendoim|pacoca|pe-de-moleque|granola/,castanhas:/castanha|amendoa|noz|granola|macadamia|chocolate/,soja:/soja|tofu|shoyu|margarina|yakisoba|hamburguer|lingui|mortadela|salame|apresuntado|whey|cereais, mistura|pastel|pipoca|biscoito|bolo|chocolate/,camarao:/camarao|caranguejo|tacaca|vatapa|acaraje|cuxa/};
function permitidos(p){
  const r=p?.restr||[],nao=norm(p?.evita||'').split(/[,;\n]| e /).map(s=>s.trim()).filter(s=>s.length>2);
  const semLeite=new Set([523,582,583,584]);
  return lista.filter(a=>{
    const n=norm(a.nome);
    if(nao.some(x=>n.includes(x)||(x.endsWith('s')&&n.includes(x.slice(0,-1)))))return false;
    if(r.length&&a.cat===12)return false; // pratos prontos podem esconder ingredientes
    for(const k of r){
      if(RX[k]&&RX[k].test(n)&&!(k==='leite'&&semLeite.has(a.id)))return false;
      if(k==='leite'&&a.cat===6)return false;
      if(k==='ovo'&&a.cat===8)return false;
      if(k==='peixe'&&a.cat===4&&!RX.camarao.test(n))return false;
      if((k==='vegetariano'||k==='vegano')&&(a.cat===4||a.cat===5||/carne|frango|galinha|bacon|atum|mocoto|gelatina|maria mole|coxinha|empada/.test(n)&&!/ovo/.test(n)))return false;
      if(k==='vegano'&&(a.cat===6||a.cat===8||/mel, de abelha|gelatina/.test(n)||((RX.leite.test(n)||RX.ovo.test(n))&&!semLeite.has(a.id))))return false;
    }
    return true;
  });
}

/* ---- Estoque ---- */
const SEGS=a=>a.cat===5?3:2;
const chave=id=>{const a=AL[id];return norm(a.nome).split(',').map(s=>s.trim().replace(/\s*\/.*$/,'')).filter(s=>!/^(cru|crua|cozid|grelhad|assad|frit|refogad|saute|drenad|liquid)/.test(s)).slice(0,SEGS(a)).join('|')};
const cozido=a=>/cozid|grelhad|assad|refogad|, frit/.test(norm(a.nome));
const fatorCru=id=>{const a=AL[id],n=norm(a.nome);if(!cozido(a))return 1;if(/^arroz/.test(n))return .4;if(/^macarrao/.test(n))return .45;if(/^(feijao|lentilha|grao)/.test(n))return .43;if(a.cat===4||a.cat===5)return 1.3;return 1};
const UNG=[[/^ovo, de codorna/,10],[/^ovo/,50],[/^pao, trigo, frances/,50],[/^pao/,25],[/^banana/,90],[/^maca/,130],[/^laranja/,180],[/^tomate/,100],[/^batata/,150],[/^cenoura/,100],[/^cebola/,100],[/^iogurte/,170],[/^mamao, papaia/,300],[/^abacate/,400]];
const gUn=id=>(UNG.find(u=>u[0].test(norm(AL[id].nome)))||[0,100])[1];
const emGramas=i=>i.un==='un'?i.q*gUn(i.id):i.un==='kg'||i.un==='L'?i.q*1000:i.q;
const deGramas=(g,i)=>i.un==='un'?g/gUn(i.id):i.un==='kg'||i.un==='L'?g/1000:g;
function compras(refs,estoque){
  const nec={},tem={};
  for(const r of refs)for(const [id,g] of r.itens){const k=chave(id);(nec[k]??={id,g:0}).g+=g*fatorCru(id)}
  for(const e of estoque){const k=chave(e.id);tem[k]=(tem[k]||0)+emGramas(e)*(cozido(AL[e.id])?fatorCru(e.id):1)}
  return Object.entries(nec).map(([k,v])=>({k,id:v.id,g:v.g-(tem[k]||0)})).filter(x=>x.g>5).sort((a,b)=>AL[a.id].cat-AL[b.id].cat);
}
const nomeCurto=id=>{const a=AL[id];let s=a.nome.split(',').map(x=>x.trim()).filter(x=>!/^(tipo \d|cru|crua|inteiro|com casca|trigo|sem gordura)$/.test(x));if(s[0]==='Carne')s=['Carne',...s.slice(2)];return s.slice(0,3).join(' ').replace(/cozido\/\d+minutos/,'cozido').replace(/ , /g,', ')};
const nomeCompra=id=>{const p=chave(id).split('|');return AL[id].nome.split(',').map(s=>s.trim()).filter(s=>p.includes(norm(s).replace(/\s*\/.*$/,''))).join(', ')};

/* ---- Plano ---- */
const REFS=[['cafe','Café da manhã',.25,8],['almoco','Almoço',.35,12],['lanche','Lanche',.15,16],['jantar','Jantar',.25,20]];
const REFN=Object.fromEntries(REFS.map(r=>[r[0],r[1]]));
const totalItens=it=>it.reduce((t,[id,g])=>{const n=nut(AL[id],g);for(const k in n)t[k]+=n[k];return t},{kcal:0,p:0,c:0,gor:0});
function ajustarDia(refs,kcal){ // escala as porções para o dia fechar perto da meta
  for(let v=0;v<2;v++){const t=refs.reduce((s,r)=>s+totalItens(r.itens).kcal,0);if(!t)break;const f=lim(kcal/t,.6,1.7);
    for(const r of refs)r.itens=r.itens.map(([id,g])=>[id,Math.max(5,Math.round(g*(AL[id].cat===1||g<=15?1:f)/5)*5)])}
  return refs;
}
const BASE={
 pao:[[53,50],[52,50],[904,80],[533,130],[88,150],[7,40]],prot0:[[488,100],[461,40],[469,60],[901,200],[448,170],[584,80],[909,20]],
 fruta:[[182,90],[222,130],[226,170],[208,180],[164,150],[239,150],[229,140],[236,180]],
 carb:[[3,150],[1,150],[88,160],[129,120],[91,180],[903,150]],grao:[[561,120],[567,120],[577,120],[910,110]],
 prot:[[410,120],[377,110],[317,120],[432,110],[488,100],[584,160],[403,120],[318,110]],
 veg:[[100,80],[109,60],[157,90],[116,60],[64,100],[78,50],[112,90],[72,90],[97,70]],
 lanche:[[448,170],[588,25],[222,130],[182,90],[163,100],[239,150],[461,40],[586,80]]};
const MOLDE={cafe:['pao','prot0','fruta'],almoco:['carb','grao','prot','veg','veg'],lanche:['lanche','fruta'],jantar:['carb','prot','veg']};
function refeicaoBase(tipo,ok,estoque,sorte){
  const temK=new Map(estoque.map(e=>[chave(e.id),e.val||'9999'])),usados=new Set(),itens=[];
  for(const papel of MOLDE[tipo]){
    const op=BASE[papel].filter(x=>ok.has(x[0])&&!usados.has(x[0]));if(!op.length)continue;
    const no=op.filter(x=>temK.has(chave(x[0]))).sort((a,b)=>temK.get(chave(a[0]))<temK.get(chave(b[0]))?-1:1);
    const esc=no.length&&sorte()<.75?no[Math.floor(sorte()*Math.min(2,no.length))]:op[Math.floor(sorte()*op.length)];
    usados.add(esc[0]);itens.push([...esc]);
  }
  if(tipo==='almoco'&&ok.has(260))itens.push([260,5]);
  return {r:tipo,nome:itens.slice(0,3).map(i=>nomeCurto(i[0]).split(' ').slice(0,2).join(' ')).join(', '),itens,preparo:''};
}
function planoBase(dias,ok,estoque,kcal,sorte=Math.random){return Array.from({length:dias},()=>ajustarDia(REFS.map(r=>refeicaoBase(r[0],ok,estoque,sorte)),kcal))}
