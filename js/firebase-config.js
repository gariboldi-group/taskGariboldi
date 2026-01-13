// js/firebase-config.js - DEVI INSERIRE LE TUE CREDENZIALI REALI
const firebaseConfig = {
    apiKey: "AIzaSyAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    authDomain: "tuo-progetto.firebaseapp.com",
    projectId: "tuo-progetto",
    storageBucket: "tuo-progetto.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abcdef1234567890abcdef"
};

// Inizializza Firebase
firebase.initializeApp(firebaseConfig);

// Riferimenti a servizi Firebase
const auth = firebase.auth();
const db = firebase.firestore();


//qui sarà presente la pagina di configurazione di firebase presa dal progetto 