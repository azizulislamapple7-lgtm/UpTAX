// src/firebase.ts
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

// ⚠️ Replace with your Firebase project configuration
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};

const app = initializeApp(firebaseConfig);

// Use experimentalForceLongPolling for iframe stability
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Firestore Security Rules (firestore.rules):
/*
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper: check if user is an admin
    function isAdmin() {
      return request.auth != null &&
        exists(/databases/$(database)/documents/admins/$(request.auth.token.email));
    }

    // Citizens collection
    match /citizens/{citizenId} {
      allow create: if true; // Public can submit applications
      allow read: if resource.data.status == 'approved' || isAdmin();
      allow update, delete: if isAdmin();
    }

    // Tax Records
    match /taxRecords/{recordId} {
      allow read: if true;
      allow create, update, delete: if isAdmin();
    }

    // Admins collection
    match /admins/{email} {
      allow read: if isAdmin();
      allow write: if isAdmin();
    }

    // Settings
    match /settings/{doc} {
      allow read: if true;
      allow write: if isAdmin();
    }
  }
}
*/
