import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBCbDMo1vICju5654ZayNTG2qe8lX9Axzg",
  authDomain: "facturo-1d389.firebaseapp.com",
  databaseURL: "https://facturo-1d389-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "facturo-1d389",
  storageBucket: "facturo-1d389.firebasestorage.app",
  messagingSenderId: "743894502769",
  appId: "1:743894502769:web:51efad3691a7df55973ad0"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const database = getDatabase(app);

export default app;
