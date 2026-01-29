import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// PASTE CONFIG DARI FIREBASE CONSOLE DI SINI
const firebaseConfig = {
  apiKey: "AIzaSyCoDsbNaWnvLyCSzpFCgn6EPsflIFy6UEI",
  authDomain: "dss-janjijiwa.firebaseapp.com",
  projectId: "dss-janjijiwa",
  storageBucket: "dss-janjijiwa.firebasestorage.app",
  messagingSenderId: "381610737300",
  appId: "1:381610737300:web:d102f15a9e23641480fe81",
  measurementId: "G-CLJC8KN5LL"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);