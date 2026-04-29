import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyA_YWVePANhXZpJyqBuBD2nB87-9jPzi-Q",
  authDomain: "cotacao-de-moedas-27213.firebaseapp.com",
  projectId: "cotacao-de-moedas-27213",
  storageBucket: "cotacao-de-moedas-27213.firebasestorage.app",
  messagingSenderId: "43165635352",
  appId: "1:43165635352:web:36b1203ce7bf168a85c46d",
  measurementId: "G-HGH4469J41"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
