// Prova real do servidor: recusa quem não tem a chave e analisa fotos de comida de verdade (Wikimedia Commons).
import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';
const raiz=path.resolve(import.meta.dirname,'../..'),{URL_SERVIDOR:api,CHAVE_APP:chave,SAIDA='.'}=process.env;
const ctx={window:{},navigator:{},document:{},console,setTimeout,clearTimeout,AbortController,fetch,FileReader:class{readAsDataURL(b){this.result=b;queueMicrotask(()=>this.onload())}}};
vm.createContext(ctx);
vm.runInContext(['taco','calculo','ia'].map(f=>fs.readFileSync(`${raiz}/js/${f}.js`,'utf8')).join('\n')+'\nglobalThis.X={IA,lerJSON,gramasDe,somaPrato,AL,metas,permitidos}',ctx);
const {IA,lerJSON,gramasDe,AL}=ctx.X;let falhas=0;const ok=(c,t)=>{console.log(c?'✔':'✘',t);if(!c)falhas++};
const espera=ms=>new Promise(r=>setTimeout(r,ms));
for(let i=0;i<10;i++){const r=await fetch(api+'/versao',{headers:{'x-chave':chave}}).catch(()=>0);if(r.status===200)break;await espera(4000)}
ok((await fetch(api+'/ia',{method:'POST',headers:{'x-chave':'errada','x-aparelho':'ci'},body:'{}'})).status===401,'recusa chave errada');
ok((await fetch(api+'/baixar/errada/sauaudavel.apk')).status===404,'não entrega o APK sem a chave');
const UA={'user-agent':'app-teste/1.0'};
const busca=async s=>{const q=await (await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=6&gsrsearch='+encodeURIComponent(s+' filetype:bitmap')+'&prop=imageinfo&iiprop=url|mime&iiurlwidth=960',{headers:UA})).json();return Object.values(q.query?.pages||{}).filter(p=>p.imageinfo[0].mime==='image/jpeg').sort((a,b)=>a.index-b.index)};
const fotos=[];for(const s of ['intitle:"prato feito"','almoço arroz feijão bife salada prato','rice beans chicken plate lunch']){const f=(await busca(s)).find(f=>!fotos.some(x=>x.title===f.title));if(f)fotos.push(f)}
ok(fotos.length>0,'achei fotos de teste: '+fotos.map(f=>f.title).join(' | '));
let ultimo=[];const roda=async(modelo,nome,args)=>{
  let meta;const t0=Date.now();
  IA.fn={json:async(pedido,{images=[]}={})=>{const r=await fetch(api+'/ia',{method:'POST',headers:{'content-type':'application/json','x-chave':chave,'x-aparelho':'ci-'+'teste'},body:JSON.stringify({pedido,imagens:images})});const d=await r.json();meta=d;if(!r.ok)throw Error(JSON.stringify(d));return lerJSON(d.texto)}};
  try{const r=await IA.prato(args);console.log(`\n== ${nome} [${meta?.modelo}] ${((Date.now()-t0)/1000).toFixed(1)}s tokens ${meta.uso?.prompt_tokens}/${meta.uso?.completion_tokens}\n${r.nome}`);
    for(const i of r.itens)console.log(`  ${i.n} → ${i.id?AL[i.id].nome:'sem par na tabela'} | ${gramasDe(i,args.cm)} g | ${i.conf} | ${i.ve}`);ultimo=r.itens.map(i=>gramasDe(i,args.cm));console.log('  escondido:',r.invs.map(x=>x.t+': '+x.por).join('; ')||'nada','| obs:',r.obs);return r.itens.length}
  catch(e){console.log(`\n== ${nome} [${meta?.modelo}] ERRO`,String(e.message||e.code||e).slice(0,300),e.code==='invalid_json'?'BRUTO: '+String(meta?.texto).slice(0,500):'');return 0}};
const G='padrão do servidor';
const dados=await Promise.all(fotos.map(async(f,i)=>{const b=Buffer.from(await (await fetch(f.imageinfo[0].thumburl,{headers:UA})).arrayBuffer());fs.writeFileSync(`${SAIDA}/prato${i}.jpg`,b);return 'data:image/jpeg;base64,'+b.toString('base64')}));
const n=await Promise.all(dados.map((d,i)=>roda(G,fotos[i].title,{fotos:[d],texto:'',cm:26})));
n.push(await roda(G,'só texto',{fotos:[],texto:'2 ovos mexidos na manteiga, 1 pão francês e café com açúcar'}));
ok(n.some(x=>x>1),'pelo menos um modelo separou os alimentos da foto');ok(ultimo[0]>=80&&ultimo[0]<=140,'2 ovos com peso plausível: '+ultimo[0]+' g');ok(n.at(-1)>=3,'leu a refeição descrita por texto');
const pf={obj:'manter',sexo:'f',idade:30,altura:165,peso:68,ativ:'2',restr:[]},t1=Date.now(),me=ctx.X.metas(pf);
try{const d=await IA.plano({dias:1,perfil:pf,meta:me,estoque:[{id:3,q:1,un:'kg'},{id:561,q:500,un:'g'}],ok:ctx.X.permitidos(pf)});console.log(`\n== cardápio de 1 dia ${((Date.now()-t1)/1000).toFixed(1)}s`);for(const r of d[0])console.log('  '+r.r,r.nome,'→',r.itens.map(([id,g])=>AL[id].nome+' '+g+' g').join(', '));ok(d[0].length===4,'montou 4 refeições')}catch(e){ok(false,'cardápio: '+(e.message||e.code))}
process.exit(falhas?1:0);
