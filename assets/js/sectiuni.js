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
    grile:{titlu:'Grile probă scrisă',fisier:'data/grile.json',tip:'Grilă'},
    sinteza:{titlu:'Sinteză probă scrisă',sub:'Întrebări deschise',fisier:'data/sinteza.json',tip:'Deschis'},
    spete:{titlu:'Spețe probă scrisă',fisier:'data/spete.json',tip:'Speță'},
    simulare:{titlu:'Simulare probă scrisă',randare:randareSimulator}
  };
  const br=s=>esc(String(s||'')).replace(/\n/g,'<br>');
  const puncte=n=>n==null?'punctaj nespecificat':Number(n).toLocaleString('ro-RO',{maximumFractionDigits:2})+' p.';
  function cardBanca(x,tip){
    const meta='<div class="banca-meta"><span>'+esc(x.contest)+'</span><span>'+esc(x.label)+'</span><span>'+puncte(x.points)+'</span></div>';
    const opts=tip==='Grilă'&&x.options?.length?'<div class="banca-options">'+x.options.map(o=>'<div class="banca-option"><strong>'+o.key.toUpperCase()+')</strong> '+br(o.text)+'</div>').join('')+'</div>':'';
    const noChoices=tip==='Grilă'&&!x.options?.length?'<p class="mic">Documentul-sursă conține răspunsul corect, dar nu include variantele greșite; exersează itemul ca răspuns scurt.</p>':'';
    const details='<details class="banca-answer"><summary>Arată răspunsul din barem</summary><div>'+br(x.answer||'Baremul nu conține un răspuns în extrasul disponibil.')+'</div>'+(x.correct?'<p class="mic">Variantă indicată în barem: '+x.correct.toUpperCase()+'</p>':'')+'</details>';
    return '<article class="card-simplu banca-card"><h2>'+esc(x.label||'Subiect')+'</h2>'+meta+'<div class="banca-prompt">'+br(x.prompt)+'</div>'+(x.nota?'<p class="banca-nota-item">'+br(x.nota)+'</p>':'')+opts+noChoices+details+'</article>';
  }
  function randareBanca(cont,id){
    const S=SECTIUNI[id];let viu=true,elemente=[],query='';
    async function load(){
      cont.innerHTML='<section class="pagina modul-proba"><h1 tabindex="-1">'+esc(S.titlu)+'</h1>'+(S.sub?'<p class="subtitlu">'+esc(S.sub)+'</p>':'')+'<p class="stare incarca" role="status">Se încarcă toate materialele…</p></section>';
      try{
        const [j,v]=await Promise.all([CJ.Surse.json(S.fisier),CJ.Surse.json('data/variante.json')]);if(!viu)return;elemente=Array.isArray(j.elemente)?j.elemente:[];const nrVariante=Array.isArray(v.variante)?v.variante.length:0;
        const root=cont.querySelector('.modul-proba');
        root.querySelector('.stare').outerHTML='<p class="subtitlu">'+elemente.length+' materiale în banca de pregătire, organizate în '+nrVariante+' variante și seturi. Răspunsurile sunt ascunse până când alegi să deschizi baremul.</p><label class="modul-cautare">Caută după enunț, articol sau concurs<input id="mod-q" type="search" placeholder="Ex.: art. 174, prescripție, competență…" autocomplete="off"></label><p class="mic" id="mod-count" aria-live="polite"></p><div id="mod-list"></div><p class="banca-nota">Materiale istorice extrase din bareme. Răspunsurile nu sunt certificate ca fiind conforme cu forma actuală a legislației.</p>';
        const q=root.querySelector('#mod-q');
        const draw=()=>{
          const term=U.foldFast(query.trim());
          const filtered=elemente.filter(x=>!term||U.foldFast([x.label,x.prompt,x.answer,x.contest,x.acts,x.articles].join(' ')).includes(term));
          root.querySelector('#mod-count').textContent=filtered.length+' din '+elemente.length+' subiecte afișate';
          root.querySelector('#mod-list').innerHTML=filtered.length?filtered.map(x=>cardBanca(x,S.tip)).join(''):U.goala('Niciun rezultat','Modifică termenul de căutare.');
        };
        q.addEventListener('input',()=>{query=q.value;draw()});draw();
      }catch(e){if(viu)U.eroare(cont,'Materialele nu au putut fi încărcate: '+e.message,load)}
    }
    load();return{destroy(){viu=false}};
  }
  function randareSimulator(cont){
    let viu=true,timer=null,variants=[],all={},session=null,selected='v11';
    const KEY='cj_exam_session';
    const read=()=>{try{const x=JSON.parse(localStorage.getItem(KEY)||'null');return x&&typeof x==='object'?x:null}catch(e){return null}};
    const save=()=>{try{if(session)localStorage.setItem(KEY,JSON.stringify(session))}catch(e){}};
    const clear=()=>{try{localStorage.removeItem(KEY)}catch(e){}};
    const fmtTime=ms=>{const s=Math.max(0,Math.floor(ms/1000));return String(Math.floor(s/3600)).padStart(2,'0')+':'+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
    const itemList=()=>{const v=variants.find(x=>x.id===session.variantId);return v?v.itemIds.map(id=>all[id]).filter(Boolean):[]};
    function stats(){
      const items=itemList();let auto=0,manual=0,manualMax=0,manualDone=true,answered=0,by={Grilă:{score:0,max:0},Deschis:{score:0,max:0},Speță:{score:0,max:0}};
      for(const x of items){
        const known=x.points!==null&&Number.isFinite(Number(x.points)),p=known?Number(x.points):0;
        by[x.type].max+=p;
        if(x.type==='Grilă'&&x.annulled){auto+=p;by[x.type].score+=p;answered++;}
        else if(x.type==='Grilă'&&x.correct){const ok=session.answers[x.id]===x.correct;const val=ok?p:0;auto+=val;by[x.type].score+=val;if(session.answers[x.id])answered++;}
        else{
          if(known){
            manualMax+=p;
            const val=session.scores&&session.scores[x.id]!==undefined&&session.scores[x.id]!==''?Number(session.scores[x.id]):null;
            if(val===null||!Number.isFinite(val)){manualDone=false;}else{const awarded=Math.max(0,Math.min(p,val));manual+=awarded;by[x.type].score+=awarded;}
          }
          if(session.answers[x.id]&&String(session.answers[x.id]).trim())answered++;
        }
      }
      const bonus=Number(variants.find(x=>x.id===session.variantId)?.punctajDinOficiu)||0;
      const max=bonus+items.reduce((a,x)=>a+(Number(x.points)||0),0);
      return{items,auto,manual,manualMax,manualDone,answered,by,bonus,max,total:bonus+auto+manual};
    }
    function resultHTML(){
      const s=stats(),v=variants.find(x=>x.id===session.variantId),score=s.total;
      const total=v&&v.punctajComplet?(s.manualDone?score.toFixed(2)+' / '+s.max.toFixed(2):score.toFixed(2)+' + autoevaluare necompletată / '+s.max.toFixed(2)):'Nota finală nu poate fi calculată: baremul-sursă nu precizează punctajele tuturor subiectelor.';
      return '<section class="sim-result" id="sim-result"><h2>Rezultatul simulării</h2><p class="sim-total">'+total+'</p><p>Din oficiu: '+s.bonus.toFixed(2)+' · Grile (automat/manual): '+s.by.Grilă.score.toFixed(2)+' / '+s.by.Grilă.max.toFixed(2)+' · Întrebări deschise autoevaluate: '+s.by.Deschis.score.toFixed(2)+' / '+s.by.Deschis.max.toFixed(2)+' · Spețe autoevaluate: '+s.by.Speță.score.toFixed(2)+' / '+s.by.Speță.max.toFixed(2)+'</p><p class="mic">'+(v&&v.punctajComplet?(s.manualDone?'Punctajul final include autoevaluarea introdusă de candidat.':'Completează punctajul de autoevaluare pentru toate răspunsurile deschise și spețe pentru a obține nota finală.'):'Punctajul parțial afișat nu reprezintă o notă finală și nu trebuie comparat cu baremul de 10 puncte.')+'</p></section>';
    }
    function renderSetup(){
      if(timer){clearInterval(timer);timer=null;}
      const v=variants.find(x=>x.id===selected)||variants.find(x=>x.id==='v11')||variants[0];
      cont.innerHTML='<section class="pagina simulator"><p class="eyebrow">PROBA SCRISĂ · OFIȚER CONSILIER JURIDIC</p><h1 tabindex="-1">Simulare probă scrisă</h1><p class="subtitlu">Alege o variantă istorică și rezolvă toate subiectele în ordinea originală. Răspunsurile din barem rămân ascunse până la predare.</p><div class="sim-setup"><label>Varianta de concurs<select id="sim-variant">'+variants.map(x=>'<option value="'+esc(x.id)+'" '+(x.id===v.id?'selected':'')+'>'+esc(x.titlu)+' · '+x.itemIds.length+' subiecte</option>').join('')+'</select></label><div class="sim-summary"><p><strong>'+esc(v.titlu)+'</strong></p><p>'+v.counts.Grilă+' grile · '+v.counts.Deschis+' întrebări deschise · '+v.counts.Speță+' spețe</p><p>Punctaj subiecte: '+(v.punctajComplet?Number(v.punctajSubiecte).toFixed(2)+' p.':'nedisponibil în matricea sursă')+' · Punct din oficiu: '+v.punctajDinOficiu+' · Timp setat: '+v.durataMinute+' minute</p>'+(v.nota?'<p class="sim-warning">'+esc(v.nota)+'</p>':'')+'<p class="mic">Cronometrul de 180 de minute este setarea simulatorului. Verifică durata și regulile din anunțul variantei originale.</p></div><button type="button" class="btn pri" id="sim-start">Începe simularea</button></div><div class="sim-instructions"><h2>Cum se calculează rezultatul</h2><ul><li>Grilele cu răspuns în barem se corectează automat.</li><li>Întrebările deschise și spețele se autoevaluează după afișarea baremului; platforma nu pretinde că poate acorda automat punctaj juridic unui text liber.</li><li>Se acordă punctajul din oficiu configurat pentru variantă.</li><li>Răspunsurile și timpul rămas se salvează local în browser.</li></ul></div></section>';
      cont.querySelector('#sim-variant').addEventListener('change',e=>{selected=e.target.value;renderSetup()});
      cont.querySelector('#sim-start').addEventListener('click',()=>{
        const chosen=variants.find(x=>x.id===selected);if(!chosen)return;
        session={variantId:chosen.id,startedAt:Date.now(),expiresAt:Date.now()+chosen.durataMinute*60000,submitted:false,answers:{},scores:{}};
        save();renderExam();
      });
    }
    function questionHTML(x,n){
      const disabled=session.submitted?'disabled':'';
      const p=Number(x.points)||0;
      let body='';
      if(x.type==='Grilă'&&x.options?.length){
        body=x.options.map(o=>'<label class="sim-option"><input type="radio" name="'+esc(x.id)+'" value="'+esc(o.key)+'" '+(session.answers[x.id]===o.key?'checked':'')+' '+disabled+'><span><strong>'+o.key.toUpperCase()+')</strong> '+br(o.text)+'</span></label>').join('');
        if(session.submitted){
          if(x.annulled)body+='<p class="sim-feedback">Item anulat în baremul-sursă: punctaj acordat tuturor candidaților.</p>';
          else if(x.correct)body+='<p class="sim-feedback">'+(session.answers[x.id]===x.correct?'Răspuns corect':'Răspuns incorect')+'. Răspuns indicat în barem: '+x.correct.toUpperCase()+'.</p>';
          else body+='<label class="sim-score">Autoevaluează punctajul pentru acest item<input type="number" min="0" max="'+p+'" step="0.05" value="'+esc(session.scores[x.id]??'')+'" data-score="'+esc(x.id)+'"></label>';
        }
      }else{
        body='<label class="sim-answer-label">Răspunsul tău<textarea rows="'+(x.type==='Speță'?8:5)+'" data-answer="'+esc(x.id)+'" '+(session.submitted?'readonly':'')+' placeholder="Redactează răspunsul aici…">'+esc(session.answers[x.id]||'')+'</textarea></label>';
        if(session.submitted){
          body+='<details class="sim-model"><summary>Deschide răspunsul din barem</summary><div>'+br(x.answer||'Baremul nu este disponibil în extrasul sursă.')+'</div></details>';
          if(x.points!==null)body+='<label class="sim-score">Punctaj autoevaluat (maximum '+p.toFixed(2)+' p.)<input type="number" min="0" max="'+p+'" step="0.05" value="'+esc(session.scores[x.id]??'')+'" data-score="'+esc(x.id)+'"></label>';
          else body+='<p class="sim-warning">Punctajul individual nu este disponibil în sursa extrasă. Răspunsul se poate compara cu baremul, fără calcularea notei.</p>';
        }
      }
      const typeLabel=x.type==='Grilă'&&!x.options?.length?'Grilă · răspuns scurt':x.type;
      if(x.nota)body='<p class="sim-warning">'+br(x.nota)+'</p>'+body;
      return '<article class="sim-question" id="q-'+esc(x.id)+'"><header><span>'+esc(x.label)+'</span><span>'+esc(typeLabel)+' · '+(x.points===null?'punctaj nedisponibil':p.toFixed(2)+' p.')+'</span></header><div class="sim-prompt">'+br(x.prompt)+'</div><div class="sim-body">'+body+'</div></article>';
    }
    function renderExam(){
      const v=variants.find(x=>x.id===session.variantId),items=itemList();
      cont.innerHTML='<section class="pagina simulator"><header class="sim-head"><div><p class="eyebrow">'+esc(v.titlu)+'</p><h1 tabindex="-1">Simulare probă scrisă</h1><p class="subtitlu">'+items.length+' subiecte · '+v.counts.Grilă+' grile · '+v.counts.Deschis+' întrebări deschise · '+v.counts.Speță+' spețe</p></div><div class="sim-clock"><span>Timp rămas</span><strong id="sim-clock">--:--:--</strong></div></header>'+(session.submitted?'<p class="sim-status">Lucrarea a fost predată. Completează autoevaluarea pentru întrebările deschise și spețe.</p>':'<p class="sim-status">Răspunsurile se salvează automat în acest browser. Poți naviga între subiecte și reveni asupra lor înainte de predare.</p>')+'<div class="sim-progress" id="sim-progress"></div><div class="sim-questions">'+items.map(questionHTML).join('')+'</div>'+(session.submitted?resultHTML():'<div class="sim-actions"><button type="button" class="btn pri" id="sim-submit">Predă lucrarea</button><button type="button" class="btn" id="sim-abandon">Abandonează simularea</button></div>')+(session.submitted?'<div class="sim-actions"><button type="button" class="btn pri" id="sim-new">Începe altă simulare</button></div>':'')+'</section>';
      const progress=()=>{const s=stats();const total=items.length;cont.querySelector('#sim-progress').textContent='Subiecte completate: '+s.answered+' / '+total;};
      const updateResult=()=>{const old=cont.querySelector('#sim-result');if(old)old.outerHTML=resultHTML();};
      cont.querySelectorAll('input[type="radio"]').forEach(el=>el.addEventListener('change',()=>{session.answers[el.name]=el.value;save();progress()}));
      cont.querySelectorAll('textarea[data-answer]').forEach(el=>el.addEventListener('input',()=>{session.answers[el.dataset.answer]=el.value;save();progress()}));
      cont.querySelectorAll('input[data-score]').forEach(el=>el.addEventListener('input',()=>{session.scores[el.dataset.score]=el.value;save();updateResult()}));
      if(!session.submitted){
        cont.querySelector('#sim-submit').addEventListener('click',()=>submit(false));
        cont.querySelector('#sim-abandon').addEventListener('click',()=>{if(confirm('Abandonezi simularea și ștergi răspunsurile salvate?')){clear();session=null;renderSetup()}});
      }else cont.querySelector('#sim-new').addEventListener('click',()=>{clear();session=null;renderSetup()});
      progress();
      if(!session.submitted)startClock();
      else{const clock=cont.querySelector('#sim-clock');if(clock)clock.textContent='Predată';}
      if(session.submitted)updateResult();
    }
    function startClock(){
      if(timer)clearInterval(timer);
      const tick=()=>{if(!viu||!session||session.submitted)return;const left=session.expiresAt-Date.now();const el=cont.querySelector('#sim-clock');if(el)el.textContent=fmtTime(left);if(left<=0)submit(true);};
      tick();if(!session.submitted)timer=setInterval(tick,1000);
    }
    function submit(auto){
      if(!session||session.submitted)return;
      const s=stats(),missing=s.items.filter(x=>x.type==='Grilă'?(!x.annulled&&!session.answers[x.id]):(!session.answers[x.id]||!String(session.answers[x.id]).trim())).length;
      if(!auto&&!confirm('Predai lucrarea? Subiecte fără răspuns: '+missing+'. După predare nu vei mai putea modifica răspunsurile.'))return;
      session.submitted=true;session.submittedAt=Date.now();session.autoSubmitted=!!auto;save();
      if(timer){clearInterval(timer);timer=null;}renderExam();
    }
    async function load(){
      cont.innerHTML='<section class="pagina simulator"><h1 tabindex="-1">Simulare probă scrisă</h1><p class="stare incarca" role="status">Se încarcă banca de subiecte…</p></section>';
      try{
        const [v,g,s,p]=await Promise.all([CJ.Surse.json('data/variante.json'),CJ.Surse.json('data/grile.json'),CJ.Surse.json('data/sinteza.json'),CJ.Surse.json('data/spete.json')]);
        if(!viu)return;variants=Array.isArray(v.variante)?v.variante:[];[g,s,p].forEach(j=>(j.elemente||[]).forEach(x=>{all[x.id]=x;}));
        selected=variants.find(x=>x.id==='v11')?'v11':variants[0]?.id||'';
        const saved=read();
        if(saved&&variants.some(x=>x.id===saved.variantId)&&saved.answers&&saved.scores&&Number.isFinite(saved.expiresAt)){session=saved;renderExam();}
        else renderSetup();
      }catch(e){if(viu)U.eroare(cont,'Simulatorul nu a putut încărca banca de subiecte: '+e.message,load)}
    }
    load();
    return{destroy(){viu=false;if(timer){clearInterval(timer);timer=null;}}};
  }
  function randare(cont,P,sub,id){
    const S=SECTIUNI[id];
    if(S.randare)return S.randare(cont,P,sub);
    if(id==='grile'||id==='sinteza'||id==='spete')return randareBanca(cont,id);
    return randareBanca(cont,id);
  }
  CJ.Sectiuni={randare,SECTIUNI};

})();