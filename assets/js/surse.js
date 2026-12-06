/* Surse de conținut: manifest, conversie DOCX (mammoth.js, încărcat la nevoie) și cache în memorie */
(function(){
  const CJ=window.CJ,Surse=CJ.Surse={};
  const cache=new Map(),pending=new Map();let manifest=null,mamPromise=null;
  Surse.mesaje={};   // avertismente de conversie, pe id
  async function json(url){const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw new Error(url+' — HTTP '+r.status);try{return await r.json()}catch(e){throw new Error(url+' nu este JSON valid: '+e.message)}}
  Surse.json=json;
  Surse.url=(dir,fisier)=>dir+'/'+encodeURIComponent(fisier);
  Surse.acte=async()=>{if(!manifest){const m=await json('docs/manifest.json');if(!Array.isArray(m))throw new Error('docs/manifest.json trebuie să fie o listă.');manifest=m.slice().sort((a,b)=>a.ordine-b.ordine)}return manifest};
  Surse.act=async id=>(await Surse.acte()).find(a=>a.id===id);
  function mammoth(){
    if(window.mammoth)return Promise.resolve();
    if(!mamPromise)mamPromise=new Promise((ok,er)=>{const s=document.createElement('script');s.src='vendor/mammoth.browser.min.js';s.onload=ok;s.onerror=()=>{mamPromise=null;er(new Error('Nu s-a putut încărca biblioteca de conversie (vendor/mammoth.browser.min.js).'))};document.head.appendChild(s)});
    return mamPromise;
  }
  Surse.docx=async(url,id)=>{
    await mammoth();
    const r=await fetch(url);if(!r.ok)throw new Error('Fișierul '+decodeURIComponent(url)+' nu a putut fi descărcat (HTTP '+r.status+').');
    const res=await window.mammoth.convertToHtml({arrayBuffer:await r.arrayBuffer()},{styleMap:["p[style-name='Title'] => h1:fresh","p[style-name='Title1'] => h1:fresh","p[style-name='Titlu'] => h1:fresh","p[style-name='Subtitle'] => h2:fresh"]});
    Surse.mesaje[id]=(res.messages||[]).map(m=>m.message);
    return res.value;
  };
  /* HTML-ul unui document (act normativ sau „postul”), cu cache și dedublarea cererilor simultane */
  Surse.html=id=>{
    if(cache.has(id))return Promise.resolve(cache.get(id));
    if(pending.has(id))return pending.get(id);
    const p=(async()=>{
      let h;
      if(id==='postul')h=await CJ.Postul.html();
      else{const a=await Surse.act(id);if(!a)throw new Error('Documentul „'+id+'” nu există în manifest.');h=await Surse.docx(Surse.url('docs',a.fisier),id)}
      cache.set(id,h);return h;
    })();
    pending.set(id,p);
    p.then(()=>pending.delete(id),()=>pending.delete(id));
    return p;
  };
  /* Lista documentelor care intră în căutarea globală */
  Surse.indexabile=async()=>{
    const L=(await Surse.acte()).map(a=>({id:a.id,titlu:a.titlu,ruta:'bibliografie/'+a.id}));
    await CJ.Postul.incarca();
    if(CJ.Postul.areContinut())L.unshift({id:'postul',titlu:'Descrierea postului',ruta:'descrierea-postului'});
    return L;
  };
})();
