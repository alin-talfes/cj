/* Modul interviu: ghidul cu 24 de spețe, cele cinci variante și metodologia de lucru. */
(function(){
  const CJ=window.CJ,U=CJ.U,esc=U.esc;
  let datePromise=null,variantaPromise=null;
  async function gzipJson(url){
    const r=await fetch(url,{cache:'no-cache'});
    if(!r.ok)throw new Error(url+' — HTTP '+r.status);
    if(!('DecompressionStream' in window))throw new Error('Browserul nu poate decomprima fișierele de conținut. Actualizează browserul.');
    const stream=new Blob([await r.arrayBuffer()]).stream().pipeThrough(new DecompressionStream('gzip'));
    return await new Response(stream).json();
  }
  const incarcaCore=()=>datePromise||(datePromise=gzipJson('data/interviu-core.json.gz').catch(e=>{datePromise=null;throw e}));
  const incarcaVariante=()=>variantaPromise||(variantaPromise=gzipJson('data/interviu-variante.json.gz').catch(e=>{variantaPromise=null;throw e}));
  const sectiune=(id)=>'<section class="pagina interviu"><header class="interviu-hero"><p class="eyebrow">PREGĂTIRE CONCURS · ANP</p><h1 tabindex="-1">Interviu — Ofițer consilier juridic</h1><p class="subtitlu">Spețe situaționale, repere orientative și structură de pregătire.</p><div class="interviu-alert" role="note"><strong>Material de pregătire, nu ghid oficial.</strong> Cerințele și definițiile sunt propuneri și trebuie confruntate cu profilul psihoprofesional aprobat. Reperele nu reprezintă barem juridic exhaustiv.</div></header><div id="iv-root"><p class="stare incarca" role="status">Se încarcă materialele de pregătire…</p></div></section>';
  function randareInterviu(cont){
    let viu=true,core=null,vars=null,mode='ghid',activeVariant='1',query='',filter='all';
    cont.innerHTML=sectiune();
    const root=cont.querySelector('#iv-root');
    const reqs=()=>core.cerinte||[];
    const cerinta=n=>reqs().find(x=>x.id===+n);
    const tabs=[['ghid','Ghid · 24 spețe'],['variante','5 variante · 60 spețe'],['cerinte','Cerințe psihoprofesionale'],['metodologie','Metodologia interviului']];
    function card(s){
      const c=cerinta(s.cerinta),label=c?c.nume:'Cerința '+s.cerinta;
      return '<article class="iv-card"><div class="iv-card-meta"><span class="iv-number">Speța '+s.numar+'</span><span class="iv-tag">'+esc(label)+'</span></div><h3>'+esc(s.intrebare)+'</h3><details class="iv-repere"><summary>Arată reperele orientative</summary><p>'+esc(s.repere)+'</p><small>Repere pentru studiu — nu constituie răspuns unic sau barem.</small></details></article>';
    }
    function filtered(list){
      const q=U.foldFast(query.trim());
      return list.filter(s=>(filter==='all'||String(s.cerinta)===filter)&&(!q||U.foldFast([s.intrebare,s.repere,(cerinta(s.cerinta)||{}).nume||''].join(' ')).includes(q)));
    }
    function shell(){
      root.innerHTML='<nav class="iv-tabs" aria-label="Materiale interviu">'+tabs.map(([k,t])=>'<button type="button" class="iv-tab '+(mode===k?'active':'')+'" data-mode="'+k+'" aria-pressed="'+(mode===k)+'">'+t+'</button>').join('')+'</nav><div id="iv-content"></div>';
      draw();
    }
    function tools(list,showVariant){
      return '<div class="iv-tools"><label class="iv-search-label">Caută în spețe<input id="iv-search" type="search" placeholder="Termen, situație, reper…" value="'+esc(query)+'"></label><label class="iv-filter-label">Filtrează după cerință<select id="iv-filter"><option value="all">Toate cerințele</option>'+reqs().map(c=>'<option value="'+c.id+'" '+(filter===String(c.id)?'selected':'')+'>'+c.id+'. '+esc(c.nume)+'</option>').join('')+'</select></label>'+(showVariant?'<label class="iv-variant-label">Varianta<select id="iv-variant">'+vars.variante.map(v=>'<option value="'+v.id+'" '+(String(v.id)===activeVariant?'selected':'')+'>'+esc(v.titlu)+'</option>').join('')+'</select></label>':'')+'</div>';
    }
    function draw(){
      const out=root.querySelector('#iv-content');if(!out)return;
      if(mode==='ghid'){
        const list=filtered(core.spete);
        out.innerHTML='<div class="iv-intro"><h2>Ghid de lucru — 24 de spețe</h2><p>Două spețe pentru fiecare dintre cele 12 cerințe psihoprofesionale propuse.</p></div>'+tools(list,false)+'<p class="iv-count" aria-live="polite">'+list.length+' din '+core.spete.length+' spețe afișate</p>'+(list.length?list.map(card).join(''):'<div class="goala"><h2>Niciun rezultat</h2><p>Modifică termenul căutat sau filtrul.</p></div>');
      }else if(mode==='variante'){
        const v=vars.variante.find(x=>String(x.id)===activeVariant)||vars.variante[0],list=filtered(v.spete);
        out.innerHTML='<div class="iv-intro"><h2>'+esc(v.titlu)+'</h2><p>12 spețe, câte una pentru fiecare cerință psihoprofesională. Într-o simulare, răspunde în ordinea cerințelor și consultă reperele numai după formularea răspunsului.</p></div>'+tools(list,true)+'<p class="iv-count" aria-live="polite">'+list.length+' din 12 spețe afișate</p>'+(list.length?list.map(card).join(''):'<div class="goala"><h2>Niciun rezultat</h2><p>Modifică termenul căutat sau filtrul.</p></div>');
      }else if(mode==='cerinte'){
        out.innerHTML='<div class="iv-intro"><h2>Cerințe psihoprofesionale propuse</h2><p>Definițiile sunt redate din ghidul de lucru atașat.</p></div><div class="iv-competencies">'+reqs().map(c=>'<article class="iv-competency"><span>'+c.id+'</span><div><h3>'+esc(c.nume)+'</h3><p>'+esc(c.definitie)+'</p><small>Spețe în ghid: '+core.spete.filter(s=>s.cerinta===c.id).length+' · Spețe în fiecare variantă: 1</small></div></article>').join('')+'</div>';
      }else{
        out.innerHTML='<div class="iv-intro"><h2>Structura interviului și responsabilități</h2><p>Conținut preluat din secțiunea D–F a modelului de lucru cu 24 de spețe.</p></div><div class="iv-method">'+core.procedura.map((p,i)=>/^\d+\./.test(p)||/^[A-G]\. /.test(p)?'<h3>'+esc(p)+'</h3>':'<p>'+esc(p)+'</p>').join('')+'</div><div class="iv-check"><h3>Checklist înainte de utilizare oficială</h3><ul>'+core.checklist.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div><div class="iv-method"><h3>Note metodologice — modelul cu cinci variante</h3><p>'+esc(vars.nota||'')+'</p>'+vars.procedura.map(p=>/^\\d+\\./.test(p)||/^[A-ZĂÂÎȘȚ] /.test(p)?'<h3>'+esc(p)+'</h3>':'<p>'+esc(p)+'</p>').join('')+'</div><div class="iv-check"><h3>Checklist înainte de utilizare oficială — modelul cu cinci variante</h3><ul>'+vars.checklist.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div><div class="iv-evaluator"><h3>Repere generale pentru evaluatori</h3><p>'+esc(core.repereEvaluare)+'</p></div>';
      }
      bind();
    }
    function bind(){
      root.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;query='';filter='all';shell()}));
      const q=root.querySelector('#iv-search');if(q)q.addEventListener('input',()=>{query=q.value;const pos=q.selectionStart;draw();const n=root.querySelector('#iv-search');n.focus();n.setSelectionRange(pos,pos)});
      const f=root.querySelector('#iv-filter');if(f)f.addEventListener('change',()=>{filter=f.value;draw()});
      const v=root.querySelector('#iv-variant');if(v)v.addEventListener('change',()=>{activeVariant=v.value;query='';filter='all';draw()});
    }
    async function start(){
      root.innerHTML='<p class="stare incarca" role="status">Se încarcă materialele de pregătire…</p>';
      try{[core,vars]=await Promise.all([incarcaCore(),incarcaVariante()]);if(!viu)return;shell()}
      catch(e){if(!viu)return;root.innerHTML='<div class="eroare"><p>Materialele pentru interviu nu au putut fi încărcate: '+esc(e.message)+'</p><button type="button" class="btn pri" id="iv-retry">Reîncearcă</button></div>';root.querySelector('#iv-retry').addEventListener('click',()=>{datePromise=null;variantaPromise=null;start()})}
    }
    start();
    return{destroy(){viu=false}};
  }
  const SECTIUNI={
    interviu:{titlu:'Interviu',randare:randareInterviu},
    grile:{titlu:'Grile probă scrisă',fisier:'data/grile.json'},
    sinteza:{titlu:'Sinteză probă scrisă',sub:'Întrebări deschise',fisier:'data/sinteza.json'},
    spete:{titlu:'Spețe probă scrisă',fisier:'data/spete.json'}
  };
  const randeaza=el=>'<article class="card-simplu"><h2>'+esc(el.titlu||'')+'</h2>'+(el.sursa?'<p class="modul-sursa">'+esc(el.sursa)+'</p>':'')+String(el.text||'').split(/\n{2,}/).map(p=>'<p>'+esc(p).replace(/\n/g,'<br>')+'</p>').join('')+'</article>';
  function randare(cont,P,sub,id){
    const S=SECTIUNI[id];let viu=true,elemente=[],query='';
    if(S.randare)return S.randare(cont,P,sub);
    async function porneste(){
      cont.innerHTML='<section class="pagina modul-proba"><h1 tabindex="-1">'+esc(S.titlu)+'</h1>'+(S.sub?'<p class="subtitlu">'+esc(S.sub)+'</p>':'')+'<p class="stare incarca" role="status">Se încarcă…</p></section>';
      let j;try{j=await CJ.Surse.json(S.fisier)}catch(e){if(viu)U.eroare(cont,'Conținutul nu a putut fi încărcat: '+e.message,porneste);return}
      if(!viu)return;
      elemente=j&&Array.isArray(j.elemente)?j.elemente:[];
      const root=cont.querySelector('.modul-proba');
      root.querySelector('.stare').outerHTML='<p class="subtitlu">'+elemente.length+' materiale disponibile. Folosește căutarea pentru a filtra după termen, articol sau subiect.</p><label class="modul-cautare">Caută în materiale<input id="mod-q" type="search" placeholder="Ex.: art. 174, prescripție, competență…" autocomplete="off"></label><p class="mic" id="mod-count" aria-live="polite"></p><div id="mod-list"></div>';
      const q=root.querySelector('#mod-q');
      const draw=()=>{
        const term=U.foldFast(query.trim());
        const filtered=elemente.filter(x=>!term||U.foldFast([x.titlu,x.text,x.sursa].join(' ')).includes(term));
        root.querySelector('#mod-count').textContent=filtered.length+' din '+elemente.length+' materiale afișate';
        root.querySelector('#mod-list').innerHTML=filtered.length?filtered.map(randeaza).join(''):U.goala('Niciun rezultat','Modifică termenul de căutare.');
      };
      q.addEventListener('input',()=>{query=q.value;draw()});
      draw();
    }
    porneste();return{destroy(){viu=false}};
  }
  CJ.Sectiuni={randare,SECTIUNI};
})();