import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyA6rx2urIlMrMv1JRR4MM8RVQJ-7zxkS9k",
  authDomain: "cotacao-moedas-3f2b0.firebaseapp.com",
  projectId: "cotacao-moedas-3f2b0",
  storageBucket: "cotacao-moedas-3f2b0.firebasestorage.app",
  messagingSenderId: "672933574953",
  appId: "1:672933574953:web:d17f040fc0d6a4fa02df38"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);