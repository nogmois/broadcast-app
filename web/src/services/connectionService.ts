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
import { Connection } from "../types";

const COLLECTION = "connections";

const toConnection = (id: string, data: Record<string, unknown>): Connection => ({
  id,
  userId: data.userId as string,
  name: data.name as string,
  createdAt: (data.createdAt as Timestamp)?.toDate?.() ?? new Date(),
  updatedAt: (data.updatedAt as Timestamp)?.toDate?.() ?? new Date(),
});

export const subscribeToConnections = (
  userId: string,
  onData: (connections: Connection[]) => void,
  onError?: (err: Error) => void
): Unsubscribe => {
  const q = query(collection(db, COLLECTION), where("userId", "==", userId));
  return onSnapshot(
    q,
    (snap) => {
      const data = snap.docs.map((d) => toConnection(d.id, d.data() as Record<string, unknown>));
      data.sort((a, b) => a.name.localeCompare(b.name));
      onData(data);
    },
    onError
  );
};

export const createConnection = (userId: string, name: string): Promise<unknown> =>
  addDoc(collection(db, COLLECTION), {
    userId,
    name: name.trim(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

export const updateConnection = (id: string, name: string): Promise<void> =>
  updateDoc(doc(db, COLLECTION, id), {
    name: name.trim(),
    updatedAt: serverTimestamp(),
  });

export const deleteConnection = (id: string): Promise<void> =>
  deleteDoc(doc(db, COLLECTION, id));
