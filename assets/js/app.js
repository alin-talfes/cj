/* Cadrul aplicației: antet, meniu (hamburger pe ecrane înguste), temă, date personale, ieșire */
(function(){
  const CJ=window.CJ,S=CJ.S,U=CJ.U;
  function start(){
    const app=document.getElementById('app');
    app.innerHTML=`<header class="top"><div class="top-in"><a class="brand" href="#"><span class="brand-a">Consilier juridic</span><span class="brand-b">ANP</span></a>
      <button type="button" id="burger" class="btn burger" aria-expanded="false" aria-controls="meniu">Meniu</button>
      <div id="meniu" class="meniu"><nav aria-label="Secțiuni"><ul>${CJ.Router.MENIU.map(m=>`<li><a href="#${m.id}" data-r="${m.id}">${U.esc(m.eticheta)}</a></li>`).join('')}</ul></nav>
      <div class="acte"><a class="btn-top" href="#cautare">Căutare</a><button type="button" class="btn-top" id="b-tema"></button><button type="button" class="btn-top" id="b-date">Date personale</button><button type="button" class="btn-top" id="b-iesire">Ieșire</button></div></div></div></header>
      <main id="main" tabindex="-1"></main><div id="toast" role="status" aria-live="polite"></div>
      <dialog class="dlg" id="dlg-date"><form method="dialog"><h2>Date personale</h2>
        <p>Marcajele, notițele, evidențierile și progresul sunt salvate doar în acest browser. Exportă-le într-un fișier JSON ca să nu le pierzi la ștergerea datelor browserului sau ca să le muți pe alt dispozitiv.</p>
        <p class="mic">Importul înlocuiește datele personale existente în acest browser.</p>
        <div class="rand"><button type="button" class="btn pri" id="d-exp">Exportă datele</button><label class="btn" for="d-imp" tabindex="0" id="d-impl">Importă datele</label><input type="file" id="d-imp" accept="application/json,.json" hidden></div>
        <div class="rand"><button class="btn" value="x">Închide</button></div></form></dialog>`;
    const bt=document.getElementById('b-tema');
    const tema=()=>{bt.textContent=document.documentElement.dataset.tema==='dark'?'Mod luminos':'Mod întunecat'};tema();
    bt.addEventListener('click',()=>{S.setTema(document.documentElement.dataset.tema==='dark'?'light':'dark');tema()});
    const bg=document.getElementById('burger'),mn=document.getElementById('meniu');
    bg.addEventListener('click',()=>{const o=mn.classList.toggle('open');bg.setAttribute('aria-expanded',o)});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mn.classList.contains('open')){mn.classList.remove('open');bg.setAttribute('aria-expanded','false');bg.focus()}});
    document.getElementById('b-iesire').addEventListener('click',()=>CJ.Auth.iesire());
    const dlg=document.getElementById('dlg-date'),fi=document.getElementById('d-imp');
    document.getElementById('b-date').addEventListener('click',()=>{mn.classList.remove('open');dlg.showModal()});
    document.getElementById('d-impl').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fi.click()}});
    document.getElementById('d-exp').addEventListener('click',()=>{
      const b=new Blob([JSON.stringify(S.exporta(),null,2)],{type:'application/json'}),a=document.createElement('a');
      a.href=URL.createObjectURL(b);a.download='cj-date-personale-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
      U.toast('Datele au fost exportate.');
    });
    fi.addEventListener('change',async()=>{
      const f=fi.files[0];fi.value='';if(!f)return;
      try{
        const o=JSON.parse(await f.text());
        if(!confirm('Importul înlocuiește marcajele, notițele, evidențierile și progresul din acest browser. Continui?'))return;
        S.importa(o);dlg.close();tema();U.toast('Datele au fost importate.');CJ.Router.reia();
      }catch(e){U.toast('Import nereușit: '+e.message,6000)}
    });
    CJ.Router.start();
  }
  CJ.App={start};
})();
