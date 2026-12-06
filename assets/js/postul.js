/* Secțiunea DESCRIEREA POSTULUI: blocuri din data/descrierea-postului.json și/sau DOCX din docs/postul/ */
(function(){
  const CJ=window.CJ,U=CJ.U,esc=U.esc;
  let stare=null,pr=null;
  /* Respinge URL-uri protocol-relative și scheme nepermise; acceptă doar linkuri web, mailto și căi locale. */
  const urlOk=u=>typeof u==='string'&&!/[\\u0000-\\u0020]/.test(u)&&(/^(https?:\\/\\/|mailto:|\\/(?!\\/)|\\.\\.?\\/|#)/i.test(u));
  const txt=t=>esc(t);
  function blocuriHtml(B){
    const out=[];
    B.forEach((b,k)=>{
      if(!b||typeof b!=='object')return;
      switch(b.tip){
        case 'titlu':{const n=Math.min(4,Math.max(2,+b.nivel||2));out.push(`<h${n}>${txt(b.text)}</h${n}>`);break}
        case 'paragraf':out.push(`<p>${txt(b.text)}</p>`);break;
        case 'lista':{const t=b.ordonata?'ol':'ul';out.push(`<${t}>${(Array.isArray(b.elemente)?b.elemente:[]).map(x=>`<li>${txt(x)}</li>`).join('')}</${t}>`);break}
        case 'tabel':{const a=Array.isArray(b.antet)?b.antet:[],r=Array.isArray(b.randuri)?b.randuri:[];out.push(`<table>${a.length?`<thead><tr>${a.map(x=>`<th>${txt(x)}</th>`).join('')}</tr></thead>`:''}<tbody>${r.map(x=>`<tr>${(Array.isArray(x)?x:[]).map(c=>`<td>${txt(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);break}
        case 'atentionare':out.push(`<aside class="atentie atentie-${b.nivel==='avertisment'?'av':'info'}" role="note">${b.titlu?`<p><strong>${txt(b.titlu)}</strong></p>`:''}<p>${txt(b.text)}</p></aside>`);break;
        case 'link':out.push(`<p class="bloc-link">${urlOk(b.url)?`<a href="${esc(b.url)}" ${/^https?:/i.test(b.url)?'target="_blank" rel="noopener noreferrer"':''}>${txt(b.text||b.url)}</a>`:txt(b.text||b.url)}${b.descriere?' — '+txt(b.descriere):''}</p>`);break;
        default:console.warn('descrierea-postului.json: bloc necunoscut la poziția '+(k+1)+' (tip: '+b.tip+')');
      }
    });
    return out.join('\\n');
  }
  async function incarca(){
    if(stare)return stare;
    if(pr)return pr;
    pr=(async()=>{
      const s={blocuri:[],docx:[],eroare:null};
      try{const j=await CJ.Surse.json('data/descrierea-postului.json');if(j&&Array.isArray(j.blocuri))s.blocuri=j.blocuri;else if(j&&j.blocuri!==undefined)throw new Error('„blocuri” trebuie să fie o listă.')}catch(e){s.eroare='data/descrierea-postului.json: '+e.message}
      try{const m=await CJ.Surse.json('docs/postul/manifest.json');if(Array.isArray(m))s.docx=m.filter(x=>x&&typeof x.fisier==='string'&&/\\.docx$/i.test(x.fisier)).sort((a,b)=>(+a.ordine||0)-(+b.ordine||0));else throw new Error('manifestul trebuie să fie o listă.')}catch(e){s.eroare=(s.eroare?s.eroare+' | ':'')+'docs/postul/manifest.json: '+e.message}
      stare=s;return s;
    })();
    try{return await pr}finally{pr=null}
  }
  async function html(){
    const s=await incarca();let h=blocuriHtml(s.blocuri);
    for(const d of s.docx){
      const x=await CJ.Surse.docx(CJ.Surse.url('docs/postul',d.fisier),'postul:'+d.id);
      h+=(s.docx.length>1?`\\n<h2>${esc(d.titlu||d.fisier)}</h2>\\n`:'\\n')+x;
    }
    return h;
  }
  const areContinut=()=>!!stare&&(stare.blocuri.length>0||stare.docx.length>0);
  function randare(cont,P){
    let ctl=null,viu=true;
    async function porneste(){
      cont.innerHTML='<p class="stare incarca" role="status">Se încarcă…</p>';
      let s;try{s=await incarca()}catch(e){U.eroare(cont,e.message,porneste);return}
      if(!viu)return;
      if(s.eroare){U.eroare(cont,'Conținutul nu a putut fi citit. '+s.eroare,()=>{stare=null;porneste()});return}
      if(!areContinut()){cont.innerHTML=`<section class="pagina"><h1 tabindex="-1">Descrierea postului</h1>${U.goala('În curând','Informațiile vor fi adăugate în curând.')}</section>`;return}
      ctl=CJ.Cititor.deschide(cont,{id:'postul',titlu:'Descrierea postului',subtitlu:'Ofițer consilier juridic — ANP',inapoi:null,params:P});
    }
    porneste();
    return{destroy(){viu=false;ctl&&ctl.destroy()}};
  }
  CJ.Postul={randare,incarca,html,areContinut,blocuriHtml};
})();
