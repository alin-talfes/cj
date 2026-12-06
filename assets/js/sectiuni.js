/* Secțiuni „În curând”: Interviu, Grile, Sinteză, Spețe. Fiecare își citește conținutul din data/<fisier>.json.
   Pentru a adăuga un randator specific unei secțiuni, înlocuiește funcția `randeaza` din SECTIUNI[id]. */
(function(){
  const CJ=window.CJ,U=CJ.U,esc=U.esc;
  const SECTIUNI={
    interviu:{titlu:'Interviu',fisier:'data/interviu.json'},
    grile:{titlu:'Grile probă scrisă',fisier:'data/grile.json'},
    sinteza:{titlu:'Sinteză probă scrisă',sub:'Întrebări deschise',fisier:'data/sinteza.json'},
    spete:{titlu:'Spețe probă scrisă',fisier:'data/spete.json'}
  };
  /* Randator implicit pentru elemente simple {titlu, text}; înlocuiește-l când se stabilește structura finală */
  const randeaza=el=>`<article class="card-simplu"><h2>${esc(el.titlu||'')}</h2>${String(el.text||'').split(/\n{2,}/).map(p=>`<p>${esc(p)}</p>`).join('')}</article>`;
  function randare(cont,P,sub,id){
    const S=SECTIUNI[id];let viu=true;
    async function porneste(){
      cont.innerHTML='<p class="stare incarca" role="status">Se încarcă…</p>';
      let j;try{j=await CJ.Surse.json(S.fisier)}catch(e){if(viu)U.eroare(cont,'Conținutul nu a putut fi încărcat: '+e.message,porneste);return}
      if(!viu)return;
      const el=j&&Array.isArray(j.elemente)?j.elemente:[];
      cont.innerHTML=`<section class="pagina"><h1 tabindex="-1">${esc(S.titlu)}</h1>${S.sub?`<p class="subtitlu">${esc(S.sub)}</p>`:''}${el.length?el.map(S.randeaza||randeaza).join(''):U.goala('În curând','Conținutul va fi adăugat în curând.')}</section>`;
    }
    porneste();
    return{destroy(){viu=false}};
  }
  CJ.Sectiuni={randare,SECTIUNI};
})();
