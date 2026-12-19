// lib/firebase.js
import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged
} from "firebase/auth";
import {
  getDatabase,
  ref,
  push,
  set,
  get,
  update,
  remove,
  onValue
} from "firebase/database";
import { initialStartups } from "@/data/startups";

// 1. Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

// 2. Initialize Firebase (prevents duplicate app initialization in Next.js)
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);

/* ===================================================
   AUTHENTICATION FUNCTIONS
=================================================== */

// Sign Up with Email, Password, and Full Name
export async function registerWithEmail(email, password, displayName) {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) {
    await updateProfile(userCredential.user, { displayName });
  }
  return userCredential.user;
}

// Sign In with Email and Password
export async function loginWithEmail(email, password) {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
}

// Sign Out
export async function logoutUser() {
  return await signOut(auth);
}

// Auth State Listener
export function subscribeToAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

/* ===================================================
   REALTIME DATABASE (CRUD) FUNCTIONS
=================================================== */

// [C]REATE: Add a new startup
export async function addStartupToDB(startupData) {
  const startupsRef = ref(db, "startups");
  const newStartupRef = push(startupsRef);
  const newStartup = {
    ...startupData,
    id: newStartupRef.key, // Use Firebase generated unique key as ID
    createdAt: Date.now()
  };
  await set(newStartupRef, newStartup);
  return newStartup;
}

// [R]EAD: Listen to startups in real-time
export function listenToStartups(callback) {
  const startupsRef = ref(db, "startups");
  return onValue(startupsRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      // Convert Firebase object map to array
      const startupList = Object.keys(data).map((key) => ({
        id: key,
        ...data[key]
      }));
      callback(startupList);
    } else {
      callback([]);
    }
  });
}

// [U]PDATE: Update existing startup
export async function updateStartupInDB(id, updatedData) {
  const startupRef = ref(db, `startups/${id}`);
  await update(startupRef, updatedData);
}

// [D]ELETE: Remove a startup from database
export async function deleteStartupFromDB(id) {
  const startupRef = ref(db, `startups/${id}`);
  await remove(startupRef);
}

// Demo Helper: Seed initial startups if database is empty on first run
export async function seedInitialDataIfEmpty() {
  const startupsRef = ref(db, "startups");
  const snapshot = await get(startupsRef);
  if (!snapshot.exists()) {
    console.log("Seeding initial startups into Firebase Realtime Database...");
    for (const item of initialStartups) {
      const newRef = push(startupsRef);
      await set(newRef, { ...item, id: newRef.key });
    }
  }
}