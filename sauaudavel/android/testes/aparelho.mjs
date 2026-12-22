// Prova num Android de verdade (emulador do CI): abre o app, usa a câmera, volta e coloca o widget.
import {execFileSync as x} from 'node:child_process';import fs from 'node:fs';import {createRequire} from 'node:module';
const WebSocket=createRequire(import.meta.url)('ws');
const adb=(...a)=>x('adb',a,{encoding:'utf8',maxBuffer:5e7}),zz=ms=>new Promise(r=>setTimeout(r,ms)),PK='br.com.sauaudavel.app';
fs.mkdirSync('telas',{recursive:true});let falhas=0;const ok=(c,t)=>{console.log(c?'✔':'✘',t);if(!c)falhas++};
const foto=n=>fs.writeFileSync(`telas/${n}.png`,x('adb',['exec-out','screencap','-p'],{maxBuffer:5e7}));
const toca=t=>{adb('shell','uiautomator','dump','/sdcard/u.xml');const s=adb('shell','cat','/sdcard/u.xml');for(const n of s.match(/<node [^>]*>/g)||[]){if(t.test((n.match(/ text="([^"]*)"/)||[])[1]||'')){const [a,b,c,d]=n.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/).slice(1).map(Number);adb('shell','input','tap',String((a+c)/2|0),String((b+d)/2|0));return true}}return false};
let ws,id=0,porta=9221;const espera=new Map();
async function ligar(){
  let pid='';for(let i=0;i<30&&!pid;i++){try{pid=adb('shell','pidof',PK).trim()}catch{}await zz(1000)}
  porta++;adb('forward','tcp:'+porta,'localabstract:webview_devtools_remote_'+pid);let alvo;
  for(let i=0;i<40&&!alvo;i++){try{alvo=(await (await fetch('http://127.0.0.1:'+porta+'/json/list')).json()).find(p=>p.url.includes('/assets/index.html'))}catch{}await zz(1000)}
  if(!alvo){try{foto('erro');console.log('pid',pid,adb('shell','cat','/proc/net/unix').split('\n').filter(l=>/devtools/.test(l)).join('|'));console.log(await (await fetch('http://127.0.0.1:'+porta+'/json/list')).text())}catch(e){console.log(String(e.cause||e))}console.log(adb('logcat','-d','-t','400').split('\n').filter(l=>/AndroidRuntime|sauaudavel|chromium/i.test(l)).slice(-40).join('\n'));throw Error('a página do app não abriu')}
  ws=new WebSocket(alvo.webSocketDebuggerUrl,{perMessageDeflate:false});await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
  ws.onclose=e=>console.log('(depurador desligou)',e.code);
  ws.onmessage=m=>{const d=JSON.parse(m.data);espera.get(d.id)?.(d);if(d.method==='Runtime.exceptionThrown'){ok(false,'erro de JavaScript: '+JSON.stringify(d.params.exceptionDetails).slice(0,500))}};
  await cmd('Runtime.enable');
}
const cmd=(method,params={})=>new Promise((r,no)=>{const n=++id,t=setTimeout(()=>no(Error('sem resposta: '+method+' '+JSON.stringify(params).slice(0,120))),30000);espera.set(n,d=>{clearTimeout(t);espera.delete(n);r(d)});ws.send(JSON.stringify({id:n,method,params}))});
const js=async e=>{const r=await cmd('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,userGesture:true});if(r.result.exceptionDetails)throw Error(e+' → '+JSON.stringify(r.result.exceptionDetails).slice(0,300));return r.result.result.value};
const ate=async(e,s=20)=>{for(let i=0;i<s*2;i++){if(await js(e))return true;await zz(500)}return false};
const voltar=async()=>{adb('shell','input','keyevent','4');await zz(1200)};

adb('shell','am','start','-n',PK+'/.MainActivity');await ligar();await zz(2500);foto('1-capa');
ok(await js('document.title')==='sAUAUdável','nome certo: '+await js('document.title'));
ok(await js("document.fonts.load('700 20px Gabarito').then(f=>f.length>0)"),'fonte embutida');
await js(`localStorage.sauaudavel=JSON.stringify({perfil:{nome:'Teste',obj:'manter',sexo:'f',idade:30,altura:165,peso:68,ativ:'2',restr:[],cond:[],prato:26}});location.reload()`);await zz(3500);
ok(await ate("!!document.querySelector('[data-a=exemplo]')"),'perfil guardado neste celular');await js("document.querySelector('[data-a=exemplo]').click()");await zz(1800);foto('2-inicio');
await js("document.querySelector('.cam').click()");await zz(3000);foto('3-permissao');
ok(toca(/^(While using the app|Durante o uso do app)$/i),'o Android pediu permissão para a câmera');
ok(await ate("(()=>{const b=document.querySelector('.disparo');return !!b&&!b.disabled})()",30),'câmera ao vivo dentro do app: '+await js("(()=>{const v=document.querySelector('#camera video');return v?v.videoWidth+'x'+v.videoHeight:document.querySelector('#camera').innerText})()"));await zz(1500);foto('4-camera');
await js("document.querySelector('.disparo')?.click()");await zz(1200);foto('5-foto');
await js("document.querySelector('[data-c=usar]')?.click()");await zz(1800);ok(await js("!!document.querySelector('.alvo img')"),'a foto entrou no registro');foto('6-registro');
await voltar();ok(await js("document.querySelector('#folha').hidden"),'voltar fecha a folha');
await js("document.querySelector('[data-a=tab][data-v=treino]').click()");await zz(900);foto('7-treino');await voltar();ok(await js("!!document.querySelector('.hero')"),'voltar leva ao início');
await js("AndroidPonte.widget&&document.querySelector('[data-a=ofensiva]').click()");await zz(1500);foto('8-ofensiva');
for(const t of ['p','m']){await js(`document.querySelector('[data-a=fixar][data-v=${t}]').click()`);await zz(2500);foto('9-fixar-'+t);ok(toca(/^(Add to home screen|Add automatically|Adicionar.*)$/i),'pedido do widget '+t);await zz(2500)}
adb('shell','input','keyevent','3');await zz(3000);foto('10-widgets');
const w=adb('shell','dumpsys','appwidget');ok((w.match(/br\.com\.sauaudavel\.app\/\.?[\w.]*Widget/g)||[]).length>0,'widgets registrados');
adb('shell','svc','wifi','disable');adb('shell','svc','data','disable');adb('shell','am','force-stop',PK);await zz(1000);adb('shell','am','start','-n',PK+'/.MainActivity');await zz(500);await ligar();await zz(2500);
ok(await js("!!document.querySelector('.hero')"),'abre sem internet com o diário guardado');foto('11-offline');
console.log(falhas?`${falhas} falha(s)`:'Tudo certo');process.exit(falhas?1:0);
