import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();

const db = admin.firestore();

// Runs every minute to check for scheduled messages that should be sent
export const processScheduledMessages = functions.pubsub
  .schedule("every 1 minutes")
  .onRun(async () => {
    const now = admin.firestore.Timestamp.now();

    const snapshot = await db
      .collection("messages")
      .where("status", "==", "scheduled")
      .where("scheduledAt", "<=", now)
      .get();

    if (snapshot.empty) {
      functions.logger.info("No scheduled messages to process.");
      return null;
    }

    const batch = db.batch();

    snapshot.docs.forEach((doc) => {
      batch.update(doc.ref, {
        status: "sent",
        sentAt: now,
        updatedAt: now,
      });
    });

    await batch.commit();

    functions.logger.info(
      `Processed ${snapshot.size} scheduled message(s) → status set to 'sent'.`
    );

    return null;
  });
