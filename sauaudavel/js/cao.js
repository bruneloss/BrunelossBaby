// Biscoito, o personagem. Duas versões: retrato (3/4, com expressões) e boneco articulado (exercícios).
const COR={pelo:'#1B1622',pelo2:'#3B3348',focinho:'#352D42',nariz:'#08060B',caramelo:'#DB982F',branco:'#FFFFFF',creme:'#FFF6E6',iris:'#7A4A22',orelha:'#B4533C',coleira:'#F0648C',biscoito:'#DDA35D',biscoito2:'#B97A38',lingua:'#F0648C',roxo:'#6B35E8'};

function biscoito(x,y,r,mordida){
  const f=[[-.4,-.45],[.1,-.55],[.5,-.2],[-.05,-.1],[-.55,.05],[.35,.3],[-.2,.4],[.05,.65]];
  return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${COR.biscoito2}"/><circle r="${r*.9}" fill="${COR.biscoito}"/>${f.map(p=>`<circle cx="${p[0]*r}" cy="${p[1]*r}" r="${r*.07}" fill="${COR.biscoito2}"/>`).join('')}${mordida||''}</g>`;
}

// humor: feliz | atento | preocupado | fome | dormindo
function cao(humor='feliz',op={}){
  const h={feliz:{b1:[-6,0],b2:[5,0],px:-3,py:0,r:9},atento:{b1:[-4,-3],b2:[12,-8],px:-6,py:2,r:9},preocupado:{b1:[-22,-3],b2:[20,-3],px:-1,py:1,r:6.5},fome:{b1:[-16,-2],b2:[14,-2],px:-3,py:6,r:9.5},dormindo:{b1:[0,4],b2:[0,4],px:0,py:0,r:9}}[humor];
  const olho=(x,y,rx,ry,k)=>humor==='dormindo'
    ?`<path d="M${x-rx} ${y+2}q${rx} ${ry*.8} ${rx*2} 0" fill="none" stroke="${COR.caramelo}" stroke-width="4" stroke-linecap="round"/>`
    :`<g class="olho"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${COR.creme}"/><circle cx="${x+h.px*k}" cy="${y+h.py*k}" r="${h.r*k}" fill="${COR.iris}"/><circle cx="${x+h.px*k}" cy="${y+h.py*k}" r="${h.r*k*.58}" fill="${COR.nariz}"/><circle cx="${x+h.px*k+3*k}" cy="${y+h.py*k-3.5*k}" r="${2.6*k}" fill="#fff"/></g>`;
  const sob=(x,y,w,a,s)=>`<rect class="sob" x="${x-w/2}" y="${y-5+a[1]}" width="${w}" height="10" rx="5" fill="${COR.caramelo}" transform="rotate(${a[0]*s} ${x} ${y})"/>`;
  const come=op.biscoito!==false&&(humor==='feliz'||humor==='atento');
  const boca=humor==='preocupado'?`<path d="M58 150q14 -8 30 0" fill="none" stroke="${COR.nariz}" stroke-width="4" stroke-linecap="round"/>`
    :humor==='fome'?`<path d="M56 146q18 12 40 2" fill="none" stroke="${COR.nariz}" stroke-width="4" stroke-linecap="round"/><path d="M62 150q-2 22 9 22t11 -19z" fill="${COR.lingua}"/>`
    :`<path d="M50 142q18 18 52 2" fill="none" stroke="${COR.nariz}" stroke-width="4" stroke-linecap="round"/>`;
  return `<svg class="cao" viewBox="0 0 220 ${op.busto===false?190:250}" role="img" aria-label="Biscoito, o cachorro, ${({feliz:'feliz',atento:'atento',preocupado:'preocupado',fome:'com fome',dormindo:'dormindo'})[humor]}">
  ${op.busto===false?'':`<path d="M100 158Q86 190 82 250H190Q192 190 166 154Z" fill="${COR.pelo}"/><path d="M112 200q10 -14 24 0q6 24 2 50h-30q-2 -30 4 -50z" fill="${COR.pelo2}"/><path d="M98 160Q136 184 170 152L173 163Q138 196 95 171Z" fill="${COR.coleira}"/><circle cx="130" cy="186" r="7.5" fill="${COR.caramelo}"/>`}
  <g class="cabeca"><path class="orE" d="M64 84L70 12Q73 3 79 11L110 66Z" fill="${COR.pelo}"/><path class="orD" d="M130 66L180 20Q189 14 189 26L176 104Z" fill="${COR.pelo}"/><path d="M151 70L179 35L170 92Z" fill="${COR.orelha}"/>
  <path d="M66 74Q92 52 132 58Q178 68 178 112Q176 156 138 164L98 165Q48 164 36 138Q30 116 54 102Q56 86 66 74Z" fill="${COR.pelo}"/>
  <path d="M34 130Q50 116 84 124Q112 132 108 148Q100 166 74 165Q38 162 34 130Z" fill="${COR.focinho}"/>
  ${olho(74,92,11,14,.8)}${olho(121,97,18,19,1.1)}${sob(72,68,20,h.b1,1)}${sob(124,67,32,h.b2,1)}
  <ellipse cx="46" cy="120" rx="18" ry="14" fill="${COR.nariz}"/><ellipse cx="41" cy="114" rx="5" ry="3" fill="#fff" opacity=".75"/>${boca}</g>
  ${come?`<g class="lanche">${op.busto===false?'':`<path d="M110 236Q70 236 64 208" fill="none" stroke="${COR.pelo}" stroke-width="22" stroke-linecap="round"/>`}${biscoito(64,166,27)}<g transform="translate(0 ${op.busto===false?-14:-5})"><ellipse cx="62" cy="200" rx="14" ry="12" fill="#fff"/><path d="M57 192v7M65 191v7" stroke="${COR.pelo}" stroke-width="2.5" stroke-linecap="round"/></g></g>`:''}
  </svg>`;
}

