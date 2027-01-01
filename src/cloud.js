import { initializeApp } from "firebase/app";
import {
  getAuth, initializeAuth, indexedDBLocalPersistence, GoogleAuthProvider,
  signInWithCredential, signInWithPopup, signOut, onAuthStateChanged,
} from "firebase/auth";
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { Capacitor } from "@capacitor/core";
import { FirebaseAuthentication } from "@capacitor-firebase/authentication";

const app = initializeApp({
  apiKey: "AIzaSyCmfRqyXr730yEiHwSOjgpia5lhwb-a0bs",
  authDomain: "ascend-app-a3deb.firebaseapp.com",
  projectId: "ascend-app-a3deb",
  storageBucket: "ascend-app-a3deb.firebasestorage.app",
  messagingSenderId: "172143083958",
  appId: "1:172143083958:web:5888f22c1185a23ee64117",
});

const auth = Capacitor.isNativePlatform()
  ? initializeAuth(app, { persistence: indexedDBLocalPersistence })
  : getAuth(app);
const db = getFirestore(app);

export function watchUser(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function loginWithGoogle() {
  if (!Capacitor.isNativePlatform()) {
    return (await signInWithPopup(auth, new GoogleAuthProvider())).user;
  }
  const result = await FirebaseAuthentication.signInWithGoogle();
  const credential = GoogleAuthProvider.credential(result.credential?.idToken);
  return (await signInWithCredential(auth, credential)).user;
}

export async function logout() {
  if (Capacitor.isNativePlatform()) await FirebaseAuthentication.signOut();
  await signOut(auth);
}

function saveRef() {
  if (!auth.currentUser) throw new Error("Not signed in");
  return doc(db, "users", auth.currentUser.uid);
}

export async function saveToCloud(data) {
  await setDoc(saveRef(), { data: JSON.stringify(data), updatedAt: serverTimestamp() });
}

export async function loadFromCloud() {
  const snap = await getDoc(saveRef());
  return snap.exists() ? JSON.parse(snap.data().data) : null;
}
