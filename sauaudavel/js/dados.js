// Guarda tudo num espaço privado de cada pessoa. Sem conta/conexão, usa só este aparelho.
const Dados={modo:null,docs:{},col:null,fila:{},aoErro:()=>{},
  async iniciar(){
    const c=window.claude;let db=null,id=null;
    if(c?.use){const [d,u]=await Promise.all([c.use('db'),c.use('user')]);id=u?await u.id():null;if(d&&id)db=d}
    if(this.modo)return; // a pessoa já escolheu seguir só neste aparelho
    if(!db)return this.local();
    const col=db.collection('data/users/'+id),s=await col.get();
    if(s.docs.length===0&&s.metadata?.fromCache)throw {code:'sem_resposta'};
    if(this.modo)return;
    this.col=col;this.docs=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));this.modo='conta';
  },
  local(){this.modo='local';try{this.docs=JSON.parse(localStorage.getItem('sauaudavel')||'{}')}catch{this.docs={}}},
  async recarregar(){if(this.modo!=='conta'||Object.keys(this.fila).length)return false;const s=await this.col.get();if(s.metadata?.fromCache||Object.keys(this.fila).length)return false;this.docs=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));return true},
  por(id,v){this.docs[id]=JSON.parse(JSON.stringify(v));this.gravar(id)},
  tirar(id){const v=this.docs[id];delete this.docs[id];this.gravar(id);return v},
  gravar(id){
    if(this.modo==='local'){const salva=()=>localStorage.setItem('sauaudavel',JSON.stringify(this.docs));
      try{salva()}catch{ // espaço cheio: abre mão das miniaturas mais antigas, nunca dos registros
        const f=Object.values(this.docs).filter(d=>d?.foto).sort((a,b)=>a.hora-b.hora);f.slice(0,Math.ceil(f.length/2)).forEach(d=>d.foto=null);
        try{salva()}catch{this.aoErro()}}return}
    const antes=this.fila[id]||Promise.resolve();
    const p=antes.then(()=>{const v=this.docs[id],ref=this.col.doc(id);return v?ref.set(v):ref.delete()}).catch(e=>{console.warn('gravar',id,e);this.aoErro(id)}).finally(()=>{if(this.fila[id]===p)delete this.fila[id]});
    this.fila[id]=p;
  },
  tipo(pre){return Object.entries(this.docs).filter(([k])=>k.startsWith(pre)).map(([k,v])=>({...v,_id:k}))}
};
const novoId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
