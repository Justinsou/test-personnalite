/* La page du test : version A, avec les vraies personnes de la famille.
   Viennent d'ailleurs : J (moteur.js), les textes et les images (textes.js). */
import{lisTest,lisPersonnes,lisMienne,envoie,prepare}from'./donnees.js';
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const ID=(location.pathname.match(/^\/t\/([A-Za-z0-9]{20,40})\/?$/)||[])[1],CLE='test:'+ID;
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const cont=(a,b)=>{a=lum(a);b=lum(b);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
const encre=(f,n,b='#ffffff')=>cont(f,n)>=cont(f,b)?n:b;
const min1=s=>s[0].toLowerCase()+s.slice(1);
const norme=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();

/* ---------- ce qui reste sur l'appareil ---------- */
const VIDE={nom:'',rep:[],miens:[],attente:null,refaire:null,carte:null};
const charge=()=>{let m={};try{m=JSON.parse(localStorage.getItem(CLE))||{}}catch{}
  const rep=Array.isArray(m.rep)&&m.rep.length<28&&m.rep.every(x=>[-3,-1,0,1,3].includes(x))?m.rep:[];
  return{...VIDE,nom:String(m.nom||'').slice(0,24),rep,miens:Array.isArray(m.miens)?m.miens.map(String):[],attente:m.attente?.v?.length===4?m.attente:null,refaire:m.refaire||null,carte:m.carte?.v?.length===4?m.carte:null}};
let A=charge(); // A = cet appareil
const garde=()=>{try{localStorage.setItem(CLE,JSON.stringify(A))}catch{}};

/* ---------- état ---------- */
const EX=J.EXEMPLE.slice(0,5).map(([n,v],i)=>({n,v,id:'ex'+i})); // famille inventée, pour l'accueil et l'exemple
let S={vue:'charge',test:null,ouvert:false,gens:[],exemple:false,moi:null,qui:0,a:0,b:1,marque:null,envoi:'',panne:false};
const fusion=L=>{L=L.map(p=>({...p,brut:p.brut||p.n}));const x=A.attente;
  if(x){const i=L.findIndex(p=>p.id===x.id);const p={id:x.id||'attente',n:x.nom,brut:x.nom,v:x.v,t:Infinity};i<0?L.push(p):L[i]=p}
  const vus={};L.forEach(p=>{const k=norme(p.n);vus[k]=(vus[k]||0)+1;if(vus[k]>1)p.n+=` (${vus[k]})`});return L};
const gens=()=>S.exemple?EX:S.gens;
const cale=()=>{const n=gens().length;for(const k of['qui','a','b'])if(!(S[k]<n))S[k]=0;if(S.a===S.b&&n>1)S.b=S.a?0:1};
const metsGens=L=>{const ids=['qui','a','b'].map(k=>S.gens[S[k]]?.id),avant=JSON.stringify(S.gens);S.gens=fusion(L);
  if(!S.exemple){['qui','a','b'].forEach((k,i)=>{const j=S.gens.findIndex(p=>p.id===ids[i]);if(j>=0)S[k]=j});cale()}return avant!==JSON.stringify(S.gens)};
const mien=()=>{for(const id of[...A.miens].reverse()){const i=S.gens.findIndex(p=>p.id===id);if(i>=0)return i}return S.gens.findIndex(p=>p.id===(A.attente?.id||'attente'))};
// Résultats cachés : la page connaît seulement la dernière carte faite sur cet appareil.
const cache=()=>!S.exemple&&!S.ouvert;
const locale=()=>A.carte&&!A.attente?[{id:A.carte.id,n:A.carte.nom,v:A.carte.v,t:0}]:[];
const lisTout=async()=>{const t=await lisTest(ID);if(!t)return null;const o=t.ouvert?.booleanValue===true,L=o?await lisPersonnes(ID):locale();return{t,o,L}};
const applique=x=>{const change=S.ouvert!==x.o;S.test=x.t;S.ouvert=x.o;return metsGens(x.L)||change};
const ecritNom=()=>document.activeElement?.id==='prenom'||!!$('prenom')?.value;
const retrouve=async()=>{const id=A.miens[A.miens.length-1];if(S.ouvert||A.carte||A.attente||!id)return;try{const c=await lisMienne(ID,id);if(c&&!A.carte&&!A.attente){A.carte={id,...c};garde();if(!S.ouvert)metsGens(locale());if(S.vue==='accueil'&&!ecritNom())dessine()}}catch{}};
const refraichis=async()=>{if(S.exemple||!S.test)return;try{const x=await lisTout();if(!x)return;const avant=S.ouvert;S.panne=false;if(applique(x)&&!S.exemple&&(/famille|portrait/.test(S.vue)||S.vue==='accueil'&&!ecritNom()))dessine(true);if(!avant&&S.ouvert&&S.vue!=='question')toast('Les résultats sont ouverts.')}catch{if(S.vue==='famille')toast('Pas de connexion. La liste n’est peut-être pas à jour.')}};

/* ---------- morceaux ---------- */
const aff=(a,i)=>J.Q[a][i][0].replace('« ','«\u00a0').replace(' »','\u00a0»');
const lettres=t=>{const m=[...t].map(l=>J.MOT[l]);return m[0]+', '+m.slice(1).map(min1).join(', ')};
const texteDe=t=>PHRASES[t]?J.T[t][1].replace(PHRASES[t][0],PHRASES[t][1]):J.T[t][1];
const milieu=v=>v.map((x,i)=>i).filter(i=>Math.abs(v[i])<=3).sort((a,b)=>Math.abs(v[a])-Math.abs(v[b]));
const nuance=v=>{const m=milieu(v);if(!m.length)return'';const t=J.type(v.map((x,i)=>i===m[0]?-x:x));
  return`${m.length===4?'Tu es près du milieu partout':`Tu es près du milieu sur ${m.length===1?'un axe':m.length+' axes'}`}. Tu pourrais aussi te reconnaître dans ${t}.`};
const paires=()=>{const G=gens(),L=[];G.forEach((a,i)=>G.slice(i+1).forEach((b,j)=>L.push({a,b,i,j:i+1+j,c:J.compare(a.v,b.v)})));return L.sort((x,y)=>y.c.r-x.c.r)};
const faits=()=>{const L=paires(),pr=L[0],df=L[L.length-1],fr=[...L].sort((x,y)=>x.c.e-y.c.e).find(o=>o!==df)||df,m=o=>J.mots(o.a,o.b,o.c);
  return[['Se ressemblent le plus',pr,m(pr).oui.slice(0,2).join(' ')||m(pr).non[0]],['Sont les plus différents',df,m(df).non.slice(0,2).join(' ')||m(df).oui[0]],['Pourraient se tomber sur les nerfs',fr,m(fr).non.slice(0,2).join(' ')||m(fr).oui[0]]]};
const avec=i=>{if(cache())return`<p>${CACHES}</p>`;const G=gens(),p=G[i],L=G.filter((_,j)=>j!==i).map(b=>({b,c:J.compare(p.v,b.v)})).sort((x,y)=>y.c.r-x.c.r),l=(t,o,h)=>{const m=J.mots(p,o.b,o.c);return`<div>${objet(J.type(o.b.v))}<div><b>${t}${esc(o.b.n)}</b><p>${esc((h?m.oui[0]||m.non[0]:m.non[0]||m.oui[0])||'')}</p></div></div>`};
  if(!L.length)return'<p>Personne d’autre n’a encore fini. Reviens voir quand une autre personne aura fait le test.</p>';
  if(L.length===1)return`<div class="avec">${l('Avec ',L[0],1)}</div>`;
  return`<div class="avec">${l('Te ressemble le plus : ',L[0],1)}${l('Le plus différent de toi : ',L[L.length-1],0)}</div>`};
const axes=v=>v.map((x,i)=>{const w=Math.abs(x)/J.MAX*50,k=x>0?0:1;return{i,x,k,g:J.LET[i][0],d:J.LET[i][1],l:J.LET[i][k],pos:x>0?50-w:50+w,pc:Math.round(50+w),dit:Math.abs(x)<=3?'Tout près du milieu : un peu des deux.':J.DIT[J.LET[i][k]]}});
const echelle=()=>`<div class="ech" role="group" aria-label="Ta réponse">${J.ECH.map(([p,l],i)=>`<button data-rep="${i}" class="r${Math.abs(p)}"${S.marque===i?' aria-pressed="true"':''}><i></i><span>${l}</span></button>`).join('')}</div>`;
const retour='<button class="ret" data-retour aria-label="Revenir en arrière"><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 4 6.5 11l7 7"/></svg></button>';
const prog=k=>`<b class="num">Question ${k+1} sur 28</b>`;
const photo=(u,at='',plus='')=>`<img src="${u}" alt="${at}" ${at?'':'aria-hidden="true"'} ${plus}>`;
// Petite photo partout, grande seulement sur le portrait. tard = pas téléchargée tant qu'elle est loin de l'écran.
const objet=(t,tard)=>photo(`${ANIMAUX}petit/${t}.webp`,'',tard?'loading="lazy"':''),grande=t=>photo(`${ANIMAUX}${t}.webp`,LEG[t]),verso=k=>photo(`/img/dos${k%7+1}.svg`);
const P=['#c9321f','#ffb81f','#0c7c79','#ff9fb1','#3558d4','#a8e6d5','#5a1f4d'],N='#35122e';
const coul=t=>{const i=Object.keys(J.T).indexOf(t);return P[(i+(i>>2))%7]},enc=c=>encre(c,N);
const face=(p,tag='div',at='')=>{const t=J.type(p.v),c=coul(t);return`<${tag} class="c mini" ${at}><div style="background:${c};color:${enc(c)}">${objet(t)}<p><b${p.n.length>13?' class="long"':''}>${esc(p.n)}</b><strong>${t}</strong><span>${lettres(t)}</span></p></div></${tag}>`};
const dos=(k,st='')=>`<div class="c dos" ${st}><div>${verso(k)}</div></div>`;
const titre=()=>`<h1 tabindex="-1">${LOGO?`<img class="logo" src="${LOGO}" alt="${esc(TITRE)}">`:TITRE}</h1>`;
const message=(t,p,b='')=>`<section class="w msg"><h1 tabindex="-1">${t}</h1><p>${p}</p>${b}</section>`;
const etat=()=>S.exemple?'<p class="etat">Ceci est un exemple. Ces personnes sont inventées.</p>':A.attente?`<div class="etat" role="status">${S.envoi==='plein'?'<span>Neuf cartes ont déjà été faites sur cet appareil, c’est le maximum. Ton portrait est gardé ici. Pour le partager, refais le test sur un autre appareil.</span>':S.envoi==='panne'?'<span>Ton portrait n’est pas encore envoyé à ta famille. Il est gardé sur cet appareil.</span><button class="lien" data-envoie>Réessayer</button>':S.envoi==='refus'?'<span>Ton portrait n’a pas pu être envoyé. Le test a peut-être été supprimé. Garde ta carte, puis parles-en à la personne qui t’a envoyé le lien.</span><button class="lien" data-envoie>Réessayer</button>':'<span>Envoi à ta famille…</span>'}</div>`:'';

const formu=()=>`<form id="f"><label for="prenom">Écris ton prénom<input id="prenom" maxlength="24" autocomplete="off" autocapitalize="words" enterkeyhint="go" placeholder="Prénom" value="${esc(A.refaire?.nom||A.nom)}"></label><p class="err" id="err" role="alert" hidden></p><button class="btn">Commencer le test</button></form>`;
const entree=()=>{const k=A.rep.length,i=mien();
  if(k)return`<div class="chez"><p>${esc(A.nom)}, tu as répondu à ${k} ${k>1?'affirmations':'affirmation'} sur 28.</p><button class="btn" data-va="question">Reprendre à la question ${k+1}</button><button class="lien" data-zero>Recommencer du début</button></div>${S.ouvert&&S.gens.length?`<div style="margin-top:28px">${noms()}</div>`:''}`;
  if(S.ouvert&&S.gens.length&&!S.nouveau)return noms();
  if(i>=0&&!S.nouveau)return`<div class="chez"><p>${esc(S.gens[i].n)}, ton portrait est prêt.</p><button class="btn" data-va="portrait" data-qui="${i}">Voir mon portrait</button><p>${CACHES}</p><div style="display:flex;flex-wrap:wrap;gap:0 24px"><button class="lien" data-refaire="${esc(S.gens[i].id)}">Refaire le test</button><button class="lien" data-nouveau>Une autre personne fait le test ici</button></div></div>`;
  return formu()+(S.ouvert&&S.gens.length?`<div style="margin-top:8px"><button class="lien" data-va="famille">Retrouver mon portrait</button></div>`:'')};
const noms=()=>`<div class="noms"><h2>Les résultats sont ouverts</h2><p>Choisis ton nom pour voir ton portrait.</p><div>${S.gens.map((p,j)=>`<button class="btn s" data-va="portrait" data-qui="${j}">${esc(p.n)}</button>`).join('')}</div><button class="btn" data-va="famille">Voir toute la famille</button><button class="lien" data-nouveau>Faire le test</button></div>`;

const D={
charge:()=>message('Un instant…','Le test s’ouvre.'),
panne:()=>message('Le test ne s’ouvre pas','Vérifie ta connexion Internet, puis réessaie.','<button class="btn" data-ouvre>Réessayer</button>'),
absent:()=>message('Ce lien ne mène à aucun test','Le lien est peut-être coupé, ou le test a été supprimé. Ouvre le lien complet reçu dans le groupe de ta famille.'),
accueil:()=>`<section class="w haut"><div>${titre()}<p>${PHRASE_ACCUEIL}</p></div><div>${entree()}</div></section>
<div class="main" aria-hidden="true">${EX.map((p,i)=>face(p,'div',`style="--i:${i}"`)).join('')}</div>
<section class="tis"><div class="bd" aria-hidden="true">${BANDE.map(t=>objet(t,1)).join('')}</div><h2>${PHRASE_BANDE}</h2></section>
<section class="etapes"><div class="w"><ol>${ETAPES.map(([t,p])=>`<li><h3>${t}</h3><p>${p}</p></li>`).join('')}</ol><div><button class="btn s" data-exemple>Voir un exemple de famille</button></div></div></section>
<section class="faq"><div class="w"><div class="im"><h2>Comment c'est calculé</h2>${objet('INTJ',1)}</div><div class="txt">${CALCUL.map(p=>`<p>${p}</p>`).join('')}</div></div></section>`,
avant:()=>`<section class="w inv"><div style="display:grid;gap:22px;justify-items:start"><h1 tabindex="-1" style="font-size:clamp(38px,4.6vw,66px)">${AVANT[0]}</h1><p style="font-size:clamp(20px,1.7vw,24px);line-height:1.4;max-width:34em">${AVANT[1]}</p><button class="btn" data-va="question">${A.rep.length?`Reprendre à la question ${A.rep.length+1}`:'Voir la première affirmation'}</button><p>${VIE}</p></div><div class="ev" aria-hidden="true">${[1,3,5].map((p,i)=>dos(p,`style="--i:${i}"`)).join('')}</div></section>`,
question:()=>{const k=A.rep.length,{a,i}=J.ORDRE[k],c=P[k%7],R=[k+4,k+2,k+1].map(p=>dos(p)).join('');
 return`<section class="jeu"><div class="top">${retour}<div class="pas" role="progressbar" aria-label="Avancement" aria-valuemin="0" aria-valuemax="28" aria-valuenow="${k}">${Array.from({length:28},(_,j)=>`<i class="${j<k?'f':''}"></i>`).join('')}</div>${prog(k)}</div>
 <div class="tapis"><div class="pile reste">${R}<p>${27-k?`Encore ${27-k} ${27-k>1?'cartes':'carte'}`:'Dernière carte'}</p></div><div class="c act">${verso(k)}<div style="background:${c};color:${enc(c)}"><span class="co" aria-hidden="true">${k+1}</span><span class="co" aria-hidden="true">${k+1}</span><h2 tabindex="-1">${aff(a,i)}</h2></div></div><div class="pile vu">${k?dos(k+6):'<div class="vide"></div>'}<p>${k?`${k} ${k>1?'répondues':'répondue'}`:'Tes réponses'}</p></div></div>${echelle()}</section>`},
portrait:()=>{const p=gens()[S.qui],t=J.type(p.v),[,,force,bien,garde]=J.T[t],c=coul(t),nu=nuance(p.v);
 return`<section class="w port"><div class="grande"><div class="c"><div style="background:${c};color:${enc(c)}">${grande(t)}<div class="leg"><b style="font-size:19px">${esc(p.n)}</b><h1 tabindex="-1">${t}</h1><p>${lettres(t)}</p></div></div></div><div class="actes">${cache()?'':'<button class="btn" data-va="famille">Voir la famille</button>'}<button class="btn s" data-carte>Garder ${S.exemple||S.qui===mien()?'ma':'cette'} carte</button></div></div>
 <div class="lu"><div>${etat()}<p class="intro">${texteDe(t)}</p>${nu?`<p style="margin-top:16px">${nu}</p>`:''}</div>
 <div><h2 style="margin-bottom:18px">Où tu te situes</h2>${axes(p.v).map(x=>{const b=j=>{const m=j?x.d:x.g;return j===x.k?`<b>${j?'':`<u>${m}</u>`}${J.MOT[m]} ${x.pc} %${j?`<u>${m}</u>`:''}</b>`:`<span class="non">${J.MOT[m]}</span>`};return`<div class="axe"><div class="t">${b(0)}${b(1)}</div><div class="bar"><i style="${x.x>0?'right':'left'}:50%;width:${Math.abs(x.x)/21*50}%"></i><u style="left:${x.pos}%"></u></div><p>${x.dit}</p></div>`}).join('')}</div>
 <div><h2 style="margin-bottom:18px">Avec ta famille</h2>${avec(S.qui)}</div>
 <dl class="trois"><div><dt>Ta force</dt><dd>${force}</dd></div><div><dt>Ce qui te fait du bien</dt><dd>${bien}</dd></div><div><dt>À surveiller</dt><dd>${garde}</dd></div></dl></div></section>`},
famille:()=>{const G=gens();
 if(cache())return message('Les résultats sont encore cachés',CACHES,'<button class="btn" data-va="accueil">Retour à l’accueil</button>');
 if(!G.length)return message('Personne n’a encore fini','Fais le test, et ta carte sera la première.','<button class="btn" data-va="accueil">Faire le test</button>');
 if(G.length===1)return`<section class="w demande">${etat()}<header><div><h1 tabindex="-1" style="font-size:clamp(36px,4.6vw,64px)">Une seule carte pour l’instant</h1><p style="margin-top:12px;font-size:19px">Dès qu’une deuxième personne aura fini, vous pourrez vous comparer.</p></div></header><div class="mains">${face(G[0],'button','data-va="portrait" data-qui="0"')}</div></section>`;
 const a=G[S.a],b=G[S.b],c=J.compare(a.v,b.v),m=J.mots(a,b,c);
 return`<section class="w demande">${etat()}<header><div><h1 tabindex="-1" style="font-size:clamp(36px,4.6vw,64px)">Dans la famille, je demande…</h1><p style="margin-top:12px;font-size:19px">Choisis deux cartes pour les comparer.</p></div></header>
 <div class="mains">${G.map((p,i)=>face(p,'button',`data-choix="${i}" aria-pressed="${i===S.a||i===S.b}"`)).join('')}</div></section>
 <section class="duo" aria-live="polite"><div class="w"><div class="cs">${face(a)}${face(b)}</div><div class="g"><div><h2>${esc(a.n)} et ${esc(b.n)}</h2><p>${J.verdict(c)}</p></div><div><span class="gros">${c.r} %</span><p>de ressemblance</p></div><div class="deux">${m.oui.length?`<div><h3>En commun</h3><ul>${m.oui.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}<div><h3>Où ça peut frotter</h3>${m.non.length?`<ul>${m.non.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p>Rien de particulier.</p>'}</div></div><div><button class="lien" data-va="portrait" data-qui="${S.a}">Portrait de ${esc(a.n)}</button> &nbsp; <button class="lien" data-va="portrait" data-qui="${S.b}">Portrait de ${esc(b.n)}</button></div></div></div></section>
 ${G.length<3?'':`<section class="suite"><div class="w"><div class="fa">${faits().map(([t,o,x])=>`<div><b>${t}</b><div><h3>${esc(o.a.n)} et ${esc(o.b.n)}</h3><span class="vs">${objet(J.type(o.a.v),1)}${objet(J.type(o.b.v),1)}</span></div><p>${esc(x||'')}</p></div>`).join('')}</div>
 <div><h2 style="margin-bottom:10px">Toutes les paires</h2><p style="margin-bottom:20px">${FROTTE}</p><div class="ps">${paires().map(o=>`<button data-paire="${o.i},${o.j}"><span class="v">${objet(J.type(o.a.v),1)}${objet(J.type(o.b.v),1)}</span><span>${esc(o.a.n)} et ${esc(o.b.n)}</span><span class="j"><i style="width:${o.c.r}%"></i></span><b>${o.c.r} %</b></button>`).join('')}</div></div></div></section>`}`}
};

/* ---------- navigation ---------- */
let bloque=false,minut;
const toast=t=>{const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(minut);minut=setTimeout(()=>e.hidden=true,4200)};
const dessine=(doux)=>{const f=doux&&document.querySelector('.mains')?.scrollLeft;document.body.dataset.vue=S.vue;
  $('app').innerHTML=D[S.vue]()+(/portrait|famille|avant/.test(S.vue)?'<nav class="bas"><button class="lien" data-va="accueil">Retour à l’accueil</button></nav>':'');S.marque=null;if(f){const m=document.querySelector('.mains');if(m)m.scrollLeft=f}};
const montre=v=>{S.vue=v;if(v==='accueil'){S.exemple=false;S.nouveau=false;cale()}dessine();scrollTo(0,0);document.querySelector('#app [tabindex="-1"]')?.focus({preventScroll:true})};
const va=(v,remplace)=>{const e={v,qui:S.qui,exemple:v!=='accueil'&&S.exemple};if(S.vue===v||remplace)history.replaceState(e,'');else history.pushState(e,'');montre(v);if(v==='famille')refraichis()};
addEventListener('popstate',e=>{const s=e.state;if(!s||!S.test)return;let v=s.v;
  if(S.vue==='question'&&v!=='question'&&enCours&&A.rep.length){history.pushState({v:'question',qui:S.qui,exemple:false},'');return recule()} // le bouton Retour du téléphone revient à la question d'avant
  S.exemple=!!s.exemple;S.qui=s.qui||0;
  if((v==='question'||v==='avant')&&!A.nom||(v==='question'||v==='avant')&&!enCours)v='accueil';cale();if(v==='portrait'&&!gens().length)v='accueil';montre(v)});
let enCours=false; // un test est commencé ou repris dans cette page

/* ---------- le test ---------- */
const fini=()=>{const v=J.points(A.rep),id=A.refaire?.id||null;A.attente={nom:A.nom,v,id};A.rep=[];A.refaire=null;garde();enCours=false;S.nouveau=false;S.envoi='';S.exemple=false;
  metsGens((S.ouvert?S.gens:[]).filter(p=>p.id!=='attente').map(p=>({...p,n:p.brut||p.n})));S.qui=S.gens.findIndex(p=>p.id===(id||'attente'));S.a=S.qui;S.b=S.qui?0:1;cale();va('portrait',true);transmets()};
let envoiEnCours=false;
const transmets=async()=>{const x=A.attente;if(!x||envoiEnCours)return;envoiEnCours=true;S.envoi='';if(/portrait|famille/.test(S.vue))dessine(true);
  const renomme=id=>{const p=S.gens.find(p=>p.id===(x.id||'attente'));if(p)p.id=id;x.id=id;if(A.attente===x)garde()};
  try{const id=await envoie(ID,x.id,x.nom,x.v,renomme);
    A.miens=[...A.miens.filter(y=>y!==id),id];const encore=A.attente!==x;A.carte={id,nom:x.nom,v:x.v};if(!encore)A.attente=null;garde();envoiEnCours=false;if(encore)return transmets(); // un autre test a été fini pendant l'envoi
    if(!S.exemple&&/portrait|famille|accueil/.test(S.vue)&&!(S.vue==='accueil'&&document.activeElement?.id==='prenom'))dessine(true);refraichis()}
  catch(e){envoiEnCours=false;S.envoi=e.code==='plein'?'plein':/permission|not-found/.test(e.code||'')?'refus':'panne';if(/portrait|famille/.test(S.vue))dessine(true)}};
const repondre=i=>{if(bloque||S.vue!=='question')return;bloque=true;const b=document.querySelector(`[data-rep="${i}"]`);b?.setAttribute('aria-pressed','true');document.body.classList.add('joue');
  const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
  setTimeout(()=>{document.body.classList.remove('joue');bloque=false;if(S.vue!=='question')return;const{a,i:n}=J.ORDRE[A.rep.length];A.rep.push(J.ECH[i][0]*J.Q[a][n][1]||0);if(A.rep.length===28)return fini();garde();va('question')},calme?80:170)};
const recule=()=>{if(bloque)return;if(!A.rep.length)return va('avant');const x=A.rep.pop(),{a,i}=J.ORDRE[A.rep.length];garde();S.marque=J.ECH.findIndex(([p])=>(p*J.Q[a][i][1]||0)===x);va('question')};
const commence=async n=>{const e=$('err'),dit=t=>{e.innerHTML=t;e.hidden=false;$('prenom').focus()};
  if(!n)return dit('Écris ton prénom pour que la famille te reconnaisse.');
  const b=document.querySelector('#f .btn');b.disabled=true;b.textContent='Un instant…';try{const L=S.ouvert&&await Promise.race([lisPersonnes(ID),new Promise(o=>setTimeout(o,4000))]);if(L)metsGens(L)}catch{}b.disabled=false;b.textContent='Commencer le test';
  const i=S.gens.findIndex(p=>norme(p.n)===norme(n)&&p.id!==A.refaire?.id);
  if(i>=0)return dit(`Il y a déjà une carte au nom de ${esc(S.gens[i].n)}. Si c’est une autre personne, ajoute une lettre, par exemple ${esc(n.slice(0,21))} B. <button type="button" class="lien" data-va="portrait" data-qui="${i}">C’est moi, voir ma carte</button>`);
  A.nom=n;A.rep=[];garde();enCours=true;va('avant')};

/* ---------- la carte à garder, en image ---------- */
const carte=async p=>{const t=J.type(p.v),c=coul(t),e=enc(c),W=1000,H=1400,k=document.createElement('canvas');k.width=W;k.height=H;const x=k.getContext('2d');
  const im=new Image;im.src=ANIMAUX+t+'.webp';await Promise.all([im.decode(),document.fonts?.load('80px "Young Serif"'),document.fonts?.load('700 40px "Instrument Sans Variable"')]);
  const rond=(a,b,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h);x.closePath()};
  rond(0,0,W,H,64);x.fillStyle='#fffdf8';x.fill();x.save();rond(30,30,W-60,H-60,36);x.clip();x.fillStyle=c;x.fillRect(0,0,W,H);
  const w=W-60,s=Math.min(im.width,im.height);x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,30,30,w,w);x.restore();x.fillStyle=e;x.textBaseline='alphabetic';
  const ecris=(txt,police,taille,y,large=W-180)=>{do x.font=police.replace('$',taille);while(x.measureText(txt).width>large&&(taille-=2)>16);x.fillText(txt,90,y)};
  ecris(p.n,'700 $px "Instrument Sans Variable",sans-serif',50,1070);ecris(t,'$px "Young Serif",serif',170,1220);ecris(lettres(t),'600 $px "Instrument Sans Variable",sans-serif',38,1310);
  const blob=await new Promise(r=>k.toBlob(r,'image/png'));if(!blob)throw Error('image');
  const f=new File([blob],`${norme(p.n).replace(/[^a-z0-9]+/g,'-')||'portrait'}-${t}.png`,{type:'image/png'});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{return await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);toast('Ta carte est téléchargée.')};

