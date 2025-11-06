import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { doc, onSnapshot } from "@react-native-firebase/firestore";
import { useAuth } from "@/providers/AuthProvider";

export type UserProgress = {
  level?: number;
  rank?: number;
};

export function useUserProgress() {
  const { uid } = useAuth();
  const [progress, setProgress] = useState<UserProgress>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setProgress({});
      setLoading(false);
      return;
    }
    // choose your own path; this is one example
    const ref = doc(db, "users", uid, "meta", "progress");
    const unsub = onSnapshot(ref, (snap) => {
      setProgress(snap.exists() ? (snap.data() as UserProgress) : {});
      setLoading(false);
    });
    return unsub;
  }, [uid]);

  return { progress, loading };
}
