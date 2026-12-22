// Visor da câmera dentro do app. Camera.abrir({alvo,aoUsar,...}) entrega um canvas com exatamente o que aparecia na tela.
const NATIVO=window.AndroidPonte||null; // existe só no app Android instalado
const Camera={
  el:document.querySelector('#camera'),fluxo:null,vez:0,frente:false,alvo:'cima',op:null,foto:null,recusada:false,
  get aberta(){return !this.el.hidden},
  get existe(){return !!navigator.mediaDevices?.getUserMedia},
  async abrir(op){this.op=op;this.alvo=op.alvo;this.foto=null;this.el.hidden=false;this.pintar();await this.ligar()},
  desligar(){this.vez++;this.fluxo?.getTracks().forEach(t=>t.stop());this.fluxo=null},
  fechar(){if(!this.aberta)return;this.desligar();this.foto=null;this.el.hidden=true;this.el.innerHTML='';const o=this.op;this.op=null;o?.aoFechar?.()},
  async ligar(){
    this.desligar();const vez=this.vez;
    if(!this.existe)return this.falhou({name:'NotFoundError'});
    try{
      const f=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:this.frente?'user':'environment'},width:{ideal:1920},height:{ideal:1080}}});
      if(vez!==this.vez||!this.aberta)return f.getTracks().forEach(t=>t.stop()); // a pessoa fechou enquanto a câmera abria
      this.fluxo=f;this.recusada=false;try{localStorage.setItem('camera','1')}catch{}
      f.getVideoTracks()[0].onended=()=>{if(this.fluxo===f&&!document.hidden)this.falhou({name:'NotReadableError'})};
      this.pintar();const v=this.el.querySelector('video');v.srcObject=f;await v.play().catch(()=>{});
      if(!v.videoWidth)await new Promise(r=>{v.onloadeddata=r;setTimeout(r,4000)});
      const b=this.el.querySelector('.disparo');if(b&&vez===this.vez)b.disabled=!v.videoWidth;
    }catch(e){if(vez===this.vez&&this.aberta)this.falhou(e)}
  },
  falhou(e){
    this.desligar();this.recusada=true;try{localStorage.removeItem('camera')}catch{}
    const nao=e?.name==='NotAllowedError',txt=nao?(NATIVO?'O app está sem permissão para usar a câmera. Libere em Ajustes, Permissões, Câmera.':'A câmera não foi liberada nesta tela.'):e?.name==='NotFoundError'?'Não encontrei uma câmera aqui.':'A câmera está ocupada ou não respondeu. Feche outros apps que a usam e tente de novo.';
    this.el.innerHTML=`<div class="semC">${cao('preocupado')}<h2>Sem imagem da câmera</h2><p>${txt}</p>
     ${NATIVO?(nao?this.bt('ajustes','Abrir os ajustes','br'):''):this.bt('sistema','Usar a câmera do celular','br')}${this.bt('religar','Tentar de novo',NATIVO&&!nao?'br':'vz')}${this.bt('galeria','Escolher da galeria','vz')}</div>
     <div class="cimaC"><div class="linC">${this.ic('sair','x','Fechar a câmera')}</div></div>`;
  },
  bt:(a,t,c='')=>`<button class="btn ${c}" ${c==='vz'?'style="color:#fff"':''} data-c="${a}">${t}</button>`,
  ic:(a,i,t,x='')=>`<button class="ic" data-c="${a}" aria-label="${t}" ${x}>${Camera.icone(i)}</button>`,
  icone:()=>'',
  guia(){ // círculo do prato (de cima) ou linha da mesa (de lado), em pixels da tela
    const W=this.el.clientWidth,H=this.el.clientHeight,x=W/2,y=H*.47,r=Math.min(W*.43,H*.27);
    return this.alvo==='cima'
      ?`<svg class="mira" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path fill="#0B0810" fill-opacity=".45" fill-rule="evenodd" d="M0 0H${W}V${H}H0zM${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="10 9" stroke-linecap="round"/></svg>`
      :`<svg class="mira" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M${W*.08} ${H*.6}H${W*.92}" stroke="#fff" stroke-width="3" stroke-dasharray="10 9" stroke-linecap="round"/></svg>`},
  pintar(){
    if(this.foto)return this.conferir();
    const pronto=!!this.fluxo,luz=this.fluxo?.getVideoTracks()[0].getCapabilities?.().torch;this.luz=false;
    this.el.innerHTML=`<video autoplay muted playsinline ${this.frente?'style="transform:scaleX(-1)"':''}></video>${this.guia()}
     <div class="cimaC"><div class="linC">${this.ic('sair','x','Fechar a câmera')}<div class="segC">${[['cima','De cima'],['lado','De lado']].map(([k,t])=>`<button data-c="alvo" data-v="${k}" aria-pressed="${this.alvo===k}">${t}</button>`).join('')}</div>${luz?this.ic('luz','sol','Lanterna','aria-pressed="false"'):'<span></span>'}</div>
      <p class="dicaC">${pronto?(this.alvo==='cima'?'Encaixe o prato inteiro no círculo':'Celular na altura da mesa, prato na linha'):'Abrindo a câmera…'}</p></div>
     <div class="baixoC"><div class="linC">${this.ic('galeria','imagem','Escolher da galeria')}<button class="disparo" data-c="disparar" aria-label="Tirar a foto" disabled></button>${this.ic('virar','troca','Trocar de câmera')}</div></div>`;
  },
  disparar(){
    const v=this.el.querySelector('video');if(!v?.videoWidth)return;
    // recorta o quadro do mesmo jeito que o object-fit:cover mostra na tela
    const W=v.clientWidth,H=v.clientHeight,e=Math.max(W/v.videoWidth,H/v.videoHeight),w=W/e,h=H/e,k=Math.min(1,1600/Math.max(w,h)),c=document.createElement('canvas');
    c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(v,(v.videoWidth-w)/2,(v.videoHeight-h)/2,w,h,0,0,c.width,c.height);
    NATIVO?.vibrar?.();this.foto=c;this.desligar();this.conferir(true);
  },
  conferir(flash){
    const lado=this.alvo==='cima'&&!this.op.temLado;
    this.el.innerHTML=`<img class="batida" alt="Foto tirada agora" src="${this.foto.toDataURL('image/jpeg',.8)}">${flash?'<i class="flash"></i>':''}
     <div class="cimaC"><div class="linC">${this.ic('sair','x','Fechar a câmera')}</div></div>
     <div class="baixoC"><div class="escolhaC">${this.bt('usar','Usar esta foto','br')}${lado?this.bt('usarLado','Usar e tirar outra de lado','vz'):''}${this.bt('refazer','Tirar de novo','vz')}</div></div>`;
  },
  async usar(seguir){
    const f=this.foto,a=this.alvo,o=this.op;if(!f)return;this.foto=null;
    if(seguir){o.temLado=true;await o.aoUsar(a,f,true);this.alvo='lado';this.pintar();return this.ligar()}
    this.op=null;this.desligar();this.el.hidden=true;this.el.innerHTML='';await o.aoUsar(a,f,false);
  },
  async acao(b){
    const o=this.op;
    ({sair:()=>this.fechar(),disparar:()=>this.disparar(),usar:()=>this.usar(false),usarLado:()=>this.usar(true),religar:()=>{this.pintar();this.ligar()},refazer:()=>{this.foto=null;this.pintar();this.ligar()},
      virar:()=>{this.frente=!this.frente;this.desligar();this.pintar();this.ligar()},alvo:()=>{this.alvo=b.dataset.v;const v=this.el.querySelector('video'),s=this.fluxo;this.pintar();if(s){const n=this.el.querySelector('video');n.srcObject=s;n.play().catch(()=>{});this.el.querySelector('.disparo').disabled=!v.videoWidth}},
      luz:async()=>{this.luz=!this.luz;b.setAttribute('aria-pressed',this.luz);try{await this.fluxo.getVideoTracks()[0].applyConstraints({advanced:[{torch:this.luz}]})}catch{}},
      ajustes:()=>{this.volta=true;NATIVO.ajustes()},sistema:()=>{const a=this.alvo;this.fechar();o.sistema(a)},galeria:()=>{const a=this.alvo;this.fechar();o.galeria(a)}})[b.dataset.c]?.();
  }
};
Camera.el.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b&&!b.disabled)Camera.acao(b)});
document.addEventListener('visibilitychange',()=>{if(!Camera.aberta||Camera.foto)return;if(document.hidden){if(Camera.fluxo){Camera.desligar();Camera.volta=true}}else if(Camera.volta){Camera.volta=false;Camera.pintar();Camera.ligar()}});
