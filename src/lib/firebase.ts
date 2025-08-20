import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, updateProfile } from 'firebase/auth';
import { getFirestore, collection, doc, setDoc, getDoc, getDocs, query, where, orderBy, deleteDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyBWkrpFiWLUzyIFFIQjAQz1mK8mj3g9wHg",
  authDomain: "notes-cd613.firebaseapp.com",
  projectId: "notes-cd613",
  storageBucket: "notes-cd613.firebasestorage.app",
  messagingSenderId: "437033704079",
  appId: "1:437033704079:web:f2b044251e2a0ea9cc6efa"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Auth providers
const googleProvider = new GoogleAuthProvider();

// Auth functions
export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);
export const createUser = (email: string, password: string) => createUserWithEmailAndPassword(auth, email, password);
export const signInUser = (email: string, password: string) => signInWithEmailAndPassword(auth, email, password);
export const signOutUser = () => signOut(auth);
export const resetPassword = (email: string) => sendPasswordResetEmail(auth, email);

// Firestore functions
export const saveNote = async (note: any) => {
  const docRef = doc(db, 'notes', note.id);
  await setDoc(docRef, note);
};

export const saveTask = async (task: any) => {
  const docRef = doc(db, 'tasks', task.id);
  await setDoc(docRef, task);
};

export const deleteNote = async (id: string) => {
  await deleteDoc(doc(db, 'notes', id));
};

export const deleteTask = async (id: string) => {
  await deleteDoc(doc(db, 'tasks', id));
};

export const getUserNotes = (userId: string, callback: (notes: any[]) => void) => {
  const q = query(
    collection(db, 'notes'),
    where('userId', '==', userId),
    orderBy('updatedAt', 'desc')
  );
  return onSnapshot(q, (snapshot) => {
    const notes = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
      updatedAt: doc.data().updatedAt?.toDate()
    }));
    callback(notes);
  });
};

export const getUserTasks = (userId: string, callback: (tasks: any[]) => void) => {
  const q = query(
    collection(db, 'tasks'),
    where('userId', '==', userId),
    orderBy('order', 'asc')
  );
  return onSnapshot(q, (snapshot) => {
    const tasks = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
      updatedAt: doc.data().updatedAt?.toDate(),
      dueDate: doc.data().dueDate?.toDate()
    }));
    callback(tasks);
  });
};

export const updateUserProfile = async (updates: any) => {
  if (auth.currentUser) {
    await updateProfile(auth.currentUser, updates);
  }
};

export const uploadProfileImage = async (file: File, userId: string) => {
  const storageRef = ref(storage, `profile-images/${userId}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
};