import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBcsWE73JgZF3GVMszppSzGnlpdlWlPlEQ",
  authDomain: "plant-doctor-5e801.firebaseapp.com",
  projectId: "plant-doctor-5e801",
  storageBucket: "plant-doctor-5e801.firebasestorage.app",
  messagingSenderId: "23547539890",
  appId: "1:23547539890:web:028530cd2102cd846df4ab"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

let signInPromise;
export async function connectFirebase() {
  await auth.authStateReady();
  if (auth.currentUser) return auth.currentUser;
  if (!signInPromise) signInPromise = signInAnonymously(auth).then(result => result.user).finally(() => { signInPromise = undefined; });
  return signInPromise;
}

import { collection, addDoc, getDocs, doc, deleteDoc, serverTimestamp } from "firebase/firestore";

export async function savePlant(plant) {
  const user = await connectFirebase();

  return await addDoc(
    collection(db, "users", user.uid, "plants"),
    {
      ...plant,
      createdAt: serverTimestamp()
    }
  );
}

export async function loadPlants() {
  const user = await connectFirebase();

  const snapshot = await getDocs(
    collection(db, "users", user.uid, "plants")
  );

  return snapshot.docs.map(doc => ({
    ...doc.data(),
    id: doc.id
  }));
}
export async function deletePlant(id) {
  if (typeof id !== 'string' || !id || id.includes('/')) throw new Error('Invalid plant ID');
  const user = await connectFirebase();
  await deleteDoc(doc(db, 'users', user.uid, 'plants', id));
}
