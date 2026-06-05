import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyA4Cc02OtMQF4RUbjTteGOmtLWSe35aWw0",
  authDomain: "serene-obelisk-bsjh2.firebaseapp.com",
  projectId: "serene-obelisk-bsjh2",
  storageBucket: "serene-obelisk-bsjh2.firebasestorage.app",
  messagingSenderId: "667190013752",
  appId: "1:667190013752:web:dfa5e423124b7459685bcd"
};

// Initialize Firebase app
const app = initializeApp(firebaseConfig);

// Initialize Firestore with custom databaseId
const db = getFirestore(app, "ai-studio-b71c96c5-d8ea-4ebc-8f95-a11aeda6ad32");

export { app, db };
