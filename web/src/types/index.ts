export interface Connection {
  id: string;
  userId: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Contact {
  id: string;
  userId: string;
  connectionId: string;
  name: string;
  phone: string;
  createdAt: Date;
  updatedAt: Date;
}

export type MessageStatus = "scheduled" | "sent";

export interface Message {
  id: string;
  userId: string;
  connectionId: string;
  text: string;
  status: MessageStatus;
  contactIds: string[];
  scheduledAt: Date | null;
  sentAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
