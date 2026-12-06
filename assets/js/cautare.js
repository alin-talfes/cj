/* Căutare globală în toate actele (și în „Descrierea postului”, când are conținut) */
(function(){
  const CJ=window.CJ,U=CJ.U,esc=U.esc;
  let idx=null,construire=null;
  function construieste(prog){
    if(idx)return Promise.resolve(idx);
    if(construire)return construire;
    construire=(async()=>{
      const L=await CJ.Surse.indexabile(),out=[],erori=[];
      for(let k=0;k<L.length;k++){
        prog(k,L.length,L[k].titlu);
        try{
          const t=document.createElement('template');t.innerHTML=await CJ.Surse.html(L[k].id);
          const B=U.blocks(t.content),raw=[],f=[],art=[];let ultim='';
          B.forEach(b=>{const x=b.textContent,a=U.artDin(b);if(a)ultim=U.artEtic(a);raw.push(x);f.push(U.foldFast(x));art.push(ultim)});
          out.push({...L[k],raw,f,art});
        }catch(e){erori.push(L[k].titlu+' ('+e.message+')')}
      }
      prog(L.length,L.length,'');idx={surse:out,erori};return idx;
    })();
    construire.catch(()=>{construire=null});
    return construire;
  }
  function randare(cont,P){
    const q0=P.q||'';
    cont.innerHTML=`<section class="pagina"><h1 tabindex="-1">Căutare în bibliografie</h1>
      <form id="g-f" role="search" class="cautare"><input type="search" id="g-q" value="${esc(q0)}" placeholder="Cuvinte sau &quot;frază exactă&quot;" aria-label="Termeni de căutare"><button class="btn pri" type="submit">Caută</button></form>
      <p class="mic">Diacriticele și majusculele sunt ignorate („stefan” găsește „Ștefan”). Toți termenii trebuie să apară în același paragraf; pune între ghilimele o expresie care trebuie găsită exact.</p>
      <div id="g-p" class="prog" hidden><progress max="1" value="0"></progress><span></span></div><div id="g-r" aria-live="polite"></div></section>`;
    const f=cont.querySelector('#g-f'),qi=cont.querySelector('#g-q'),R=cont.querySelector('#g-r'),pg=cont.querySelector('#g-p');
    let viu=true;
    f.addEventListener('submit',e=>{e.preventDefault();const v=qi.value.trim();if(v)location.hash='#cautare?q='+encodeURIComponent(v);else R.textContent=''});
    async function ruleaza(){
      const terms=U.parseQuery(q0);
      if(!q0.trim())return;
      if(!terms.length){R.innerHTML='<p class="mic">Introdu cel puțin două caractere.</p>';return}
      pg.hidden=!!idx;
      let I;
      try{I=await construieste((k,n,t)=>{if(!viu)return;pg.querySelector('progress').value=n?k/n:1;pg.querySelector('span').textContent=k<n?`Se pregătește indexul: ${k} din ${n} — ${t}`:'Index gata.'})}
      catch(e){pg.hidden=true;U.eroare(R,'Indexarea a eșuat: '+e.message,ruleaza);return}
      if(!viu)return;pg.hidden=true;
      let total=0,h='';const grup=[];
      for(const s of I.surse){const hits=[];for(let i=0;i<s.f.length;i++)if(terms.every(t=>s.f[i].includes(t)))hits.push(i);if(hits.length){total+=hits.length;grup.push([s,hits])}}
      h+=`<p class="rez-tot" role="status">${total?`${total} ${total===1?'rezultat':'rezultate'} în ${grup.length} ${grup.length===1?'act':'acte'}`:'Niciun rezultat pentru această căutare.'}</p>`;
      if(I.erori.length)h+=`<p class="eroare">Nu au putut fi indexate: ${esc(I.erori.join('; '))}</p>`;
      grup.forEach(([s,hits],g)=>{
        h+=`<section class="rez-grup"><h2>${esc(s.titlu)} <span class="mic">(${hits.length})</span></h2><ol class="rez" data-g="${g}">`;
        h+=hits.slice(0,20).map(i=>item(s,i,terms,q0)).join('')+'</ol>';
        if(hits.length>20)h+=`<button type="button" class="btn mai" data-g="${g}" data-n="20">Arată încă ${Math.min(30,hits.length-20)} din ${hits.length-20}</button>`;
        h+='</section>';
      });
      R.innerHTML=h;
      R.addEventListener('click',e=>{
        const b=e.target.closest('.mai');if(!b)return;
        const[s,hits]=grup[+b.dataset.g],n=+b.dataset.n,ol=R.querySelector('ol[data-g="'+b.dataset.g+'"]');
        ol.insertAdjacentHTML('beforeend',hits.slice(n,n+30).map(i=>item(s,i,terms,q0)).join(''));
        const nn=n+30;if(nn>=hits.length)b.remove();else{b.dataset.n=nn;b.textContent='Arată încă '+Math.min(30,hits.length-nn)+' din '+(hits.length-nn)}
      });
    }
    function item(s,i,terms,q){
      const href='#'+s.ruta+'?b='+i+'&q='+encodeURIComponent(q);
      return`<li><a href="${href}">${s.art[i]?`<span class="et">${esc(s.art[i])}</span> `:''}<span class="ctx">${U.snippet(s.raw[i],terms)}</span></a></li>`;
    }
    ruleaza();
    return{destroy(){viu=false}};
  }
  CJ.Cautare={randare,construieste};
})();
