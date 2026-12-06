/* Router pe hash: #sectiune[/sub][?param=valoare]; reține ultima secțiune vizitată */
(function(){
  const CJ=window.CJ,S=CJ.S;
  const MENIU=[
    {id:'descrierea-postului',eticheta:'Descrierea postului',titlu:'Descrierea postului'},
    {id:'bibliografie',eticheta:'Bibliografie',titlu:'Bibliografie'},
    {id:'interviu',eticheta:'Interviu',titlu:'Interviu'},
    {id:'grile',eticheta:'Grile probă scrisă',titlu:'Grile probă scrisă'},
    {id:'sinteza',eticheta:'Sinteză probă scrisă',titlu:'Sinteză probă scrisă (întrebări deschise)'},
    {id:'spete',eticheta:'Spețe probă scrisă',titlu:'Spețe probă scrisă'},
    {id:'simulare',eticheta:'Simulare probă scrisă',titlu:'Simulare probă scrisă'}
  ];
  const IMPLICIT='descrierea-postului';
  const VIEW={'descrierea-postului':(c,p)=>CJ.Postul.randare(c,p),bibliografie:(c,p,s)=>CJ.Bibliografie.randare(c,p,s),cautare:(c,p)=>CJ.Cautare.randare(c,p)};
  ['interviu','grile','sinteza','spete','simulare'].forEach(i=>VIEW[i]=(c,p,s)=>CJ.Sectiuni.randare(c,p,s,i));
  let cur=null,tok=0;
  function parse(){
    const h=location.hash.replace(/^#/,'');
    const q=h.indexOf('?'),path=q<0?h:h.slice(0,q),qs=q<0?'':h.slice(q+1);
    const slash=path.indexOf('/'),sec=slash<0?path:path.slice(0,slash),rawSub=slash<0?'':path.slice(slash+1);
    let sub=null;
    try{sub=rawSub?decodeURIComponent(rawSub):null}catch(e){sub='';}
    return{sec,sub,params:Object.fromEntries(new URLSearchParams(qs))};
  }
  function ruteaza(){
    const r=parse();
    if(!VIEW[r.sec]||r.sub===''){const u=S.get(S.K.ultima,'');location.replace('#'+(MENIU.some(m=>m.id===u)?u:IMPLICIT));return}
    const t=++tok,main=document.getElementById('main');
    if(cur&&cur.destroy)try{cur.destroy()}catch(e){console.error(e)}
    main.innerHTML='';
    if(MENIU.some(m=>m.id===r.sec))S.set(S.K.ultima,r.sec);
    const m=MENIU.find(x=>x.id===r.sec);
    document.title=(m?m.titlu:'Căutare')+' — Pregătire concurs CJ ANP';
    document.querySelectorAll('#meniu nav a').forEach(a=>{if(a.dataset.r===r.sec)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    document.getElementById('meniu').classList.remove('open');document.getElementById('burger').setAttribute('aria-expanded','false');
    cur=VIEW[r.sec](main,r.params,r.sub)||null;
    window.scrollTo(0,0);
    const f=()=>{if(t!==tok)return;const h=main.querySelector('h1');if(h&&!main.querySelector('.cit'))h.focus({preventScroll:true})};
    setTimeout(f,60);
  }
  CJ.Router={MENIU,start(){window.addEventListener('hashchange',ruteaza);ruteaza()},reia:ruteaza};
})();
