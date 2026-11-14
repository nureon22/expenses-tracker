// src/app/firebase.config.ts
import { getAnalytics } from 'firebase/analytics';
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: 'AIzaSyDKLuanEXvBvdp1gtOKVweEeViuYlx3jiM',
  authDomain: 'my-first-site-65b85.firebaseapp.com',
  projectId: 'my-first-site-65b85',
  storageBucket: 'my-first-site-65b85.firebasestorage.app',
  messagingSenderId: '668394522311',
  appId: '1:668394522311:web:d63473a701749c94dce0e2',
  measurementId: 'G-C6SZTL21T8',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export the services you need
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = getAnalytics(app);
