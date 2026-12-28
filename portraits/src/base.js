// Connexion à Firebase, partagée par la page du test et la page de gestion.
import{initializeApp}from'firebase/app';
import{getFirestore,connectFirestoreEmulator}from'firebase/firestore/lite';
import{config,LOCAL}from'./config.js';
export const ouvre=async nom=>{const app=initializeApp(await config(),nom),db=getFirestore(app);if(LOCAL)connectFirestoreEmulator(db,'127.0.0.1',8080);return{app,db}};
