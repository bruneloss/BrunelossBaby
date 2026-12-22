// Mede o erro da IA em pratos pesados em balança (Nutrition5k, Google, CC BY 4.0). Escreve as respostas no log; a análise é feita depois.
import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';
const raiz=path.resolve(import.meta.dirname,'../../..'),{URL_SERVIDOR:api,CHAVE_APP:chave}=process.env;
const ctx={window:{},navigator:{},document:{},console};vm.createContext(ctx);
vm.runInContext(['taco','calculo','ia'].map(f=>fs.readFileSync(`${raiz}/js/${f}.js`,'utf8')).join('\n')+'\nglobalThis.X={IA,lerJSON}',ctx);
const {IA,lerJSON}=ctx.X,P=JSON.parse(fs.readFileSync(import.meta.dirname+'/pratos.json')),espera=ms=>new Promise(r=>setTimeout(r,ms));
const pedido=async(fotos,cm,olho)=>{let p;IA.fn={json:async x=>{p=x;return {itens:[]}}};await IA.prato({fotos,texto:'',cm});
  return olho?p.replace('3. Para itens contáveis','   Preencha TAMBÉM g = quantos gramas você acha que há desse alimento, olhando a foto e comparando com porções comuns, sem usar a conta da área.\n3. Para itens contáveis'):p};
let fila=P.flatMap(d=>[0,1].map(olho=>({d,olho})));
await Promise.all([0,1,2,3,4,5].map(async n=>{for(let t;t=fila.shift();){
  const {d,olho}=t,jpg=fs.readFileSync(`fotos/${d.id}.jpg`);
  const r=await fetch(api+'/ia',{method:'POST',headers:{'content-type':'application/json','x-chave':chave,'x-aparelho':'medir'+n},body:JSON.stringify({pedido:await pedido([1],d.cm,olho),imagens:['data:image/jpeg;base64,'+jpg.toString('base64')]})}).then(r=>r.json()).catch(e=>({erro:String(e)}));
  let j=null;try{j=lerJSON(r.texto)}catch{}
  console.log('MED '+JSON.stringify({id:d.id,olho,r:j,erro:r.erro,modelo:r.modelo}));await espera(9000);
}}));
