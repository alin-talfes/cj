/* Utilitare comune: escapare, normalizare fără diacritice, interogări, blocuri de text, evidențiere */
(function(){
  const CJ=window.CJ,U=CJ.U={};
  U.esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  U.debounce=(f,ms)=>{let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>f(...a),ms)}};
  U.throttle=(f,ms)=>{let t=0,w;return(...a)=>{const n=Date.now();clearTimeout(w);if(n-t>=ms){t=n;f(...a)}else w=setTimeout(()=>{t=Date.now();f(...a)},ms)}};
  /* Normalizare rapidă (fără hartă de poziții): ș/ş→s, ț/ţ→t, ă/â→a, î→i, majuscule→minuscule */
  U.foldFast=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  /* Normalizare cu hartă: s[i] provine din caracterul original map[i] */
  U.fold=str=>{let s='';const map=[];for(let i=0;i<str.length;i++){for(const d of str[i].normalize('NFD')){if(d>='\u0300'&&d<='\u036f')continue;for(const x of d.toLowerCase()){s+=x;map.push(i)}}}return{s,map}};
  /* "fraze între ghilimele" + cuvinte; toate trebuie să apară în același paragraf */
  U.parseQuery=q=>{const t=[],re=/"([^"]+)"|\u201e([^\u201d\u201c"]+)[\u201d\u201c]|(\S+)/g;let m;while((m=re.exec(q||''))){const v=U.foldFast((m[1]||m[2]||m[3]).trim());if(v.length>=2||(v&&m[1]))t.push(v)}return[...new Set(t)]};
  U.ranges=(raw,terms)=>{const{s,map}=U.fold(raw),r=[];for(const t of terms){let p=0;while((p=s.indexOf(t,p))>=0){r.push([map[p],map[p+t.length-1]+1]);p+=t.length}}r.sort((a,b)=>a[0]-b[0]);const o=[];for(const x of r){const l=o[o.length-1];if(l&&x[0]<=l[1])l[1]=Math.max(l[1],x[1]);else o.push(x.slice())}return o};
  U.snippet=(raw,terms)=>{const r=U.ranges(raw,terms);if(!r.length)return U.esc(raw.slice(0,180));const a=Math.max(0,r[0][0]-70),b=Math.min(raw.length,r[0][0]+170);let h=a>0?'… ':'',p=a;for(const[x,y]of r){if(y<=a||x>=b)continue;const s=Math.max(x,a),e=Math.min(y,b);h+=U.esc(raw.slice(p,s))+'<mark>'+U.esc(raw.slice(s,e))+'</mark>';p=e}return h+U.esc(raw.slice(p,b))+(b<raw.length?' …':'')};

  const BSEL='p,li,h1,h2,h3,h4,h5,h6,td,th';
  U.blocks=root=>Array.from(root.querySelectorAll(BSEL)).filter(e=>!e.querySelector(BSEL));
  const RE_ART=/^\s*Art(?:icolul|\.)?\s*(\d{1,3}(?:\.\d{3})+|\d+)(?:\s*\^\s*(\d+))?(?!\d)/i;
  /* Eticheta articolului dintr-un bloc ("Art. 12" / "Art. 12^1"); superscriptul din DOCX devine ^ */
  U.artDin=el=>{const h=el.innerHTML.slice(0,400).replace(/<sup[^>]*>/gi,'^').replace(/<\/sup>/gi,'').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ');const m=RE_ART.exec(h);return m?{n:m[1].replace(/\./g,''),i:m[2]||null}:null};
  U.artCheie=a=>a.i?a.n+'-'+a.i:a.n;
  U.artEtic=a=>'Art. '+a.n+(a.i?'^'+a.i:'');
  const RE_STR=/^\s*(CARTEA|PARTEA|TITLUL|CAPITOLUL|SUBSEC[TȚŢ]IUNEA|SEC[TȚŢ]IUNEA|ANEXA)\b/i;
  const NIV={CARTEA:1,PARTEA:1,ANEXA:1,TITLUL:2,CAPITOLUL:3,SECTIUNEA:4,SUBSECTIUNEA:5};
  const structural=(t)=>{if(t.length>130||/[.;:]\s*$/.test(t))return 0;const m=RE_STR.exec(t);return m?(NIV[U.foldFast(m[1]).toUpperCase()]||0):0};
  /* Marchează blocurile (data-i), ancorează articolele (id="art-123") și construiește cuprinsul */
  U.annotate=root=>{
    root.querySelectorAll('table').forEach(t=>{if(!t.parentNode.classList||!t.parentNode.classList.contains('tabel-scroll')){const w=document.createElement('div');w.className='tabel-scroll';t.parentNode.insertBefore(w,t);w.appendChild(t)}});
    const blocks=U.blocks(root),art=new Map(),toc=[];
    blocks.forEach((b,i)=>{
      b.setAttribute('data-i',i);
      const a=U.artDin(b);
      if(a){const k=U.artCheie(a);if(!art.has(k)){art.set(k,b);b.id='art-'+k;b.classList.add('art');b.setAttribute('data-art',U.artEtic(a))}}
    });
    blocks.forEach((b,i)=>{
      if(/\t\s*\d+\s*$/.test(b.textContent)||U.foldFast(b.textContent).trim()==='cuprins')return; /* rând din cuprinsul DOCX (cu număr de pagină) */
      const t=b.textContent.replace(/\s+/g,' ').trim();if(!t)return;
      let niv=/^H[1-6]$/.test(b.tagName)?+b.tagName[1]:0;
      if(!niv&&!b.classList.contains('art'))niv=structural(t);
      if(!niv)return;
      let et=t;const n=blocks[i+1];
      if(n&&!/^H[1-6]$/.test(n.tagName)&&!n.classList.contains('art')&&!structural(n.textContent.trim())){const nt=n.textContent.replace(/\s+/g,' ').trim();if(nt&&!/\t\s*\d+\s*$/.test(n.textContent)&&nt.length<=120&&!/[.;]\s*$/.test(nt)&&et.length<60)et+=' — '+nt}
      toc.push({i,niv:Math.min(niv,5),t:et.length>130?et.slice(0,127)+'…':et});
    });
    return{blocks,art,toc};
  };
  /* Împachetează caracterele [start,end) ale unui bloc în elemente (mark / span) */
  U.wrap=(block,start,end,cls,attrs)=>{
    const w=document.createTreeWalker(block,NodeFilter.SHOW_TEXT),L=[];let n,pos=0;
    while((n=w.nextNode())){L.push([n,pos]);pos+=n.nodeValue.length}
    const made=[];
    for(let k=L.length-1;k>=0;k--){
      const[nd,s]=L[k],len=nd.nodeValue.length,a=Math.max(start,s)-s,b=Math.min(end,s+len)-s;
      if(a>=b)continue;
      let mid=nd;if(b<len)nd.splitText(b);if(a>0)mid=nd.splitText(a);
      const el=document.createElement(cls.startsWith('sr')?'mark':'span');el.className=cls;
      if(attrs)for(const q in attrs)el.setAttribute(q,attrs[q]);
      mid.parentNode.insertBefore(el,mid);el.appendChild(mid);made.unshift(el);
    }
    return made;
  };
  U.unwrap=(root,sel)=>{const p=new Set();root.querySelectorAll(sel).forEach(m=>{const par=m.parentNode;while(m.firstChild)par.insertBefore(m.firstChild,m);par.removeChild(m);p.add(par)});p.forEach(x=>x.normalize())};
  U.toast=(t,ms)=>{const e=document.getElementById('toast');if(!e)return;e.textContent=t;e.classList.add('on');clearTimeout(U._t);U._t=setTimeout(()=>e.classList.remove('on'),ms||3500)};
  U.goala=(titlu,text)=>`<div class="goala"><h2>${U.esc(titlu)}</h2><p>${U.esc(text)}</p></div>`;
  U.eroare=(el,mesaj,reincearca)=>{el.innerHTML=`<div class="eroare" role="alert"><p>${U.esc(mesaj)}</p><button type="button" class="btn">Reîncearcă</button></div>`;el.querySelector('button').addEventListener('click',reincearca)};
})();
