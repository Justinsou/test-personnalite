// Tout ce que la page du test lit en ligne. Les lectures sont de simples requêtes : la page s'ouvre sans télécharger Firebase.
// L'envoi d'une carte a besoin de Firebase : il est dans envoi.js, chargé seulement quand une personne commence le test.
import{config,LOCAL}from'./config.js';
const DELAI=12000;
const erreur=code=>Object.assign(Error(code),{code});
const avant=(p,ms)=>new Promise((o,n)=>{const m=setTimeout(()=>n(erreur('delai')),ms);p.then(x=>{clearTimeout(m);o(x)},e=>{clearTimeout(m);n(e)})});
const lis=async(chemin,plus='')=>{const c=await avant(config(),DELAI),stop=new AbortController,m=setTimeout(()=>stop.abort(),DELAI);
  try{const r=await fetch(`${LOCAL?'http://127.0.0.1:8080':'https://firestore.googleapis.com'}/v1/projects/${c.projectId}/databases/(default)/documents/tests/${chemin}?key=${encodeURIComponent(c.apiKey)}${plus}`,{signal:stop.signal});
    if(r.status===404)return null;if(r.status===403)throw erreur('permission-denied');if(!r.ok)throw erreur('panne');return await r.json()}finally{clearTimeout(m)}};
export const lisTest=async id=>(await lis(id))?.fields||null;
export const lisPersonnes=async id=>{const L=[];let page='';
  do{const r=await lis(id+'/personnes','&pageSize=300'+(page&&'&pageToken='+encodeURIComponent(page)));L.push(...r?.documents||[]);page=r?.nextPageToken}while(page);
  return L.map(({name,fields:f})=>({id:name.split('/').pop(),n:f.nom.stringValue,v:f.v.arrayValue.values.map(x=>+x.integerValue),t:Date.parse(f.fait.timestampValue)||0})).sort((a,b)=>a.t-b.t||(a.id<b.id?-1:1))};
let pret;
export const prepare=()=>pret??=new Promise((o,n)=>{const s=document.createElement('script');s.src='/js/envoi.js';s.onload=()=>o(window.ENVOI);s.onerror=()=>{s.remove();n(erreur('panne'))};document.head.append(s)}).catch(e=>{pret=null;throw e});
// choisie(fiche) est appelé AVANT l'écriture : si la réponse se perd, le réessai réécrit la même fiche au lieu d'en créer une deuxième.
export const envoie=(test,fiche,nom,v,choisie)=>avant((async()=>{const E=await prepare(),uid=await E.connecte();
  if(!fiche||fiche.split('-')[0]!==uid){const pris=new Set((await lisPersonnes(test)).map(p=>p.id));fiche=[1,2,3,4,5,6,7,8,9].map(k=>uid+'-'+k).find(x=>!pris.has(x));if(!fiche)throw erreur('plein');choisie(fiche)}
  await E.ecris(test,fiche,nom,v);return fiche})(),25000);
