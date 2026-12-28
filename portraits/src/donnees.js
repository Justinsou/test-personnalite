// Tout ce que la page du test lit ou écrit en ligne.
import{initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,inMemoryPersistence,signInAnonymously,connectAuthEmulator}from'firebase/auth';
import{doc,collection,getDoc,getDocs,setDoc,serverTimestamp}from'firebase/firestore/lite';
import{ouvre,LOCAL}from'./base.js';
let pret,auth,db;
const debut=()=>pret??=ouvre().then(x=>{db=x.db;auth=initializeAuth(x.app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence,inMemoryPersistence]});if(LOCAL)connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true})}).catch(e=>{pret=null;throw e});
export const lisTest=async id=>{await debut();const s=await getDoc(doc(db,'tests',id));return s.exists()?s.data():null};
export const lisPersonnes=async id=>{await debut();const s=await getDocs(collection(db,'tests',id,'personnes'));
  return s.docs.map(d=>({id:d.id,n:d.data().nom,v:d.data().v,t:d.data().fait?.toMillis()||0})).sort((a,b)=>a.t-b.t||(a.id<b.id?-1:1))};
// La connexion anonyme est invisible. Elle sert seulement à prouver que c'est le même appareil qui modifie sa réponse.
export const envoie=async(test,fiche,nom,v)=>{await debut();await auth.authStateReady();
  const uid=(auth.currentUser||(await signInAnonymously(auth)).user).uid;
  if(!fiche||fiche.split('-')[0]!==uid){const pris=new Set((await lisPersonnes(test)).map(p=>p.id));fiche=[1,2,3,4,5,6,7,8,9].map(k=>uid+'-'+k).find(x=>!pris.has(x));if(!fiche)throw Error('plein')}
  await setDoc(doc(db,'tests',test,'personnes',fiche),{nom,v,fait:serverTimestamp()});return fiche};
