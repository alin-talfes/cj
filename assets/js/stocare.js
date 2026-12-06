/* Stocare locală: preferințe, token de sesiune și datele personale de studiu */
(function(){
  const CJ=window.CJ=window.CJ||{};
  const K={auth:'cj_auth',tema:'cj_tema',fs:'cj_fs',ultima:'cj_ultima',date:'cj_date'};
  const get=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}};
  const set=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
  const del=k=>{try{localStorage.removeItem(k)}catch(e){}};
  const CHEI=['marcaje','note','evidentieri','parcurs','pozitie','notaAct'];
  let date=null;
  function d(){
    if(date)return date;
    let o={};try{o=JSON.parse(get(K.date,'{}'))||{}}catch(e){}
    date={};CHEI.forEach(c=>{date[c]=(o[c]&&typeof o[c]==='object'&&!Array.isArray(o[c]))?o[c]:{}});
    return date;
  }
  const save=()=>set(K.date,JSON.stringify(d()));
  function exporta(){return{aplicatie:'cj-pregatire',versiune:1,exportat:new Date().toISOString(),preferinte:{tema:get(K.tema,''),fs:get(K.fs,'')},date:d()}}
  function importa(o){
    if(!o||o.aplicatie!=='cj-pregatire'||o.versiune!==1||typeof o.date!=='object')throw new Error('Fișierul nu este o exportare validă a acestei platforme.');
    const n={};CHEI.forEach(c=>{const v=o.date[c];n[c]=(v&&typeof v==='object'&&!Array.isArray(v))?v:{}});
    date=n;save();
    if(o.preferinte){if(o.preferinte.tema)set(K.tema,o.preferinte.tema);if(o.preferinte.fs)set(K.fs,String(o.preferinte.fs))}
    aplicaPref();
  }
  function tema(){return get(K.tema,'')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}
  function fs(){const n=parseInt(get(K.fs,'18'),10);return n>=14&&n<=32?n:18}
  function aplicaPref(){document.documentElement.dataset.tema=tema();document.documentElement.style.setProperty('--fs',fs()+'px')}
  CJ.S={K,get,set,del,d,save,exporta,importa,tema,fs,aplicaPref,
    setTema:t=>{set(K.tema,t);aplicaPref()},setFs:n=>{set(K.fs,String(Math.max(14,Math.min(32,n))));aplicaPref()}};
  aplicaPref();
})();
