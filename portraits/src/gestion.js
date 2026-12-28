/* La page de gestion : créer un test, copier son lien, supprimer une carte ou un test. */
import{initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,browserPopupRedirectResolver,GoogleAuthProvider,signInWithPopup,signInWithCredential,signOut,onAuthStateChanged,connectAuthEmulator}from'firebase/auth';
import{doc,collection,getDocs,setDoc,updateDoc,writeBatch,serverTimestamp}from'firebase/firestore/lite';
import{ouvre}from'./base.js';
import{LOCAL}from'./config.js';
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
let auth,db,S={vue:'charge',L:[],sur:null,occupe:false,err:''};
// 24 caractères tirés au hasard par le navigateur parmi 62 : impossible à deviner
const hasard=()=>{const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';let s='';while(s.length<24)for(const o of crypto.getRandomValues(new Uint8Array(48)))if(o<248&&s.length<24)s+=A[o%62];return s};
const lien=id=>location.origin+'/t/'+id,combien=n=>n?`${n} ${n>1?'personnes ont':'personne a'} fini`:'Personne n’a encore fini';
const sup=(cle,quoi)=>S.sur===cle?`<span class="rang"><button class="btn pt rg" data-oui="${cle}">Oui, supprimer pour toujours</button><button class="lien" data-non>Annuler</button></span>`:`<button class="lien sup" data-sup="${cle}">${quoi}</button>`;
// Ouvrir demande une confirmation : une fois vus, des résultats ne se cachent plus vraiment.
const acces=t=>t.ouvert?`<p><b>Résultats ouverts.</b> Toute personne qui a le lien peut les voir.</p><div><button class="lien" data-ferme="${t.id}">Cacher les résultats</button></div>`
  :S.sur==='ouvre:'+t.id?`<p>Tout le monde verra les résultats de tout le monde.</p><div class="rang"><button class="btn pt" data-ouvre="${t.id}">Oui, ouvrir les résultats</button><button class="lien" data-non>Annuler</button></div>`
  :`<p><b>Résultats cachés.</b> Chaque personne voit seulement le sien.</p><div><button class="btn pt" data-demande="${t.id}">Ouvrir les résultats</button></div>`;
const D={
charge:()=>'<h1>Un instant…</h1>',
panne:()=>'<h1>La page ne s’ouvre pas</h1><p>Vérifie ta connexion Internet, puis réessaie.</p><div><button class="btn" data-encore>Réessayer</button></div>',
dehors:()=>'<h1>Gérer les tests</h1><p>Cette page est réservée à la personne qui gère le site.</p><div><button class="btn" data-entre>Me connecter avec Google</button></div>',
refus:()=>`<h1>Ce compte n’a pas accès</h1><p>Tu es connecté avec ${esc(auth.currentUser?.email||'')}.</p><div><button class="btn" data-sors>Changer de compte</button></div>`,
dedans:()=>`<h1>Tes tests</h1><form id="f"><label for="nom">Nom du nouveau test<input id="nom" maxlength="60" autocomplete="off" placeholder="Par exemple, Noël 2026"></label><p>Le nom est là pour que tu t’y retrouves. Une personne qui a le lien pourrait le lire.</p><div><button class="btn" ${S.occupe?'disabled':''}>Créer le test</button></div></form>
${S.L.map(t=>`<section class="test"><div><h2>${esc(t.nom)}</h2><p>${combien(t.gens.length)}</p></div><p class="adr">${lien(t.id)}</p><div class="rang"><button class="btn pt" data-copie="${t.id}">Copier le lien</button><a class="lien" href="${lien(t.id)}" target="_blank" rel="noopener">Ouvrir le test</a></div>${acces(t)}
${t.gens.length?`<ul>${t.gens.map(p=>`<li><span><b>${esc(p.nom)}</b>${t.ouvert?', '+J.type(p.v):' a fini'}</span>${sup(t.id+'/'+p.id,'Supprimer cette carte')}</li>`).join('')}</ul>`:''}<div>${sup(t.id,'Supprimer ce test et toutes ses cartes')}</div></section>`).join('')||'<p>Tu n’as pas encore de test.</p>'}
<div class="rang"><span>Connecté avec ${esc(auth.currentUser?.email||'')}</span><button class="lien" data-sors>Me déconnecter</button></div>`};
const dessine=()=>{const n=$('nom')?.value;$('app').innerHTML=`<section class="w gest">${S.err?`<p class="err" role="alert">${S.err}</p>`:''}${D[S.vue]()}</section>`;if(n&&$('nom'))$('nom').value=n};
const lis=async()=>{const s=await getDocs(collection(db,'tests'));
  S.L=(await Promise.all(s.docs.map(async d=>({id:d.id,nom:d.data().nom,ouvert:d.data().ouvert===true,t:d.data().cree?.toMillis()||0,gens:(await getDocs(collection(d.ref,'personnes'))).docs.map(p=>({id:p.id,...p.data()}))})))).sort((a,b)=>b.t-a.t)};
const montre=async()=>{S.err='';try{await lis();S.vue='dedans'}catch(e){S.vue=e.code==='permission-denied'?'refus':'panne'}dessine()};
const fais=async(f,dit)=>{if(S.occupe)return;S.occupe=true;S.err='';dessine();try{await f();S.sur=null;await lis()}catch{S.err=dit}S.occupe=false;dessine()};
const videCartes=async id=>{for(;;){const s=await getDocs(collection(db,'tests',id,'personnes'));if(!s.size)return;const d=s.docs.slice(0,400),b=writeBatch(db);d.forEach(x=>b.delete(x.ref));await b.commit()}};
// Les cartes partent d'abord, puis le test, puis une carte qui serait arrivée entre les deux.
const supprime=async cle=>{const[id,p]=cle.split('/'),b=writeBatch(db);if(p){b.delete(doc(db,'tests',id,'personnes',p));return b.commit()}await videCartes(id);b.delete(doc(db,'tests',id));await b.commit();await videCartes(id)};
addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if('encore'in d)return debut();
  if('entre'in d){try{const g=new GoogleAuthProvider;g.setCustomParameters({prompt:'select_account'});await signInWithPopup(auth,g)}catch(x){if(!/popup-closed|cancelled-popup/.test(x.code)){S.err='La connexion n’a pas marché. Si une fenêtre a été bloquée, permets-la, puis réessaie.';dessine()}}return}
  if('sors'in d)return signOut(auth);
  if(d.copie){try{await navigator.clipboard.writeText(lien(d.copie));b.textContent='Lien copié'}catch{b.textContent='Sélectionne le lien au-dessus'}setTimeout(()=>b.textContent='Copier le lien',2500);return}
  if(d.demande){S.sur='ouvre:'+d.demande;return dessine()}
  if(d.ouvre||d.ferme)return void fais(()=>updateDoc(doc(db,'tests',d.ouvre||d.ferme),{ouvert:!!d.ouvre}),'Le changement n’a pas marché. Réessaie.');
  if(d.sup){S.sur=d.sup;return dessine()}if('non'in d){S.sur=null;return dessine()}
  if(d.oui)fais(()=>supprime(d.oui),'La suppression n’a pas marché au complet. Réessaie.')});
addEventListener('submit',e=>{e.preventDefault();const nom=$('nom').value.replace(/\s+/g,' ').trim();if(!nom)return $('nom').focus();
  fais(async()=>{await setDoc(doc(db,'tests',hasard()),{nom,cree:serverTimestamp()});if($('nom'))$('nom').value=''},'Le test n’a pas été créé. Réessaie.')});
const debut=async()=>{S.vue='charge';dessine();try{if(!auth){const x=await ouvre('gestion'); // connexion séparée de celle du test
  db=x.db;auth=initializeAuth(x.app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence],popupRedirectResolver:browserPopupRedirectResolver});if(LOCAL)connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
  if(LOCAL)window.essaiEntre=j=>signInWithCredential(auth,GoogleAuthProvider.credential(j)); // essais sur l'émulateur seulement
  onAuthStateChanged(auth,u=>{if(u)montre();else{S.vue='dehors';S.L=[];dessine()}})}else if(auth.currentUser)montre();else{S.vue='dehors';dessine()}}catch{S.vue='panne';dessine()}};
document.title='Gérer les tests';debut();
