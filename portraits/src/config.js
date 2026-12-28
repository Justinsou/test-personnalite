// La configuration du projet, sans Firebase : la page du test reste légère.
export const LOCAL=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
let conf;
// Firebase Hosting donne lui-même la configuration du projet. Rien à copier dans le code, et rien de secret ici.
export const config=()=>conf??=fetch('/__/firebase/init.json').then(r=>{if(!r.ok)throw Error('configuration');return r.json()}).catch(e=>{conf=null;throw e});
