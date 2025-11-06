// lib/firebase.ts
import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth, initializeAuth, getReactNativePersistence } from "firebase/auth";
import type { Auth } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { Platform } from "react-native";

// ⬇️ Usa exactamente el config que te dio Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyAFr3CcI9H1Ou1VqoDm_wQi80alfjFwLXM",
  authDomain: "mindclash-b6a96.firebaseapp.com",
  projectId: "mindclash-b6a96",
  storageBucket: "mindclash-b6a96.firebasestorage.app", // ok, puedes dejarlo así aunque aún no uses Storage
  messagingSenderId: "177029680875",
  appId: "1:177029680875:web:3b98e6c54a7f5ba02fb8ae",
  measurementId: "G-NK4MTF9DWQ",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Auth en RN necesita persistencia con AsyncStorage.
// En Web usamos getAuth normal para evitar errores.
let auth: Auth;
if (Platform.OS === "web") {
  auth = getAuth(app);
} else {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
}

const db = getFirestore(app);
// getStorage() no falla aunque el bucket no esté listo; solo fallarán operaciones de subida/lectura si no existe.
const storage = getStorage(app);

export { app, auth, db, storage };