/* Boneco articulado. Pose: h quadril, t inclinação do tronco (0 = em pé, + = para a direita), a olhar,
   f1/f2 pés, m1/m2 mãos, k/e lado de joelho e cotovelo, b curvatura da coluna, fa ângulo do pé,
   j1/j2 joelho fixo (para poses ajoelhadas, em que ele precisa encostar no chão). */
const CHAO=172;
function junta(a,b,l,s){
  let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;
  if(d>l*2){b=[a[0]+dx/d*l*2,a[1]+dy/d*l*2];d=l*2}
  const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,q=Math.sqrt(Math.max(0,l*l-d*d/4));
  return [[mx+(b[1]-a[1])/d*q*s,my-(b[0]-a[0])/d*q*s],b];
}
function boneco(p,frente){
  const R=Math.PI/180,u=[Math.sin(p.t*R),-Math.cos(p.t*R)],n=[-u[1],u[0]],at=(d,l=0)=>[p.h[0]+u[0]*d+n[0]*l,p.h[1]+u[1]*d+n[1]*l];
  const pt=a=>a.map(v=>v.toFixed(1)).join(' '),lin=(a,j,b,c,w)=>`<path d="M${pt(a)}L${pt(j)}L${pt(b)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const cx=at(42)[0],kk=p.k??1,ee=p.e??1,b=p.b||0,fa=p.fa||0;
  const perna=(q,f,c,s,jo)=>{const [j,e]=jo?[jo,f]:junta(q,f,30,s);return lin(q,j,e,c,14)+`<ellipse cx="${e[0]+(frente?0:4)}" cy="${e[1]}" rx="9" ry="6" fill="#fff" transform="rotate(${fa} ${pt(e)})"/>`};
  const braco=(q,m,c,s)=>{let [j,e]=junta(q,m,25,s);if(frente){const o=junta(q,m,25,-s)[0];if(Math.abs(o[0]-cx)>Math.abs(j[0]-cx))j=o}return lin(q,j,e,c,11)+`<circle cx="${e[0]}" cy="${e[1]}" r="7" fill="#fff"/>`};
  const omb=at(42),pes=at(50),cab=at(66),meio=at(25,-b),q=frente?9:0,o=frente?14:0;
  const tronco=`<path d="M${pt(at(4))}Q${pt(meio)} ${pt(at(40))}" fill="none" stroke="${COR.roxo}" stroke-width="${frente?34:28}" stroke-linecap="round"/><path d="M${pt(at(48,-9))}L${pt(at(48,9))}" stroke="${COR.coleira}" stroke-width="6" stroke-linecap="round"/>`;
  const rabo=frente||p.t<-45?'':`<path d="M${pt(at(2,-10))}Q${pt(at(-2,-30))} ${pt(at(16,-34))}" fill="none" stroke="${COR.pelo}" stroke-width="8" stroke-linecap="round"/><circle cx="${at(16,-34)[0]}" cy="${at(16,-34)[1]}" r="4.5" fill="#fff"/>`;
  const cabeca=frente
   ?`<g transform="translate(${pt(cab)}) rotate(${p.t})"><path d="M-17 -6L-20 -34L-2 -15ZM17 -6L20 -34L2 -15Z" fill="${COR.pelo}"/><path d="M-15 -14L-17 -27L-8 -17ZM15 -14L17 -27L8 -17Z" fill="${COR.orelha}"/><circle r="19" fill="${COR.pelo}"/><ellipse cy="8" rx="11" ry="8" fill="${COR.focinho}"/><ellipse cy="4" rx="5" ry="3.6" fill="${COR.nariz}"/><circle cx="-8" cy="-4" r="4.6" fill="${COR.creme}"/><circle cx="8" cy="-4" r="4.6" fill="${COR.creme}"/><circle cx="-7.5" cy="-3.5" r="2.3"/><circle cx="7.5" cy="-3.5" r="2.3"/><path d="M-12 -12h7M5 -12h7" stroke="${COR.caramelo}" stroke-width="3.4" stroke-linecap="round"/></g>`
   :`<g transform="translate(${pt(cab)}) rotate(${p.a||0})"><path d="M-14 -4L-20 -31L-2 -14ZM-2 -12L4 -35L12 -10Z" fill="${COR.pelo}"/><path d="M1 -14L4.500 -28L8 -12Z" fill="${COR.orelha}"/><circle r="18" fill="${COR.pelo}"/><path d="M6 -5Q28 -3 29 5Q27 15 6 14Z" fill="${COR.focinho}"/><ellipse cx="28" cy="1" rx="5" ry="4.200" fill="${COR.nariz}"/><circle cx="7" cy="-5" r="5.200" fill="${COR.creme}"/><circle cx="8.500" cy="-4.500" r="2.600"/><path d="M2 -14h9" stroke="${COR.caramelo}" stroke-width="3.600" stroke-linecap="round"/><path d="M12 10q7 1 12 -1" fill="none" stroke="${COR.nariz}" stroke-width="2" stroke-linecap="round"/></g>`;
  if(frente)return perna(at(0,-q),p.f2,COR.pelo,-1)+perna(at(0,q),p.f1,COR.pelo,1)+tronco+braco(at(42,-o),p.m2,COR.pelo,1*ee)+braco(at(42,o),p.m1,COR.pelo,-1*ee)+cabeca;
  return rabo+braco(omb,p.m2,COR.pelo2,ee)+perna(p.h,p.f2,COR.pelo2,kk,p.j2)+tronco+perna(p.h,p.f1,COR.pelo,kk,p.j1)+cabeca+braco(omb,p.m1,COR.pelo,ee);
}
const CENARIO={
  cadeira:`<g fill="#fff" stroke="none"><rect x="34" y="62" width="9" height="110" rx="4"/><rect x="34" y="124" width="58" height="10" rx="4"/><rect x="81" y="128" width="9" height="44" rx="4"/></g>`,
  paredeE:`<rect x="0" y="0" width="70" height="${CHAO}" fill="#fff" opacity=".6"/>`,
  paredeD:`<rect x="192" y="0" width="48" height="${CHAO}" fill="#fff" opacity=".6"/>`,
  tapete:`<rect x="16" y="${CHAO}" width="208" height="7" rx="3.500" fill="${COR.roxo}" opacity=".55"/>`
};
const mistura=(a,b,t)=>typeof a==='number'?a+(b-a)*t:Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*t):a;
function poseEm(ex,ms){
  const K=ex.k;if(K.length<2)return K[0];
  const seq=ex.ciclo?K:[...K,...K.slice(1,-1).reverse()],d=ex.ms||900,T=ms%(d*seq.length),i=Math.floor(T/d),x=(T%d)/d;
  const y=Math.min(1,Math.max(0,(x-.12)/.76)),t=y*y*(3-2*y),a=seq[i],b=seq[(i+1)%seq.length],r={};
  for(const c of new Set([...Object.keys(a),...Object.keys(b)]))r[c]=mistura(a[c]??b[c],b[c]??a[c],t);
  return r;
}
const cenaEx=(ex,ms)=>(ex.cena||['tapete']).map(c=>CENARIO[c]).join('')+boneco(poseEm(ex,ms),ex.frente);
const quadroEx=(ex,ms=0,cl='')=>`<svg class="ex ${cl}" viewBox="0 0 240 190" data-ex="${ex.id}" role="img" aria-label="Biscoito demonstrando ${ex.nome}">${cenaEx(ex,ms)}</svg>`;