/* ---------- gestes ---------- */
addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.rep)return repondre(+d.rep);
  if('retour'in d)return recule();
  if('ouvre'in d)return ouvreTest();
  if('envoie'in d)return transmets();
  if('exemple'in d){S.exemple=true;S.qui=0;S.a=0;S.b=1;return va('famille')}
  if('zero'in d){A.rep=[];garde();enCours=true;return va('avant')}
  if('nouveau'in d){S.nouveau=true;A.nom='';A.refaire=null;garde();dessine();return $('prenom').focus()}
  if(d.refaire){const p=S.gens.find(p=>p.id===d.refaire);A.refaire={id:p.id,nom:p.brut};A.nom=p.brut;garde();S.nouveau=false;enCours=true;return va('avant')}
  if('carte'in d)return void carte(gens()[S.qui]).catch(()=>toast('L’image n’a pas pu être faite. Tu peux prendre une capture d’écran.'));
  if(d.va){if(d.qui)S.qui=+d.qui;if(d.va==='question'){enCours=true;prepare().catch(()=>{})}return va(d.va)}
  if(d.choix){const i=+d.choix;if(i===S.a||i===S.b)return;S.a=S.b;S.b=i;dessine(true);return document.querySelector(`[data-choix="${i}"]`)?.focus({preventScroll:true})}
  if(d.paire){[S.a,S.b]=d.paire.split(',').map(Number);dessine(true);document.querySelector('.duo').scrollIntoView({block:'center'});document.querySelector(`[data-paire="${d.paire}"]`)?.focus({preventScroll:true})}});
addEventListener('submit',e=>{e.preventDefault();commence($('prenom').value.replace(/\s+/g,' ').trim())});
addEventListener('keydown',e=>{if(S.vue==='question'&&/^[1-5]$/.test(e.key)&&!e.repeat)repondre(e.key-1)});
addEventListener('online',transmets);
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;transmets();if(/accueil|famille|portrait/.test(S.vue))refraichis()});
// Le jour de la réunion, la page s'ouvre toute seule quelques secondes après l'ouverture des résultats.
setInterval(()=>{if(!document.hidden&&S.test&&!S.ouvert&&/accueil|famille|portrait/.test(S.vue))refraichis()},10000);

const ouvreTest=async()=>{if(!ID)return montre('absent');montre('charge');
  try{const x=await lisTout();if(!x)return montre('absent');applique(x);history.replaceState({v:'accueil',qui:0},'');montre('accueil');transmets();retrouve()}catch{montre('panne')}};
document.title=TITRE;ouvreTest();
