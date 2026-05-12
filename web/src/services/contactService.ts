import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  Timestamp,
  Unsubscribe,
} from "firebase/firestore";
import { db } from "./firebase";
import { Contact } from "../types";

const COLLECTION = "contacts";

const toContact = (id: string, data: Record<string, unknown>): Contact => ({
  id,
  userId: data.userId as string,
  connectionId: data.connectionId as string,
  name: data.name as string,
  phone: data.phone as string,
  createdAt: (data.createdAt as Timestamp)?.toDate?.() ?? new Date(),
  updatedAt: (data.updatedAt as Timestamp)?.toDate?.() ?? new Date(),
});

export const subscribeToContacts = (
  userId: string,
  connectionId: string,
  onData: (contacts: Contact[]) => void,
  onError?: (err: Error) => void
): Unsubscribe => {
  const q = query(
    collection(db, COLLECTION),
    where("userId", "==", userId),
    where("connectionId", "==", connectionId)
  );
  return onSnapshot(
    q,
    (snap) => {
      const data = snap.docs.map((d) => toContact(d.id, d.data() as Record<string, unknown>));
      data.sort((a, b) => a.name.localeCompare(b.name));
      onData(data);
    },
    onError
  );
};

export const createContact = (
  userId: string,
  connectionId: string,
  name: string,
  phone: string
): Promise<unknown> =>
  addDoc(collection(db, COLLECTION), {
    userId,
    connectionId,
    name: name.trim(),
    phone: phone.trim(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

export const updateContact = (id: string, name: string, phone: string): Promise<void> =>
  updateDoc(doc(db, COLLECTION, id), {
    name: name.trim(),
    phone: phone.trim(),
    updatedAt: serverTimestamp(),
  });

export const deleteContact = (id: string): Promise<void> =>
  deleteDoc(doc(db, COLLECTION, id));
