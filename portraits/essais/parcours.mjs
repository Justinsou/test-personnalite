// Parcours complet sur les émulateurs, dans un navigateur simulé (jsdom) : node essais/parcours.mjs
import{JSDOM,VirtualConsole}from'jsdom';
const B='http://localhost:5000',dodo=ms=>new Promise(r=>setTimeout(r,ms));let n=0,rate=0,erreurs=[];
const v=(t,ok,x='')=>{n++;if(!ok)rate++;console.log(ok?'ok   ':'RATÉ ',t,ok?'':x)};
const ouvre=async(chemin,memoire={},horsLigne={v:false})=>{const vc=new VirtualConsole;vc.on('jsdomError',e=>{if(!/Not implemented/.test(e.message))erreurs.push(e.message+' '+(e.detail?.stack||''))});vc.on('error',(...a)=>erreurs.push(a.join(' ')));
  const d=await JSDOM.fromURL(B+chemin,{runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){Object.entries(memoire).forEach(([k,x])=>w.localStorage.setItem(k,x));
    w.fetch=(u,o)=>horsLigne.v&&!String(u).startsWith('/')?Promise.reject(new w.TypeError('Failed to fetch')):fetch(new URL(u,B),o);w.Headers=Headers;w.Request=Request;w.Response=Response;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.AbortController=AbortController;w.AbortSignal=AbortSignal;
    w.matchMedia=q=>({matches:/reduce/.test(q),addEventListener(){}});w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{}}});
  const w=d.window,D=w.document,p={w,D,txt:()=>D.getElementById('app').textContent.replace(/\s+/g,' '),
    att:async(f,q='')=>{for(let i=0;i<120;i++){try{if(typeof f==='string'?p.txt().includes(f):f())return true}catch{}await dodo(50)}console.log('   attente dépassée',q||f,'|',p.txt().slice(0,300));return false},
    clic:s=>{const e=D.querySelector(s);if(!e){console.log('   absent',s,p.txt().slice(0,200));return}e.click()},
    ecris:(id,t)=>{D.getElementById(id).value=t;D.getElementById('f').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}))},
    mem:()=>Object.fromEntries(Object.keys(w.localStorage).map(k=>[k,w.localStorage.getItem(k)])),horsLigne};return p};
const jeton=(m,sub)=>JSON.stringify({sub,email:m,email_verified:true});
const reponds=async(p,choix,de=0,a=28)=>{for(let k=de;k<a;k++){await p.att(`Question ${k+1} sur 28`);p.clic(`[data-rep="${choix(k)}"]`);await p.att(()=>k===27||p.txt().includes(`Question ${k+2} sur 28`))}};

