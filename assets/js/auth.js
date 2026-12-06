/* Acces prin parolă. În cod se află DOAR hash-ul SHA-256 al parolei (barieră ușoară, pe client). */
(function(){
  const CJ=window.CJ,S=CJ.S;
  const HASH='915f35cab3430325ef85ec31dc9cd0430bb667abaca0215914e5e3bbfa80c833';
  const SCRIPTS=['util','surse','cititor','cautare','bibliografie','postul','sectiuni','router','app'].map(n=>'assets/js/'+n+'.js');
  async function sha256(t){
    if(!(window.crypto&&crypto.subtle))throw new Error('nesecurizat');
    const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));
    return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('');
  }
  function incarca(src){return new Promise((ok,er)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>er(new Error('Nu s-a putut încărca '+src));document.head.appendChild(s)})}
  function css(href){return new Promise((ok,er)=>{const l=document.createElement('link');l.rel='stylesheet';l.href=href;l.onload=ok;l.onerror=()=>er(new Error(href));document.head.appendChild(l)})}
  let pornit=false;
  async function porneste(){
    if(pornit)return;pornit=true;
    const msg=document.getElementById('lock-msg');
    try{
      await css('assets/css/app.css');
      for(const s of SCRIPTS)await incarca(s);
      document.getElementById('lock').hidden=true;
      document.getElementById('app').hidden=false;
      CJ.App.start();
    }catch(e){pornit=false;document.getElementById('lock').hidden=false;msg.textContent='Aplicația nu a putut fi încărcată. Reîncarcă pagina.';console.error(e)}
  }
  function iesire(){S.del(S.K.auth);location.reload()}
  CJ.Auth={iesire};
  const f=document.getElementById('lock-form'),inp=document.getElementById('parola'),msg=document.getElementById('lock-msg'),btn=document.getElementById('lock-btn');
  if(S.get(S.K.auth,'')===HASH){document.getElementById('lock').hidden=true;porneste()}
  else{
    f.addEventListener('submit',async e=>{
      e.preventDefault();msg.textContent='';btn.disabled=true;
      try{
        const h=await sha256(inp.value.trim());
        if(h===HASH){S.set(S.K.auth,h);inp.value='';await porneste()}
        else{msg.textContent='Parola nu este corectă. Încearcă din nou.';inp.select()}
      }catch(er){msg.textContent=er.message==='nesecurizat'?'Browserul nu permite verificarea pe o conexiune nesecurizată. Folosește https sau localhost.':'A apărut o eroare. Încearcă din nou.'}
      btn.disabled=false;
    });
    inp.focus();
  }
})();
