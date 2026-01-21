import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase
const app: FirebaseApp = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

// Lazy initialize Auth for client-side only
let auth: Auth | null = null;

/**
 * Retrieves the Firebase Auth instance.
 *
 * This function safely handles Auth initialization and ensures it only runs
 * in a client-side environment. On the server, it returns null.
 *
 * @returns {Auth | null} The Firebase Auth instance on the client, or null on the server.
 */
function getFirebaseAuth(): Auth | null {
  // Return null on the server
  if (typeof window === 'undefined') {
    return null;
  }

  // Initialize Auth on the client if it hasn't been already
  if (!auth) {
    auth = getAuth(app);
  }

  return auth;
}

export { app, db, getFirebaseAuth };
