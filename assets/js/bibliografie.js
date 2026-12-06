/* Secțiunea BIBLIOGRAFIE: lista actelor, progres, marcajele mele și cititorul */
(function(){
  const CJ=window.CJ,U=CJ.U,S=CJ.S,esc=U.esc;
  function randare(cont,P,sub){
    if(sub)return cititor(cont,P,sub);
    let viu=true,acteCurente=[],rafraMarcaje=()=>{};
    const onChange=e=>{const x=e.target.closest('input[data-id]');if(!x)return;const D=S.d();if(x.checked)D.parcurs[x.dataset.id]=true;else delete D.parcurs[x.dataset.id];S.save();const n=acteCurente.filter(a=>D.parcurs[a.id]).length,el=cont.querySelector('#b-n'),pr=cont.querySelector('#b-p');if(el)el.textContent=n+' din '+acteCurente.length;if(pr)pr.value=n};
    const onClick=e=>{const b=e.target.closest('button[data-a]');if(!b)return;const D=S.d(),l=D.marcaje[b.dataset.a];if(!Array.isArray(l))return;const k=l.findIndex(x=>x&&x.b===+b.dataset.b);if(k>=0){l.splice(k,1);S.save();rafraMarcaje()}};
    cont.addEventListener('change',onChange);cont.addEventListener('click',onClick);
    async function lista(){
      cont.innerHTML='<p class="stare incarca" role="status">Se încarcă lista actelor…</p>';
      let acte;
      try{acte=await CJ.Surse.acte()}catch(e){U.eroare(cont,'Lista actelor nu a putut fi încărcată: '+e.message,lista);return}
      if(!viu)return;
      acteCurente=acte;const D=S.d(),tot=acte.length,gata=()=>acte.filter(a=>D.parcurs[a.id]).length;
      const ultim=acte.filter(a=>D.pozitie[a.id]&&D.pozitie[a.id].b>3).sort((a,b)=>D.pozitie[b.id].ts-D.pozitie[a.id].ts)[0];
      cont.innerHTML=`<section class="pagina"><h1 tabindex="-1">Bibliografie</h1>
        <div class="progres"><div><strong id="b-n">${gata()} din ${tot}</strong> acte parcurse</div><progress id="b-p" max="${tot}" value="${gata()}" aria-label="Progres general"></progress></div>
        <div class="rand">${ultim?`<a class="btn pri" href="#bibliografie/${esc(ultim.id)}?b=${D.pozitie[ultim.id].b}">Continuă de unde ai rămas: ${esc(ultim.titlu)}</a>`:''}<a class="btn" href="#cautare">Caută în toate actele</a></div>
        <ol class="carduri">${acte.map(a=>{const poz=D.pozitie[a.id];return`<li class="card"><a class="card-main" href="#bibliografie/${esc(a.id)}"><span class="nr" aria-hidden="true">${a.ordine}</span><span class="ct"><strong>${esc(a.titlu)}</strong>${a.parti?`<span class="parti">Include: ${esc(a.parti)}</span>`:''}${a.descriere?`<small>${esc(a.descriere)}</small>`:''}</span></a>
          <div class="card-act"><label class="chk"><input type="checkbox" data-id="${esc(a.id)}" ${D.parcurs[a.id]?'checked':''}> Parcurs</label>${poz&&poz.b>3?`<a class="btn" href="#bibliografie/${esc(a.id)}?b=${poz.b}">Continuă</a>`:''}</div></li>`}).join('')}</ol>
        <section class="mk-glob" aria-labelledby="mk-h"><h2 id="mk-h">Marcajele mele</h2><div id="mk-l"></div></section></section>`;
      const mk=()=>{
        const g=acte.filter(a=>(D.marcaje[a.id]||[]).length);
        cont.querySelector('#mk-l').innerHTML=g.length?g.map(a=>`<h3>${esc(a.titlu)}</h3><ul class="lst">${D.marcaje[a.id].slice().sort((x,y)=>x.b-y.b).map(m=>`<li><a href="#bibliografie/${esc(a.id)}?b=${m.b}">${esc(m.t)}</a><button type="button" class="btn ic" data-a="${esc(a.id)}" data-b="${m.b}" aria-label="Șterge marcajul">✕</button></li>`).join('')}</ul>`).join(''):'<p class="mic">Nu ai marcaje încă. Deschide un act și apasă ☆ lângă un articol sau selectează text și alege „Marcaj”.</p>';
      };
      rafraMarcaje=mk;mk();
    }
    lista();
    return{destroy(){viu=false;cont.removeEventListener('change',onChange);cont.removeEventListener('click',onClick)}};
  }
  async function cititor(cont,P,id){
    let ctl=null,viu=true;
    async function porneste(){
      let a;try{a=await CJ.Surse.act(id)}catch(e){U.eroare(cont,'Lista actelor nu a putut fi încărcată: '+e.message,porneste);return}
      if(!viu)return;
      if(!a){cont.innerHTML=U.goala('Act inexistent','Documentul cerut nu se află în bibliografie.')+'<p><a class="btn" href="#bibliografie">← Înapoi la bibliografie</a></p>';return}
      ctl=CJ.Cititor.deschide(cont,{id:a.id,titlu:a.titlu,subtitlu:a.parti?'Include: '+a.parti:'',inapoi:{href:'bibliografie',text:'Bibliografie'},params:P});
    }
    porneste();
    return{destroy(){viu=false;ctl&&ctl.destroy()}};
  }
  CJ.Bibliografie={randare};
})();