// gestion
const G=await ouvre('/gestion');v('gestion demande la connexion',await G.att('Me connecter avec Google'));
await G.w.essaiEntre(jeton('autre@exemple.test','9'));v('un autre compte est refusé',await G.att('Ce compte n’a pas accès'));G.clic('[data-sors]');await G.att('Me connecter avec Google');
await G.w.essaiEntre(jeton('admin@exemple.test','1'));v('ton compte entre',await G.att('Tes tests'));
const nom='Essai '+Date.now();G.ecris('nom',nom);v('un test se crée',await G.att(nom));
const sec=()=>[...G.D.querySelectorAll('.test')].find(s=>s.textContent.includes(nom)),url=sec().querySelector('.adr').textContent,che=new URL(url).pathname;v('le lien a 24 caractères au hasard',/^\/t\/[A-Za-z0-9]{24}$/.test(che),che);
// Marie
let M=await ouvre(che);v('Marie ouvre le lien sans compte',await M.att('Commencer le test'));v('titre',M.D.title==='PorTraits, test de personnalité');v('logo affiché',!!M.D.querySelector('h1 img[src="/img/logo.svg"]'));
v('aucune trace des anciens titres ni de la courtepointe',!/courtepointe|La charpente|La grande table/i.test(M.txt()));
M.ecris('prenom','  ');v('nom vide refusé',await M.att('Écris ton prénom pour que')&&!M.D.getElementById('err').hidden);
M.ecris('prenom','Marie');v('message avant le test',await M.att('Réponds comme tu es'));v('avis sur qui voit les portraits',M.txt().includes('ouvrira les résultats'));M.clic('[data-va=question]');
await reponds(M,k=>k%5,0,12);await M.att('Question 13 sur 28');M.clic('[data-retour]');await M.att('Question 12 sur 28');v('retour en arrière garde le choix',M.D.querySelector('[aria-pressed=true]')?.dataset.rep==='1',M.D.querySelector('.ech').innerHTML.slice(0,200));M.clic('[data-rep="1"]');await M.att('Question 13 sur 28');
let mem=M.mem();M.w.close();M=await ouvre(che,mem);v('test interrompu puis repris au même endroit',await M.att('Reprendre à la question 13'));M.clic('[data-va=question]');await reponds(M,k=>k%5,12);
v('portrait de Marie',await M.att('Ce qui te ressemble'));const J=M.w.eval('J'),rep=[...Array(28).keys()].map(k=>{const{a,i}=J.ORDRE[k];return J.ECH[k%5][0]*J.Q[a][i][1]||0}),att=J.type(J.points(rep));v('même résultat que le calcul d’origine ('+att+')',M.D.querySelector('.port h1').textContent===att);
v('envoi terminé',await M.att(()=>!M.D.querySelector('.etat')));v('caché : son portrait, pas ceux des autres',M.txt().includes('résultats des autres sont cachés')&&!M.D.querySelector('.actes [data-va=famille]'));
v('les 28 réponses sont effacées de l’appareil',JSON.parse(M.mem()['test:'+che.slice(3)]).rep.length===0);
// deuxième appareil, même prénom, panne de réseau
const P=await ouvre(che);await P.att('Commencer le test');v('caché : aucun nom ne paraît',!P.txt().includes('Marie')&&!P.D.querySelector('.noms'));P.ecris('prenom','Marie B.');await P.att('Réponds comme');P.clic('[data-va=question]');await reponds(P,k=>(k*3+1)%5,0,27);
P.horsLigne.v=true;await P.att('Question 28 sur 28');P.clic('[data-rep="4"]');v('sans réseau : portrait gardé et message',await P.att('n’est pas encore envoyé'));
let pm=P.mem();P.w.close();const P2=await ouvre(che,pm);v('envoyé tout seul au retour',await P2.att(()=>JSON.parse(P2.mem()['test:'+che.slice(3)]).attente===null));v('page d’accueil : ton portrait est prêt',await P2.att('Marie B., ton portrait est prêt'));
v('caché : pas de lien vers la famille',!P2.D.querySelector('[data-va=famille]'));P2.clic('[data-va=portrait]');await P2.att('Ce qui te ressemble');v('caché : la page de Marie B. ne contient pas les autres',P2.w.eval('document.body.textContent').split('Marie').length===P2.w.eval('document.body.textContent').split('Marie B.').length);P2.clic('[data-va=accueil]');
// refaire
mem=M.mem();M.w.close();M=await ouvre(che,mem);await M.att('ton portrait est prêt');M.clic('[data-refaire]');await M.att('Réponds comme');M.clic('[data-va=question]');await reponds(M,()=>4);await M.att('Ce qui te ressemble');await M.att(()=>!M.D.querySelector('.etat'));
await G.w.location; const lisG=async()=>{const g=await ouvre('/gestion',G.mem());await g.att(nom);return g};let G2=await lisG();const cartes=()=>[...[...G2.D.querySelectorAll('.test')].find(s=>s.textContent.includes(nom)).querySelectorAll('li')];
v('refaire remplace la carte, sans doublon',cartes().length===2,cartes().map(x=>x.textContent).join('|'));v('la gestion reste connectée',G2.txt().includes('Tes tests'));
// autre personne, même appareil, nom hostile
M.clic('[data-va=accueil]');await M.att('ton portrait est prêt');M.clic('[data-nouveau]');M.ecris('prenom','<img src=x>');await M.att('Réponds comme');M.clic('[data-va=question]');await reponds(M,()=>0);await M.att('Ce qui te ressemble');await M.att(()=>!M.D.querySelector('.etat'));
v('gestion : qui a fini, sans les résultats',await(async()=>{G2=await lisG();return cartes().length===3&&cartes().every(x=>/a fini/.test(x.textContent)&&!/[EI][SN][TF][JP]/.test(x.textContent))})());
const sec2=()=>[...G2.D.querySelectorAll('.test')].find(s=>s.textContent.includes(nom));sec2().querySelector('[data-demande]').click();await G2.att('Oui, ouvrir les résultats');v('ouvrir demande une confirmation',G2.txt().includes('Résultats cachés')===false||!!G2.D.querySelector('[data-ouvre]'));G2.clic('[data-ouvre]');v('résultats ouverts',await G2.att(()=>sec2().textContent.includes('Résultats ouverts')));
v('une page déjà ouverte se met à jour toute seule',await(async()=>{for(let i=0;i<4;i++)if(await P2.att(()=>P2.D.querySelectorAll('.noms [data-qui]').length===3))return true})());
[...P2.D.querySelectorAll('.noms [data-qui]')].find(b=>b.textContent==='Marie').click();v('cliquer sur un nom montre son portrait',await P2.att(()=>P2.D.querySelector('.port .leg b').textContent==='Marie'));
const Z=await ouvre(che);v('ouvert : un appareil neuf voit les noms',await Z.att(()=>Z.D.querySelectorAll('.noms [data-qui]').length===3));v('les tuiles ne dévoilent aucun portrait',!/[EI][SN][TF][JP]/.test(Z.txt())&&!Z.D.querySelector('.noms img'));Z.clic('.noms [data-nouveau]');Z.ecris('prenom','marié');v('ouvert : même prénom signalé',await Z.att('Il y a déjà une carte au nom de Marie'));
v('ouvert pendant qu’on regarde son portrait : les noms prennent l’écran',await M.att(()=>M.D.querySelector('.noms [data-va=famille]')||(M.w.document.dispatchEvent(new M.w.Event('visibilitychange')),false)));M.clic('.noms [data-va=famille]');v('la famille : une carte et une force par personne',await M.att(()=>M.D.querySelectorAll('.mains .c').length===3&&M.D.querySelectorAll('.apport li').length===3));v('aucun pourcentage ni classement',!/%|ressemblent|différents|frott/.test(M.txt()));v('un prénom ne peut pas injecter de code',!M.D.querySelector('img[src=x]'));
M.clic('.mains [data-qui="1"]');v('toucher une carte ouvre le portrait',await M.att(()=>M.D.querySelector('.port .traits')));v('aucun pourcentage sur le portrait',!M.txt().includes('%'));M.w.history.back();await M.att(()=>M.D.querySelector('.apport'));
M.w.history.back();v('bouton retour du téléphone',await M.att('Les résultats sont ouverts'));
M.clic('[data-nouveau]');M.clic('[data-exemple]');v('exemple marqué comme inventé',await M.att('Ces personnes sont inventées'));
// suppression
G2=await lisG();let li=cartes().find(x=>x.textContent.includes('<img'));v('la gestion montre le nom hostile en texte',!!li);li.querySelector('[data-sup]').click();await G2.att('Oui, supprimer pour toujours');G2.clic('[data-oui]');v('supprimer une carte',await G2.att(()=>cartes().length===2));
const[]=[];[...G2.D.querySelectorAll('.test')].find(s=>s.textContent.includes(nom)).querySelector(':scope>div:last-child [data-sup]').click();G2.clic('[data-non]');v('annuler ne supprime rien',G2.txt().includes(nom));
[...G2.D.querySelectorAll('.test')].find(s=>s.textContent.includes(nom)).querySelector(':scope>div:last-child [data-sup]').click();G2.clic('[data-oui]');v('supprimer un test au complet',await G2.att(()=>!G2.txt().includes(nom)));
const X=await ouvre(che);v('le lien supprimé ne mène plus à rien',await X.att('Ce lien ne mène à aucun test'));
const R=await ouvre('/');v('l’adresse sans lien ne montre rien',await R.att('Ce lien ne mène à aucun test'));
const reste=await(await fetch('http://127.0.0.1:8080/v1/projects/demo-portraits/databases/(default)/documents'+che.replace('/t/','/tests/')+'/personnes',{headers:{Authorization:'Bearer owner'}})).json();v('aucune carte ne reste dans la base',!reste.documents);
v('aucune erreur de code',!erreurs.length,erreurs.slice(0,3).join('\n'));
console.log(`${n-rate} sur ${n}`);process.exit(rate?1:0);
