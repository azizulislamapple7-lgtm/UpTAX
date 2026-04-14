// src/storage.ts
// Hybrid Storage: Firebase Firestore (primary) + IndexedDB (offline cache)

import {
  collection, doc, addDoc, updateDoc, deleteDoc,
  onSnapshot, query, orderBy, serverTimestamp, setDoc, getDoc
} from 'firebase/firestore';
import { openDB, IDBPDatabase } from 'idb';
import { db } from './firebase';

// ─────────────────────────────────────────────
// IndexedDB Setup
// ─────────────────────────────────────────────
const DB_NAME = 'up-holding-tax';
const DB_VERSION = 1;

let idbInstance: IDBPDatabase | null = null;

async function getIDB(): Promise<IDBPDatabase> {
  if (idbInstance) return idbInstance;
  idbInstance = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('citizens'))
        db.createObjectStore('citizens', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('taxRecords'))
        db.createObjectStore('taxRecords', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('settings'))
        db.createObjectStore('settings', { keyPath: 'key' });
    },
  });
  return idbInstance;
}

// ─────────────────────────────────────────────
// Generic Cache Helpers
// ─────────────────────────────────────────────
async function cacheList(store: string, items: any[]) {
  const idb = await getIDB();
  const tx = idb.transaction(store, 'readwrite');
  await Promise.all(items.map(item => tx.store.put(item)));
  await tx.done;
}

async function getCached(store: string): Promise<any[]> {
  const idb = await getIDB();
  return idb.getAll(store);
}

async function deleteCached(store: string, id: string) {
  const idb = await getIDB();
  return idb.delete(store, id);
}

// ─────────────────────────────────────────────
// Citizens Storage
// ─────────────────────────────────────────────
export function subscribeCitizens(
  callback: (citizens: any[]) => void
): () => void {
  const q = query(collection(db, 'citizens'), orderBy('createdAt', 'desc'));

  const unsubscribe = onSnapshot(
    q,
    async (snapshot) => {
      const citizens = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      await cacheList('citizens', citizens); // Update IndexedDB cache
      callback(citizens);
    },
    async (error) => {
      console.error('Firestore offline, loading from IndexedDB:', error);
      const cached = await getCached('citizens');
      callback(cached);
    }
  );

  return unsubscribe;
}

export async function addCitizen(data: Omit<any, 'id'>) {
  try {
    const docRef = await addDoc(collection(db, 'citizens'), {
      ...data,
      status: 'pending',
      createdAt: serverTimestamp(),
    });
    return { id: docRef.id, ...data };
  } catch (err) {
    // Offline: queue to IndexedDB with a temp ID
    const tempId = 'TEMP-' + Date.now();
    const citizen = { id: tempId, ...data, status: 'pending', createdAt: new Date().toISOString(), _offline: true };
    const idb = await getIDB();
    await idb.put('citizens', citizen);
    return citizen;
  }
}

export async function updateCitizen(id: string, updates: any) {
  try {
    await updateDoc(doc(db, 'citizens', id), { ...updates, updatedAt: serverTimestamp() });
  } catch (err) {
    const idb = await getIDB();
    const existing = await idb.get('citizens', id);
    if (existing) await idb.put('citizens', { ...existing, ...updates });
  }
}

export async function deleteCitizen(id: string) {
  try {
    await deleteDoc(doc(db, 'citizens', id));
  } catch {
    await deleteCached('citizens', id);
  }
}

// ─────────────────────────────────────────────
// Tax Records Storage
// ─────────────────────────────────────────────
export function subscribeTaxRecords(
  callback: (records: any[]) => void
): () => void {
  const q = query(collection(db, 'taxRecords'), orderBy('paidDate', 'desc'));

  const unsubscribe = onSnapshot(
    q,
    async (snapshot) => {
      const records = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      await cacheList('taxRecords', records);
      callback(records);
    },
    async (error) => {
      console.error('Firestore offline:', error);
      const cached = await getCached('taxRecords');
      callback(cached);
    }
  );

  return unsubscribe;
}

export async function addTaxRecord(data: any) {
  try {
    const count = (await getCached('taxRecords')).length;
    const receiptNo = 'REC-' + String(count + 1).padStart(4, '0');
    const docRef = await addDoc(collection(db, 'taxRecords'), {
      ...data,
      receiptNo,
      paidDate: serverTimestamp(),
    });
    return { id: docRef.id, ...data, receiptNo };
  } catch (err) {
    throw new Error('ট্যাক্স রেকর্ড যোগ করতে ব্যর্থ হয়েছে');
  }
}

export async function deleteTaxRecord(id: string) {
  try {
    await deleteDoc(doc(db, 'taxRecords', id));
  } catch {
    await deleteCached('taxRecords', id);
  }
}

// ─────────────────────────────────────────────
// Admin Management
// ─────────────────────────────────────────────
export async function checkIsAdmin(email: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'admins', email));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function addAdmin(email: string) {
  await setDoc(doc(db, 'admins', email), { email, addedAt: serverTimestamp() });
}

export async function removeAdmin(email: string) {
  await deleteDoc(doc(db, 'admins', email));
}

// ─────────────────────────────────────────────
// Settings (Districts, Unions)
// ─────────────────────────────────────────────
export async function getSettings(key: string) {
  try {
    const snap = await getDoc(doc(db, 'settings', key));
    return snap.exists() ? snap.data() : null;
  } catch {
    const idb = await getIDB();
    return idb.get('settings', key);
  }
}

export async function saveSettings(key: string, value: any) {
  try {
    await setDoc(doc(db, 'settings', key), { key, value, updatedAt: serverTimestamp() });
  } catch {
    const idb = await getIDB();
    await idb.put('settings', { key, value });
  }
}
