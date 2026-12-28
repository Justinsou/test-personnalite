// L'envoi d'une carte, chargé à part parce que Firebase est lourd.
// La connexion anonyme est invisible. Elle sert seulement à prouver que c'est le même appareil qui modifie sa réponse.
import{initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,inMemoryPersistence,signInAnonymously,connectAuthEmulator}from'firebase/auth';
import{doc,getDoc,setDoc,serverTimestamp}from'firebase/firestore/lite';
import{ouvre}from'./base.js';
import{LOCAL}from'./config.js';
let pret,auth,db;
const debut=()=>pret??=ouvre().then(x=>{db=x.db;auth=initializeAuth(x.app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence,inMemoryPersistence]});if(LOCAL)connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true})}).catch(e=>{pret=null;throw e});
window.ENVOI={
  connecte:async()=>{await debut();await auth.authStateReady();return(auth.currentUser||(await signInAnonymously(auth)).user).uid},
  // Un appareil peut toujours lire ses propres cartes, même quand les résultats sont cachés.
  mienne:async(test,fiche)=>{const s=await getDoc(doc(db,'tests',test,'personnes',fiche));return s.exists()?{nom:s.data().nom,v:s.data().v}:null},
  ecris:(test,fiche,nom,v)=>setDoc(doc(db,'tests',test,'personnes',fiche),{nom,v,fait:serverTimestamp()})};
