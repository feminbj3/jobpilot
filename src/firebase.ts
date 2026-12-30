import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
const e = import.meta.env;
export const missing = ['VITE_FB_API_KEY', 'VITE_FB_AUTH_DOMAIN', 'VITE_FB_PROJECT_ID', 'VITE_FB_APP_ID'].filter(k => !e[k]);
const app = initializeApp({ apiKey: e.VITE_FB_API_KEY || 'missing', authDomain: e.VITE_FB_AUTH_DOMAIN || 'missing', projectId: e.VITE_FB_PROJECT_ID || 'missing', appId: e.VITE_FB_APP_ID || 'missing' });
export const auth = getAuth(app);
export const db = getFirestore(app);
export const google = new GoogleAuthProvider();
