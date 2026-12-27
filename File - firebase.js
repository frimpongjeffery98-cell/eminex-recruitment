// ======================================
// EMINEX FIREBASE CONNECTION
// ======================================

import { initializeApp } from
"https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    doc,
    query,
    orderBy,
    serverTimestamp
} from
"https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from
"https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";


// FIREBASE CONFIGURATION

const firebaseConfig = {
    apiKey: "AIzaSyBXtGf7tMc5zq1uqczbH5D7dAIeoeTvwtI",
    authDomain: "eminex-recruitment.firebaseapp.com",
    projectId: "eminex-recruitment",
    storageBucket: "eminex-recruitment.firebasestorage.app",
    messagingSenderId: "125636926395",
    appId: "1:125636926395:web:c7f1baa5a5db5484e1029e"
};


// INITIALIZE FIREBASE

const app = initializeApp(firebaseConfig);


// INITIALIZE SERVICES

export const db = getFirestore(app);

export const auth = getAuth(app);


// EXPORT FIREBASE FUNCTIONS

export {
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    doc,
    query,
    orderBy,
    serverTimestamp,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
};