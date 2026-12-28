// Connexion à Firebase, partagée par la page du test et la page de gestion.
import{initializeApp}from'firebase/app';
import{getFirestore,connectFirestoreEmulator}from'firebase/firestore/lite';
export const LOCAL=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
let conf;
// Firebase Hosting donne lui-même la configuration du projet. Rien à copier dans le code, et rien de secret ici.
export const config=()=>conf??=fetch('/__/firebase/init.json').then(r=>{if(!r.ok)throw Error('configuration');return r.json()}).catch(e=>{conf=null;throw e});
export const ouvre=async nom=>{const app=initializeApp(await config(),nom),db=getFirestore(app);if(LOCAL)connectFirestoreEmulator(db,'127.0.0.1',8080);return{app,db}};
