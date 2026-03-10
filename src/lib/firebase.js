import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBn9gJ1qEdb49ivR-v60h_sKeu4dIG6UbI",
  authDomain: "domiciliosalinstantepamp-280bf.firebaseapp.com",
  projectId: "domiciliosalinstantepamp-280bf",
  storageBucket: "domiciliosalinstantepamp-280bf.firebasestorage.app",
  messagingSenderId: "931905056595",
  appId: "1:931905056595:web:8d9103374faf6f3ad2fba6"
};

// Esto evita que Next.js cree la conexión dos veces y se bloquee
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

const db = getFirestore(app); // Aquí se guardarán las tiendas y flyers
const auth = getAuth(app);    // Aquí se gestiona tu usuario administrador

export { db, auth };