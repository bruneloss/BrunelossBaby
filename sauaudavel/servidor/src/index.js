// Servidor do sAUAUdável. Nada do que passa por aqui é guardado: só a contagem de usos do dia.
const ORIGEM='https://appassets.androidplatform.net';
const CORS={'access-control-allow-origin':ORIGEM,'access-control-allow-headers':'content-type,x-chave,x-aparelho','access-control-allow-methods':'POST,GET','access-control-max-age':'86400'};
const resp=(d,status=200)=>new Response(JSON.stringify(d),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...CORS}});
async function igual(a,b){const h=async x=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x||'')));const [x,y]=await Promise.all([h(a),h(b)]);let d=0;for(let i=0;i<32;i++)d|=x[i]^y[i];return !!b&&d===0}

export default{
  async fetch(req,env){
    if(req.method==='OPTIONS')return new Response(null,{headers:CORS});
    const u=new URL(req.url);
    if(req.method==='GET'&&u.pathname==='/versao'){
      if(!await igual(req.headers.get('x-chave'),env.CHAVE_APP))return resp({erro:'app_antigo'},401);
      return resp({versao:Number(await env.KV.get('apk_versao'))||0});
    }
    const m=u.pathname.match(/^\/baixar\/([^/]+)\/sauaudavel\.apk$/);
    if(req.method==='GET'&&m){
      if(!await igual(m[1],env.CHAVE_APP))return resp({erro:'nao_encontrado'},404);
      const apk=await env.KV.get('apk','stream');
      return apk?new Response(apk,{headers:{'content-type':'application/vnd.android.package-archive','content-disposition':'attachment; filename="sauaudavel.apk"','x-robots-tag':'noindex'}}):resp({erro:'nao_encontrado'},404);
    }
    if(req.method==='POST'&&u.pathname==='/ia')return ia(req,env);
    return resp({erro:'nao_encontrado'},404);
  }
};

async function ia(req,env){
  if(!await igual(req.headers.get('x-chave'),env.CHAVE_APP))return resp({erro:'app_antigo'},401);
  const ap=(req.headers.get('x-aparelho')||'').replace(/[^\w-]/g,'').slice(0,40);
  if(!ap)return resp({erro:'pedido_invalido'},400);
  if(Number(req.headers.get('content-length'))>4e6)return resp({erro:'image_rejected'},413);
  if(!(await env.FREIO.limit({key:ap})).success)return resp({erro:'rate_limited'},429);
  let b;try{b=await req.json()}catch{return resp({erro:'pedido_invalido'},400)}
  const imgs=Array.isArray(b?.imagens)?b.imagens:[];
  if(typeof b?.pedido!=='string'||!b.pedido||b.pedido.length>60000||imgs.length>2)return resp({erro:'pedido_invalido'},400);
  if(imgs.some(i=>typeof i!=='string'||!i.startsWith('data:image/jpeg;base64,')))return resp({erro:'image_rejected'},400);
  // teto do dia: por aparelho e no total, para a cota gratuita não acabar por causa de um celular só
  const dia=new Date().toISOString().slice(0,10),kA=`uso_${dia}_${ap}`,kT=`uso_${dia}`;
  const [nA,nT]=(await Promise.all([env.KV.get(kA),env.KV.get(kT)])).map(Number);
  if(nA>=Number(env.LIMITE_APARELHO)||nT>=Number(env.LIMITE_TOTAL))return resp({erro:'limite_dia'},429);
  await Promise.all([env.KV.put(kA,String(nA+1),{expirationTtl:172800}),env.KV.put(kT,String(nT+1),{expirationTtl:172800})]);

  const modelos=(env.MODELOS+','+env.MODELOS_TESTE).split(',').includes(b.modelo)?[b.modelo]:env.MODELOS.split(',');
  const content=[...imgs.map(url=>({type:'image_url',image_url:{url}})),{type:'text',text:b.pedido}];
  let ultimo='';
  for(const modelo of modelos){
    try{
      const r=await env.AI.run(modelo,{messages:[{role:'user',content}],max_completion_tokens:9000,temperature:.2,
        ...(/gemma|qwen/.test(modelo)?{chat_template_kwargs:{enable_thinking:b.pensar===true}}:{})});
      const texto=r?.choices?.[0]?.message?.content??r?.response;
      if(texto)return resp({texto:typeof texto==='string'?texto:JSON.stringify(texto),modelo,uso:r.usage});
      ultimo='resposta vazia';
    }catch(e){ultimo=String(e?.message||e).slice(0,300);console.warn(modelo,ultimo);if(/4006|daily free allocation/i.test(ultimo))return resp({erro:'limite_dia'},429)}
  }
  console.error('ia',ultimo);
  return resp({erro:'falhou',detalhe:ultimo.slice(0,160)},502);
}
