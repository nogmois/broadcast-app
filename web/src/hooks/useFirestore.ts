import { useEffect, useState } from "react";
import { subscribeToConnections } from "../services/connectionService";
import { subscribeToContacts } from "../services/contactService";
import { subscribeToMessages } from "../services/messageService";
import { Connection, Contact, Message } from "../types";

export const useConnections = (userId: string | undefined) => {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setConnections([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = subscribeToConnections(
      userId,
      (data) => {
        setConnections(data);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsub;
  }, [userId]);

  return { connections, loading };
};

export const useContacts = (userId: string | undefined, connectionId: string | undefined) => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId || !connectionId) {
      setContacts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = subscribeToContacts(
      userId,
      connectionId,
      (data) => {
        setContacts(data);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsub;
  }, [userId, connectionId]);

  return { contacts, loading };
};

export const useMessages = (userId: string | undefined, connectionId: string | undefined) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId || !connectionId) {
      setMessages([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = subscribeToMessages(
      userId,
      connectionId,
      (data) => {
        setMessages(data);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsub;
  }, [userId, connectionId]);

  return { messages, loading };
};
