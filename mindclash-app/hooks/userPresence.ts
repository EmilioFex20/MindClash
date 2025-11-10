import { useEffect } from "react";
import firestore from "@react-native-firebase/firestore";

export function usePresence(uid?: string | null) {
  useEffect(() => {
    if (!uid) return;

    const ref = firestore().doc(`users/${uid}`);
    let stopped = false;

    // bump presence immediately
    ref.set(
      { online: true, lastSeen: firestore.FieldValue.serverTimestamp() },
      { merge: true }
    );

    const interval = setInterval(() => {
      if (stopped) return;
      ref.set(
        { lastSeen: firestore.FieldValue.serverTimestamp(), online: true },
        { merge: true }
      );
    }, 15000); // 15s heartbeat

    // mark offline on unmount (best-effort; Firestore has no onDisconnect)
    return () => {
      stopped = true;
      clearInterval(interval);
      ref.set(
        { online: false, lastSeen: firestore.FieldValue.serverTimestamp() },
        { merge: true }
      );
    };
  }, [uid]);
}

// "online within last 30s"
export function onlineUsersQuery() {
  const cutoff = firestore.Timestamp.fromDate(new Date(Date.now() - 30 * 1000));
  return firestore()
    .collection("users")
    .where("lastSeen", ">", cutoff)
    .orderBy("lastSeen", "desc");
}
