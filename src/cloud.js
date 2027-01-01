import { initializeApp } from "firebase/app";
import {
  getAuth, initializeAuth, indexedDBLocalPersistence, GoogleAuthProvider,
  signInWithCredential, signInWithPopup, signOut, onAuthStateChanged,
} from "firebase/auth";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import { createClient } from "@supabase/supabase-js";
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
const db = getFirestore(app); // only used to read older cloud saves

// Supabase holds the data. Firebase still handles login.
export const supabase = createClient(
  "https://ucfmndhfsxhukvtepqof.supabase.co",
  "sb_publishable_BozpkQPG4uE5gmFY0miv5A_IP42jJzV",
  { accessToken: async () => (auth.currentUser ? auth.currentUser.getIdToken() : null) },
);

export function watchUser(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function currentUser() {
  await auth.authStateReady();
  return auth.currentUser;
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

function userId() {
  if (!auth.currentUser) throw new Error("Not signed in");
  return auth.currentUser.uid;
}

export async function saveToCloud(data) {
  const { error } = await supabase
    .from("saves")
    .upsert({ uid: userId(), data, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export async function loadFromCloud() {
  const uid = userId();
  const { data, error } = await supabase.from("saves").select("data").eq("uid", uid).maybeSingle();
  if (error) throw error;
  if (data) return data.data;
  // Nothing in Supabase yet: look for an older save in Firestore
  try {
    const snap = await getDoc(doc(db, "users", uid));
    return snap.exists() ? JSON.parse(snap.data().data) : null;
  } catch (e) {
    if (e.code === "permission-denied") return null;
    throw e;
  }
}