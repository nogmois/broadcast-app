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
import { Message, MessageStatus } from "../types";

const COLLECTION = "messages";

const toMessage = (id: string, data: Record<string, unknown>): Message => ({
  id,
  userId: data.userId as string,
  connectionId: data.connectionId as string,
  text: data.text as string,
  status: data.status as MessageStatus,
  contactIds: (data.contactIds as string[]) ?? [],
  scheduledAt: (data.scheduledAt as Timestamp)?.toDate?.() ?? null,
  sentAt: (data.sentAt as Timestamp)?.toDate?.() ?? null,
  createdAt: (data.createdAt as Timestamp)?.toDate?.() ?? new Date(),
  updatedAt: (data.updatedAt as Timestamp)?.toDate?.() ?? new Date(),
});

export const subscribeToMessages = (
  userId: string,
  connectionId: string,
  onData: (messages: Message[]) => void,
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
      const data = snap.docs.map((d) => toMessage(d.id, d.data() as Record<string, unknown>));
      data.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      onData(data);
    },
    onError
  );
};

export const createMessage = (
  userId: string,
  connectionId: string,
  text: string,
  contactIds: string[],
  scheduledAt: Date | null
): Promise<unknown> => {
  const status: MessageStatus = scheduledAt && scheduledAt > new Date() ? "scheduled" : "sent";
  return addDoc(collection(db, COLLECTION), {
    userId,
    connectionId,
    text: text.trim(),
    contactIds,
    status,
    scheduledAt: scheduledAt ? Timestamp.fromDate(scheduledAt) : null,
    sentAt: status === "sent" ? serverTimestamp() : null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

export const updateMessage = (
  id: string,
  text: string,
  contactIds: string[],
  scheduledAt: Date | null
): Promise<void> => {
  const status: MessageStatus = scheduledAt && scheduledAt > new Date() ? "scheduled" : "sent";
  return updateDoc(doc(db, COLLECTION, id), {
    text: text.trim(),
    contactIds,
    status,
    scheduledAt: scheduledAt ? Timestamp.fromDate(scheduledAt) : null,
    sentAt: status === "sent" ? serverTimestamp() : null,
    updatedAt: serverTimestamp(),
  });
};

export const deleteMessage = (id: string): Promise<void> =>
  deleteDoc(doc(db, COLLECTION, id));
