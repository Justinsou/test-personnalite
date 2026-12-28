/* Copié tel quel du dépôt Justinsou/test-personnalite (index.html, commit 6ed03e4) : contenu, calcul et dessin des carrés. Ne pas modifier. */
const J=(()=>{
/* ---------- contenu ---------- */
// Axes : 0 E/I, 1 S/N, 2 T/F, 3 J/P. Valeur positive = première lettre (E, S, T, J).
const LET=['EI','SN','TF','JP'];
const MOT={E:'Vers les autres',I:'Vers soi',S:'Concret',N:'Imagination',T:'Tête',F:'Cœur',J:'Prévu',P:'Improvisé'};
const DIT={E:"Voir du monde te donne de l'énergie.",I:"Le calme te redonne de l'énergie.",S:"Tu te fies au concret et à l'expérience.",N:"Tu vois d'abord les idées et les possibilités.",
T:"Tu décides surtout avec ta tête.",F:"Tu décides surtout avec ton cœur.",J:"Tu aimes que ce soit prévu et réglé.",P:"Tu aimes garder tes options ouvertes."};
// [affirmation, sens] : 1 = « d'accord » tire vers la première lettre, -1 vers la deuxième
const Q=[
[["Après une grosse semaine, voir du monde me redonne de l'énergie.",1],
 ["Dans un souper de famille, j'aime mieux jaser à deux dans un coin que parler à toute la table.",-1],
 ["Mes idées se précisent quand j'en parle à voix haute.",1],
 ["Quand on m'appelle sans prévenir, j'aime mieux laisser sonner et écrire plus tard.",-1],
 ["Dans un groupe où je ne connais personne, je vais me présenter.",1],
 ["Mon voyage de rêve se fait en tout petit comité, loin des foules.",-1],
 ["On sait vite ce que je pense.",1]],
[["Pour assembler un meuble, je suis les étapes dans l'ordre.",1],
 ["Quand je raconte ma journée, je parle plus de mes impressions que des détails.",-1],
 ["Les conversations qui commencent par « imagine si… » m'allument.",-1],
 ["Pour apprendre, il me faut un exemple concret avant la théorie.",1],
 ["Pendant une marche, je suis dans mes pensées et je remarque peu ce qu'il y a autour.",-1],
 ["Une recette de famille, ça se fait exactement comme grand-maman la faisait.",1],
 ["Je me fie à ce que j'ai vécu plus qu'à mes pressentiments.",1]],
[["Quand quelqu'un me confie un problème, je cherche tout de suite une solution.",1],
 ["Si un proche chante faux, je trouve quelque chose de gentil à dire plutôt que la vérité.",-1],
 ["Devant une décision difficile, la logique passe avant les émotions.",1],
 ["Dans une chicane, faire la paix compte plus que savoir qui a raison.",-1],
 ["On me fait plus plaisir en disant que je raisonne bien qu'en disant que je suis une bonne personne.",1],
 ["Quand un tout-petit joue avec nous, j'adoucis les règles pour lui.",-1],
 ["Un film triste me serre facilement la gorge.",-1]],
[["Avant un départ, ma valise est prête d'avance.",1],
 ["Une fin de semaine sans aucun plan, c'est le bonheur.",-1],
 ["C'est à la dernière minute que je travaille le mieux.",-1],
 ["Un changement de plan de dernière minute me dérange, même si c'est pour mieux.",1],
 ["Mon coin est en désordre, mais je m'y retrouve.",-1],
 ["Au restaurant, je choisis vite et je n'y pense plus.",1],
 ["J'aime finir un projet avant d'en commencer un autre.",1]]];
// nom, portrait, force, ce qui fait du bien, à surveiller
const T={
ISTJ:["La charpente","On ne la voit pas toujours, mais c'est elle qui tient la maison debout. Quand tu dis que ce sera fait, c'est fait.","La parole tenue et la mémoire des choses.","Un plan clair et du temps pour bien faire.","Tout porter sans dire que c'est lourd."],
ISFJ:["La couverture chaude","Tu remarques qui a froid avant que la personne le sache. Ta façon d'aimer passe par les petits gestes.","Prendre soin sans faire de bruit.","Un merci sincère et une maison calme.","Dire oui quand tu penses non."],
INFJ:["La lampe de chevet","Une lumière douce, qui éclaire en profondeur. Tu comprends souvent les gens avant qu'ils aient fini leur phrase.","Lire entre les lignes.","Une longue conversation vraie, puis du silence.","Attendre qu'on devine ce que tu ressens."],
INTJ:["Le plan de la maison","Tu vois déjà la maison finie quand les autres regardent le terrain. Tu aimes les idées qui se tiennent.","Voir loin et construire en conséquence.","Un projet ambitieux et la paix pour y penser.","Oublier d'expliquer le plan aux autres."],
ISTP:["Le coffre à outils","Peu de mots, mais le bon outil au bon moment. Tu aimes comprendre comment ça marche en le démontant.","Garder ton calme quand ça brise.","De la liberté et quelque chose à réparer.","Disparaître dans l'atelier quand ça chauffe."],
ISFP:["Le jardin","Tu pousses à ta façon, en couleurs, sans demander la permission. Le beau et le vrai comptent plus que le bruit.","Rendre un moment beau et simple.","Créer de tes mains, sans pression.","Garder pour toi ce qui t'a blessé."],
INFP:["La cabane dans l'arbre","Un monde entier là-haut, et on y entre sur invitation. Tu tiens à tes valeurs plus qu'à avoir raison.","Une imagination qui a du cœur.","Du temps à rêver et des gens sincères.","Prendre une remarque pour un jugement."],
INTP:["Le grenier","Plein de trésors, de boîtes ouvertes et de questions passionnantes. Tu peux creuser une idée jusqu'à minuit.","Poser la question à laquelle personne ne pensait.","Un mystère à résoudre et personne qui presse.","Oublier le souper sur le feu."],
ESTP:["Le trampoline","Avec toi, ça bouge tout de suite. Tu apprends en sautant et tu réagis plus vite que tout le monde.","Agir pendant que les autres hésitent.","De l'action et un défi concret.","Sauter avant de regarder qui est dessous."],
ESFP:["La chaîne stéréo","La pièce change quand tu montes le son. Tu as le don de rendre un mardi ordinaire mémorable.","Mettre du plaisir partout.","Du monde, de la musique, du présent.","Remettre à demain ce qui est plate."],
ENFP:["La guirlande de lumières","Tu t'allumes pour mille idées et ça éclaire tout le monde. Chaque personne t'intéresse pour vrai.","Donner aux autres le goût d'oser.","De la nouveauté et des gens qui embarquent.","Dix projets commencés, deux finis."],
ENTP:["L'établi d'inventions","« Et si on essayait autrement? » C'est ta phrase préférée. Tu débats pour le plaisir de voir l'idée grandir.","Trouver une troisième solution.","Un bon débat et un problème neuf.","Argumenter quand l'autre voulait un câlin."],
ESTJ:["Le calendrier du frigo","Grâce à toi, on sait qui fait quoi et à quelle heure on part. Tu fais avancer les choses pour vrai.","Organiser le chaos.","Des engagements clairs et respectés.","Diriger même en vacances."],
ESFJ:["La grande table","Tout le monde y a sa place, et tu sais qui n'aime pas les oignons. Tu gardes la famille ensemble.","Rassembler et accueillir.","Une maison pleine et de la gratitude.","T'oublier en servant les autres."],
ENFJ:["Le foyer","On se rapproche de toi sans trop savoir pourquoi. Tu vois ce que chacun pourrait devenir et tu l'encourages.","Faire grandir les autres.","Des liens vrais et une cause commune.","Vouloir réparer ce qui ne t'appartient pas."],
ENTJ:["Le grand escalier","Avec toi, on monte d'un étage. Tu vois l'objectif, tu traces le chemin et tu entraînes le monde.","Décider et mobiliser.","Un défi à la hauteur et une équipe qui suit.","Monter trop vite pour les autres."]};
// Écarts : a est du côté de la première lettre, b de la deuxième
const OPP=[(a,b)=>`${a} se recharge avec du monde, ${b} dans le calme.`,(a,b)=>`${a} veut du concret, ${b} part dans les idées.`,
 (a,b)=>`${a} cherche une solution, ${b} pense d'abord aux émotions.`,(a,b)=>`${a} aime que ce soit prévu, ${b} préfère improviser.`];
const TROP={E:"Tout le monde parle en même temps.",I:"Personne ne dit quand ça ne va pas.",T:"Personne ne veut lâcher son argument.",J:"Les deux veulent mener l'horaire.",P:"Chacun attend que l'autre organise.",N:"Les idées fusent, mais les détails se perdent."};
const PAREIL={E:"Les deux aiment voir du monde.",I:"Les deux ont besoin de calme.",S:"Les deux aiment le concret.",N:"Les deux aiment imaginer.",T:"Les deux se parlent franchement.",F:"Les deux écoutent leur cœur.",J:"Les deux aiment que ce soit prévu.",P:"Les deux aiment improviser."};
const EXEMPLE=[["Jeanne",[15,9,-13,11]],["Marcel",[-11,17,13,15]],["Sophie",[13,-15,-9,-13]],["Théo",[-15,-13,7,-17]],["Alex",[17,7,11,-9]],["Rosalie",[-7,-9,-17,5]]];

/* ---------- calcul (v : entiers impairs de -21 à 21) ---------- */
const MAX=21,ABC='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const type=v=>v.map((x,i)=>LET[i][x>0?0:1]).join('');
const encode=v=>{let n=v.reduce((s,x)=>s*22+(x+MAX)/2,0),d=[];for(let i=0;i<4;i++){d.unshift(n%32);n=Math.floor(n/32)}
  d.push((d[0]+3*d[1]+5*d[2]+7*d[3]+11)%32);return d.map(i=>ABC[i]).join('')};
const decode=s=>{s=s.toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(/^[EI][SN][TF][JP]$/.test(s))return{v:[...s].map((c,i)=>LET[i][0]===c?11:-11),approx:true};
  const d=[...s].map(c=>ABC.indexOf(c));
  if(d.length!==5||d.includes(-1)||(d[0]+3*d[1]+5*d[2]+7*d[3]+11)%32!==d[4])return null;
  let n=d.slice(0,4).reduce((t,x)=>t*32+x,0);if(n>=22**4)return null;
  const v=[];for(let i=0;i<4;i++){v.unshift((n%22)*2-MAX);n=Math.floor(n/22)}return{v}};
const PD=[.2,.3,.2,.3],PM={E:.15,I:.08,S:0,N:.05,T:.22,F:0,J:.3,P:.12};
const compare=(a,b)=>{let ecart=0,fd=0,fs=0;const ax=[];
  for(let i=0;i<4;i++){const x=a[i]/MAX,y=b[i]/MAX,d=Math.abs(x-y)/2,l=LET[i][x>0?0:1];ecart+=d/4;fd+=d*PD[i];
    let trop=0;if(x*y>0)trop=Math.max(0,Math.min(Math.abs(x),Math.abs(y))-.3)/.7*PM[l];
    fs+=trop;ax.push({i,l,opp:x*y<0,d,trop})}
  return{r:Math.round(100-100*ecart),e:Math.round(100-85*fd-60*fs),ax}};
const mots=(a,b,c)=>{const A=val(a),n=x=>A[x.i]>0?OPP[x.i](a.n,b.n):OPP[x.i](b.n,a.n);
  const f=c.ax.map(x=>({x,p:x.opp?x.d*PD[x.i]:x.trop})).filter(o=>o.x.opp?o.x.d>.2:o.p>.04).sort((p,q)=>q.p-p.p);
  return{oui:c.ax.filter(x=>!x.opp).sort((p,q)=>p.d-q.d).map(x=>PAREIL[x.l]),non:f.map(({x})=>x.opp?n(x):TROP[x.l])}};
const verdict=c=>(c.r>=74?'Se ressemblent beaucoup':c.r>=57?'Se ressemblent un peu':'Très différents')+(c.e>=75?', et ça coule':c.e>=61?', ça frotte un peu':', et ça peut frotter');

/* ---------- dessin d'un carré ---------- */
const C={jaune:'#ffb81f',creme:'#fff3d6',prune:'#5a1f4d',teal:'#0c7c79',menthe:'#a8e6d5',rouge:'#dd3f2b',rose:'#ff9fb1',bleu:'#3558d4',ciel:'#b5d0ff'};
const quart=(i,x)=>{const f=Math.abs(x)>=9,p=x>0;let g='';
  if(i===0){const[a,b]=f?[C.jaune,C.prune]:[C.creme,C.jaune];g=`<path fill="${a}" d="M0 0h50v50H0z"/>`+(p
    ?[0,1,2,3].map(k=>{const t=k*Math.PI/6+.09,u=t+.34,s=n=>(50-70*n).toFixed(1);return`<path fill="${b}" d="M50 50L${s(Math.cos(t))} ${s(Math.sin(t))}L${s(Math.cos(u))} ${s(Math.sin(u))}z"/>`}).join('')+`<circle cx="50" cy="50" r="15" fill="${C.rouge}"/>`
    :[42,31,20,9].map((r,k)=>`<circle cx="50" cy="50" r="${r}" fill="${[b,a,C.rose,b][k]}"/>`).join(''))}
  if(i===1){const[a,b]=f?[C.teal,C.menthe]:[C.menthe,C.teal];g=`<path fill="${a}" d="M0 0h50v50H0z"/>`+(p
    ?`<path fill="${b}" d="M5 5h18v18H5zM27 27h18v18H27z"/><path fill="${C.jaune}" d="M27 5h18v18H27zM5 27h18v18H5z"/>`
    :`<path fill="${b}" d="M25 3l6 16 16 6-16 6-6 16-6-16-16-6 16-6z"/><path fill="${C.jaune}" d="M25 16l9 9-9 9-9-9z"/>`)}
  if(i===2){const[a,b]=f?[C.rouge,C.rose]:[C.rose,C.rouge];g=`<path fill="${a}" d="M0 0h50v50H0z"/>`+(p
    ?`<path fill="${b}" d="M0 0h16L0 16zM33 0h17L0 50V33zM50 17v16L33 50H17z"/><path fill="${C.creme}" d="M50 42v8h-8z"/>`
    :`<path fill="${b}" d="M25 44C8 32 4 24 4 17 4 5 20 3 25 14 30 3 46 5 46 17c0 7-4 15-21 27z"/><circle cx="25" cy="23" r="6" fill="${C.creme}"/>`)}
  if(i===3){const[a,b]=f?[C.bleu,C.ciel]:[C.ciel,C.bleu];g=`<path fill="${a}" d="M0 0h50v50H0z"/>`+(p
    ?`<path fill="${b}" d="M6 6h38v38H6z"/><path fill="${a}" d="M13 13h24v24H13z"/><path fill="${C.jaune}" d="M20 20h10v10H20z"/>`
    :`<path fill="${b}" d="M25 25C25 8 12 4 3 5c2 12 9 20 22 20zM25 25c17 0 21-13 20-22-12 2-20 9-20 22zM25 25c0 17 13 21 22 20-2-12-9-20-22-20zM25 25C8 25 4 38 5 47c12-2 20-9 20-22z"/><circle cx="25" cy="25" r="6" fill="${C.jaune}"/>`)}
  return g+`<path fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1" stroke-dasharray="3 2.4" d="M2.5 2.5h45v45h-45z"/>`};
const carre=v=>v.map((x,i)=>`<svg x="${i%2*50}" y="${(i>>1)*50}" width="50" height="50" viewBox="0 0 50 50">${quart(i,x)}</svg>`).join('');
const bloc=(v,alt='')=>`<svg viewBox="0 0 100 100" ${alt?`role="img" aria-label="${alt}"`:'aria-hidden="true"'}>${carre(v)}</svg>`;


const ORDRE=[...Array(28).keys()].map(k=>({a:(k+(k>>2))%4,i:k>>2}));
const points=rep=>{const v=[0,0,0,0],der=[1,1,1,1];rep.forEach((x,k)=>{const a=ORDRE[k].a;v[a]+=x;if(x)der[a]=Math.sign(x)});
  return v.map((s,a)=>s%2?s:s?s-Math.sign(s):der[a])}; // toujours impair : jamais d'égalité, et le format des codes reste le même

const ECH=[[-3,"Pas du tout d'accord"],[-1,"Plutôt pas d'accord"],[0,'Entre les deux'],[1,"Plutôt d'accord"],[3,"Tout à fait d'accord"]];
const val=p=>p.v;
return{LET,MOT,DIT,Q,T,MAX,EXEMPLE,ORDRE,ECH,type,points,encode,decode,compare,mots,verdict,bloc,carre,C};
})();
