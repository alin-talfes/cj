/* Cititor de documente: cuprins, căutare în act, salt la articol, marcaje, notițe, evidențieri, progres */
(function(){
  const CJ=window.CJ,U=CJ.U,S=CJ.S,esc=U.esc;
  const CULORI=['galben','verde','albastru','roz'];
  function deschide(cont,o){
    const id=o.id,P=o.params||{},ctx={blocks:[],art:new Map(),toc:[],ff:null,grupe:[],cur:-1,range:null,hl:null,activ:null,dead:false};
    const cleanup=[];
    cont.innerHTML=`<div class="cit">
      <div class="cit-head">${o.inapoi?`<a class="legatura" href="#${esc(o.inapoi.href)}">← ${esc(o.inapoi.text)}</a>`:''}
        <h1 tabindex="-1">${esc(o.titlu)}</h1>${o.subtitlu?`<p class="subtitlu">${esc(o.subtitlu)}</p>`:''}
        <div class="cit-act"><label class="chk"><input type="checkbox" id="c-parcurs"> Parcurs</label>
        <button type="button" class="btn" id="c-cont" hidden>Continuă de unde ai rămas</button></div></div>
      <div class="cit-bars"><div class="cit-tools">
        <button type="button" class="btn" id="c-toc" aria-expanded="false" aria-controls="c-side">Cuprins și studiu</button>
        <span class="grup" role="group" aria-label="Dimensiune text"><button type="button" class="btn" id="c-fm" aria-label="Micșorează textul">A−</button><button type="button" class="btn" id="c-fp" aria-label="Mărește textul">A+</button></span>
        <button type="button" class="btn find-toggle" id="c-ft" aria-expanded="false" aria-controls="c-find">Căutare</button></div>
        <div class="cit-find" id="c-find">
          <form id="c-q" role="search" aria-label="Caută în acest act"><input type="search" id="c-qi" placeholder="Caută în act…" aria-label="Caută în act" autocomplete="off"><span id="c-cnt" class="cnt" aria-live="polite"></span><button type="button" class="btn ic" id="c-pv" aria-label="Rezultatul anterior">▲</button><button type="submit" class="btn ic" id="c-nx" aria-label="Rezultatul următor">▼</button></form>
          <form id="c-g" aria-label="Mergi la articol"><input type="text" id="c-gi" inputmode="text" placeholder="Mergi la articolul…" aria-label="Mergi la articolul" autocomplete="off"><button type="submit" class="btn">Mergi</button><span id="c-gm" class="cnt" aria-live="polite"></span></form>
        </div></div>
      <div class="cit-body"><aside class="cit-side" id="c-side" aria-label="Cuprins și studiu"><div class="tabs" role="tablist">
          <button role="tab" id="t-toc" aria-selected="true" aria-controls="p-toc" type="button">Cuprins</button><button role="tab" id="t-mk" aria-selected="false" aria-controls="p-mk" type="button">Marcaje</button><button role="tab" id="t-nt" aria-selected="false" aria-controls="p-nt" type="button">Notițe</button>
          <button type="button" class="btn ic inchide" id="c-sx" aria-label="Închide panoul">✕</button></div>
          <div role="tabpanel" id="p-toc" aria-labelledby="t-toc"><input type="search" id="c-tf" placeholder="Filtrează cuprinsul…" aria-label="Filtrează cuprinsul"><ul class="toc" id="c-tl"></ul></div>
          <div role="tabpanel" id="p-mk" aria-labelledby="t-mk" hidden></div><div role="tabpanel" id="p-nt" aria-labelledby="t-nt" hidden></div></aside>
        <div class="scrim" id="c-scrim"></div>
        <div class="cit-col"><div id="c-stare" class="stare" role="status"></div><article class="cit-doc" id="c-doc" lang="ro"></article></div></div>
      <button type="button" class="sus" id="c-sus" aria-label="Înapoi sus" hidden>↑</button>
      <div class="selbar" id="c-sel" role="toolbar" aria-label="Acțiuni pentru textul selectat" hidden>
        ${CULORI.map((c,k)=>`<button type="button" class="sw hl-${k}" data-c="${k}" aria-label="Evidențiază ${c}"></button>`).join('')}
        <button type="button" class="btn" data-a="del" hidden>Elimină evidențierea</button><button type="button" class="btn" data-a="bm">Marcaj</button><button type="button" class="btn" data-a="nt">Notiță</button><button type="button" class="btn ic" data-a="x" aria-label="Închide">✕</button></div>
      <dialog class="dlg" id="c-dlg"><form method="dialog"><h2 id="d-t">Notiță</h2><p id="d-e" class="mic"></p><textarea id="d-ta" rows="6" aria-label="Textul notiței"></textarea>
        <div class="rand"><button class="btn pri" value="ok">Salvează</button><button class="btn" value="del" id="d-del">Șterge</button><button class="btn" value="x" formnovalidate>Anulează</button></div></form></dialog></div>`;
    const $=s=>cont.querySelector(s),doc=$('#c-doc'),stare=$('#c-stare'),bars=$('.cit-bars'),dlg=$('#c-dlg');
    const on=(t,e,f,op)=>{t.addEventListener(e,f,op);cleanup.push(()=>t.removeEventListener(e,f,op))};
    const ro=new ResizeObserver(()=>{const c=$('.cit');if(c&&!ctx.dead)c.style.setProperty('--bars-h',bars.offsetHeight+'px')});ro.observe(bars);cleanup.push(()=>ro.disconnect());
    const D=()=>S.d(),lista=k=>{const v=D()[k][id];return Array.isArray(v)?v:(D()[k][id]=[])};
    const et=i=>{const t=ctx.blocks[i].textContent.replace(/\s+/g,' ').trim();return t.length>90?t.slice(0,87)+'…':t};

    /* ---------- încărcare ---------- */
    async function incarca(){
      stare.textContent='Se încarcă documentul…';stare.className='stare incarca';doc.innerHTML='';
      let html;
      try{html=await CJ.Surse.html(id)}catch(e){if(ctx.dead)return;stare.className='stare';U.eroare(stare,'Nu s-a putut încărca documentul: '+e.message,incarca);return}
      if(ctx.dead)return;
      stare.textContent='';stare.className='stare';doc.innerHTML=html;
      const r=U.annotate(doc);Object.assign(ctx,r);
      ctx.art.forEach(b=>{b.insertAdjacentHTML('beforeend','<button type="button" class="ab bm" data-x="bm" aria-label="Marcaj"></button><button type="button" class="ab nt" data-x="nt" aria-label="Notiță"></button>')});
      aplicaHl();randToc();randMk();randNt();refresh();stareContinuare();
      const m=CJ.Surse.mesaje[id];if(m&&m.length)console.info('Avertismente conversie „'+o.titlu+'”:',m);
      if(P.q){$('#c-qi').value=P.q;cauta(P.q,P.b!=null?+P.b:null);$('#c-find').classList.add('open')}
      if(P.b!=null&&ctx.blocks[+P.b])mergi(+P.b,true);
      else if(P.a){gotoArt(P.a)}
      else window.scrollTo(0,0);
    }
    function mergi(i,flash){const b=ctx.blocks[i];if(!b)return;b.scrollIntoView({block:'start'});if(flash){b.classList.add('flash');setTimeout(()=>b.classList.remove('flash'),2200)}}

    /* ---------- cuprins ---------- */
    function randToc(f){
      const q=U.foldFast(f||'');const l=ctx.toc.filter(x=>!q||U.foldFast(x.t).includes(q));
      $('#c-tl').innerHTML=l.length?l.map(x=>`<li class="n${x.niv}"><a href="#" data-i="${x.i}">${esc(x.t)}</a></li>`).join(''):`<li class="gol">${ctx.toc.length?'Niciun rezultat.':'Documentul nu conține titluri structurale (capitole, secțiuni). Folosește „Mergi la articolul…”.'}</li>`;
    }
    on($('#c-tl'),'click',e=>{const a=e.target.closest('a[data-i]');if(!a)return;e.preventDefault();mergi(+a.dataset.i,true);inchideSide()});
    on($('#c-tf'),'input',U.debounce(e=>randToc(e.target.value),150));
    const side=$('#c-side'),mobil=()=>matchMedia('(max-width:899px)').matches;
    function deschideSide(){side.classList.add('open');$('#c-scrim').classList.add('open');$('#c-toc').setAttribute('aria-expanded','true');if(mobil())$('#t-toc').focus()}
    function inchideSide(){side.classList.remove('open');$('#c-scrim').classList.remove('open');$('#c-toc').setAttribute('aria-expanded','false')}
    on($('#c-toc'),'click',()=>{if(mobil())side.classList.contains('open')?inchideSide():deschideSide();else{const c=$('.cit-body').classList.toggle('fara-side');$('#c-toc').setAttribute('aria-expanded',String(!c))}});
    $('#c-toc').setAttribute('aria-expanded',String(!mobil()));
    on($('#c-sx'),'click',()=>{inchideSide();$('#c-toc').focus()});on($('#c-scrim'),'click',inchideSide);
    on(document,'keydown',e=>{if(e.key==='Escape'){if(side.classList.contains('open'))inchideSide();else ascunde(true)}});
    cont.querySelectorAll('[role=tab]').forEach(t=>on(t,'click',()=>{cont.querySelectorAll('[role=tab]').forEach(x=>{const s=x===t;x.setAttribute('aria-selected',s);cont.querySelector('#'+x.getAttribute('aria-controls')).hidden=!s})}));
    on($('.tabs'),'keydown',e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;const T=[...cont.querySelectorAll('[role=tab]')],k=T.indexOf(document.activeElement);if(k<0)return;const n=T[(k+(e.key==='ArrowRight'?1:T.length-1))%T.length];n.focus();n.click()});

    /* ---------- dimensiune text, căutare, salt la articol ---------- */
    on($('#c-fm'),'click',()=>S.setFs(S.fs()-1));on($('#c-fp'),'click',()=>S.setFs(S.fs()+1));
    on($('#c-ft'),'click',()=>{const f=$('#c-find'),d=f.classList.toggle('open');$('#c-ft').setAttribute('aria-expanded',d);if(d)$('#c-qi').focus()});
    const cnt=$('#c-cnt');
    function curata(){U.unwrap(doc,'mark.sr');ctx.grupe=[];ctx.cur=-1;cnt.textContent=''}
    function cauta(q,preferat){
      curata();const t=U.parseQuery(q);if(!t.length)return;
      if(!ctx.ff)ctx.ff=ctx.blocks.map(b=>U.foldFast(b.textContent));
      let n=0,trunchiat=false,pref=-1;
      for(let i=0;i<ctx.blocks.length&&!trunchiat;i++){
        if(!t.every(x=>ctx.ff[i].includes(x)))continue;
        const rs=U.ranges(ctx.blocks[i].textContent,t);
        for(const[a,b]of rs){const els=U.wrap(ctx.blocks[i],a,b,'sr',{'data-m':n});ctx.grupe[n]=els;if(preferat===i&&pref<0)pref=n;if(++n>=3000){trunchiat=true;break}}
      }
      if(!n){cnt.textContent='0 rezultate';return}
      ctx.trunc=trunchiat;sari(pref>=0?pref:0);
    }
    function sari(k){
      const n=ctx.grupe.length;if(!n)return;
      if(ctx.cur>=0&&ctx.grupe[ctx.cur])ctx.grupe[ctx.cur].forEach(e=>e.classList.remove('cur'));
      ctx.cur=(k+n)%n;ctx.grupe[ctx.cur].forEach(e=>e.classList.add('cur'));
      ctx.grupe[ctx.cur][0].scrollIntoView({block:'center'});
      cnt.textContent=(ctx.cur+1)+' din '+n+(ctx.trunc?'+':'');
    }
    on($('#c-q'),'submit',e=>{e.preventDefault();const v=$('#c-qi').value;if(ctx.lastQ!==v||!ctx.grupe.length){ctx.lastQ=v;cauta(v)}else sari(ctx.cur+1)});
    on($('#c-pv'),'click',()=>{if(ctx.grupe.length)sari(ctx.cur-1)});
    on($('#c-qi'),'input',U.debounce(e=>{ctx.lastQ=e.target.value;if(e.target.value.trim().length<2)curata();else cauta(e.target.value)},350));
    on($('#c-qi'),'keydown',e=>{if(e.key==='Enter'&&e.shiftKey){e.preventDefault();if(ctx.grupe.length)sari(ctx.cur-1)}});
    function gotoArt(txt){
      const m=/(\d+)\s*(?:[\^_\-.\s]\s*(\d+))?/.exec(String(txt).replace(/art(?:icolul|\.)?/ig,'').replace(/(\d)\.(?=\d{3}\b)/g,'$1'));const gm=$('#c-gm');
      if(!m){gm.textContent='Introdu numărul articolului.';return false}
      const k=m[2]?m[1]+'-'+m[2]:m[1],b=ctx.art.get(k);
      if(!b){gm.textContent='Articolul '+(m[2]?m[1]+'^'+m[2]:m[1])+' nu a fost găsit în acest act.';return false}
      gm.textContent='';b.scrollIntoView({block:'start'});b.classList.add('flash');setTimeout(()=>b.classList.remove('flash'),2200);return true;
    }
    on($('#c-g'),'submit',e=>{e.preventDefault();gotoArt($('#c-gi').value)});

    /* ---------- progres și poziție ---------- */
    const chk=$('#c-parcurs');chk.checked=!!D().parcurs[id];
    on(chk,'change',()=>{if(chk.checked)D().parcurs[id]=true;else delete D().parcurs[id];S.save()});
    function stareContinuare(){const p=D().pozitie[id],b=$('#c-cont');b.hidden=!(p&&p.b>3&&ctx.blocks[p.b])}
    on($('#c-cont'),'click',()=>{const p=D().pozitie[id];if(p)mergi(p.b,true)});
    const salveazaPoz=U.throttle(()=>{
      if(ctx.dead)return;
      const sus=window.scrollY>400;$('#c-sus').hidden=!sus;
      if(!ctx.blocks.length)return;
      const r=doc.getBoundingClientRect(),y=bars.getBoundingClientRect().bottom+8;
      if(r.top>y||r.bottom<y)return;
      const e=document.elementFromPoint(Math.min(Math.max(r.left+r.width/2,0),innerWidth-1),y),b=e&&e.closest('[data-i]');
      if(b&&+b.dataset.i>0){D().pozitie[id]={b:+b.dataset.i,ts:Date.now()};S.save()}
    },600);
    on(window,'scroll',salveazaPoz,{passive:true});
    on($('#c-sus'),'click',()=>{window.scrollTo({top:0});$('.cit-head h1').focus({preventScroll:true})});

    /* ---------- marcaje și notițe ---------- */
    function refresh(){
      cont.querySelectorAll('.marcat,.cunota').forEach(e=>e.classList.remove('marcat','cunota'));
      lista('marcaje').forEach(m=>{const b=ctx.blocks[m.b];if(b)b.classList.add('marcat')});
      lista('note').forEach(m=>{const b=ctx.blocks[m.b];if(b)b.classList.add('cunota')});
      ctx.art.forEach(b=>{b.querySelector('.bm').setAttribute('aria-pressed',b.classList.contains('marcat'));b.querySelector('.nt').setAttribute('aria-pressed',b.classList.contains('cunota'))});
      randMk();randNt();
    }
    function marcaj(i){const l=lista('marcaje'),k=l.findIndex(x=>x.b===i);if(k>=0)l.splice(k,1);else l.push({b:i,t:et(i),ts:Date.now()});S.save();refresh();U.toast(k>=0?'Marcaj șters.':'Marcaj adăugat.',1800)}
    function randMk(){
      const l=lista('marcaje').slice().sort((a,b)=>a.b-b.b);
      $('#p-mk').innerHTML=l.length?`<ul class="lst">${l.map(m=>`<li><a href="#" data-i="${m.b}">${esc(m.t)}</a><button type="button" class="btn ic" data-del="${m.b}" aria-label="Șterge marcajul">✕</button></li>`).join('')}</ul>`:'<p class="mic">Niciun marcaj în acest act. Apasă ☆ lângă un articol sau selectează text și alege „Marcaj”.</p>';
    }
    on($('#p-mk'),'click',e=>{const a=e.target.closest('a[data-i]'),d=e.target.closest('[data-del]');if(a){e.preventDefault();mergi(+a.dataset.i,true);inchideSide()}if(d)marcaj(+d.dataset.del)});
    function randNt(){
      const l=lista('note').slice().sort((a,b)=>a.b-b.b);
      $('#p-nt').innerHTML=`<label for="c-na" class="eti">Notiță despre întregul act</label><textarea id="c-na" rows="4">${esc(D().notaAct[id]||'')}</textarea>`+(l.length?`<ul class="lst">${l.map(m=>`<li><div><a href="#" data-i="${m.b}">${esc(m.l||'')}</a><p class="nota">${esc(m.t)}</p></div><button type="button" class="btn ic" data-ed="${m.b}" aria-label="Editează notița">✎</button></li>`).join('')}</ul>`:'<p class="mic">Nicio notiță pe articole sau paragrafe.</p>');
    }
    on($('#p-nt'),'click',e=>{const a=e.target.closest('a[data-i]'),d=e.target.closest('[data-ed]');if(a){e.preventDefault();mergi(+a.dataset.i,true);inchideSide()}if(d)notita(+d.dataset.ed)});
    on($('#p-nt'),'input',U.debounce(e=>{if(e.target.id!=='c-na')return;if(e.target.value.trim())D().notaAct[id]=e.target.value;else delete D().notaAct[id];S.save()},500));
    function notita(i){
      const l=lista('note'),ex=l.find(x=>x.b===i);
      $('#d-t').textContent=ex?'Editează notița':'Notiță nouă';$('#d-e').textContent=et(i);$('#d-ta').value=ex?ex.t:'';$('#d-del').hidden=!ex;
      dlg.onclose=()=>{
        const v=dlg.returnValue,t=$('#d-ta').value.trim();
        if(v==='ok'&&t){if(ex){ex.t=t;ex.ts=Date.now()}else l.push({b:i,t,l:et(i),ts:Date.now()});S.save();refresh()}
        else if(v==='del'&&ex){l.splice(l.indexOf(ex),1);S.save();refresh()}
        dlg.returnValue='';
      };
      dlg.showModal();$('#d-ta').focus();
    }
    on(doc,'click',e=>{
      const x=e.target.closest('[data-x]');
      if(x){const b=x.closest('[data-i]');if(b)x.dataset.x==='bm'?marcaj(+b.dataset.i):notita(+b.dataset.i);return}
      const h=e.target.closest('.hl');
      if(h&&getSelection().isCollapsed){ctx.hl=h.dataset.g;ctx.activ=+h.closest('[data-i]').dataset.i;arata()}
    });

    /* ---------- evidențieri ---------- */
    function aplicaHl(){
      lista('evidentieri').forEach(r=>{
        if(!r||!Number.isInteger(r.b)||!Number.isInteger(r.s)||!Number.isInteger(r.e)||r.s<0||r.e<=r.s||!Number.isInteger(r.c)||r.c<0||r.c>=CULORI.length||typeof r.x!=='string'||typeof r.g!=='string')return;
        const b=ctx.blocks[r.b];if(!b||r.e>b.textContent.length||b.textContent.slice(r.s,r.e)!==r.x)return;
        U.wrap(b,r.s,r.e,'hl hl-'+r.c,{'data-g':r.g});
      });
    }
    const bloc=n=>{const e=n.nodeType===1?n:n.parentElement;return e&&e.closest('[data-i]')};
    const offs=(b,n,o)=>{const r=document.createRange();r.selectNodeContents(b);r.setEnd(n,o);return r.toString().length};
    function evidentiaza(c){
      const l=lista('evidentieri');
      if(ctx.hl&&!ctx.range){l.filter(r=>r.g===ctx.hl).forEach(r=>r.c=c);doc.querySelectorAll('[data-g="'+ctx.hl+'"]').forEach(e=>e.className='hl hl-'+c);S.save();ascunde(true);return}
      const r=ctx.range;if(!r)return;
      const a=bloc(r.startContainer),z=bloc(r.endContainer);if(!a||!z)return;
      const g='g'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
      for(let i=+a.dataset.i;i<=+z.dataset.i;i++){
        const b=ctx.blocks[i],br=document.createRange();br.selectNodeContents(b);
        const s=r.compareBoundaryPoints(Range.START_TO_START,br)<=0?0:offs(b,r.startContainer,r.startOffset);
        const e=r.compareBoundaryPoints(Range.END_TO_END,br)>=0?b.textContent.length:offs(b,r.endContainer,r.endOffset);
        if(e<=s)continue;const x=b.textContent.slice(s,e);if(!x.trim())continue;
        l.push({g,b:i,s,e,c,x});
      }
      S.save();U.unwrap(doc,'mark.sr');ctx.grupe=[];cnt.textContent='';
      const noi=l.filter(r=>r.g===g);noi.forEach(r=>U.wrap(ctx.blocks[r.b],r.s,r.e,'hl hl-'+r.c,{'data-g':g}));
      getSelection().removeAllRanges();ascunde(true);
    }
    function elimina(g){const l=lista('evidentieri');for(let i=l.length-1;i>=0;i--)if(l[i].g===g)l.splice(i,1);S.save();U.unwrap(doc,'[data-g="'+g+'"]');ascunde(true)}
    /* bara de acțiuni pentru selecție */
    const bara=$('#c-sel');let tAs;
    function arata(){clearTimeout(tAs);bara.hidden=false;bara.querySelector('[data-a=del]').hidden=!(ctx.hl||(ctx.range&&interesecteazaHl(ctx.range)))}
    function interesecteazaHl(r){return Array.from(doc.querySelectorAll('.hl')).some(h=>r.intersectsNode(h))}
    function ascunde(imediat){clearTimeout(tAs);const f=()=>{bara.hidden=true;ctx.range=null;ctx.hl=null;ctx.activ=null};imediat?f():tAs=setTimeout(f,350)}
    on(document,'selectionchange',()=>{
      const s=getSelection();
      if(!s.rangeCount||s.isCollapsed){if(!ctx.hl)ascunde();return}
      const r=s.getRangeAt(0);if(!doc.contains(r.commonAncestorContainer))return;
      ctx.range=r.cloneRange();ctx.hl=null;ctx.activ=null;arata();
    });
    on(bara,'mousedown',e=>e.preventDefault());
    on(bara,'click',e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.dataset.c!==undefined)return evidentiaza(+b.dataset.c);
      const a=b.dataset.a;
      if(a==='x')return ascunde(true);
      if(a==='del'){let g=ctx.hl;if(!g&&ctx.range){const h=Array.from(doc.querySelectorAll('.hl')).find(h=>ctx.range.intersectsNode(h));g=h&&h.dataset.g}if(g)elimina(g);return}
      let i=ctx.activ;if(i==null&&ctx.range){const k=bloc(ctx.range.startContainer);i=k&&+k.dataset.i}
      if(i==null)return;
      const rr=ctx.range;ascunde(true);getSelection().removeAllRanges();
      a==='bm'?marcaj(i):notita(i);
    });

    incarca();
    return{destroy(){ctx.dead=true;cleanup.forEach(f=>f());clearTimeout(tAs)}};
  }
  CJ.Cititor={deschide};
})();
