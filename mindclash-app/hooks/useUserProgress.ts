// hooks/useUserProgress.ts
import { useEffect, useState } from "react";
import firestore from "@react-native-firebase/firestore";
import { useAuth } from "@/providers/AuthProvider";

export type UserProgress = {
  // Totals
  totalXp?: number;
  quizzesCompleted?: number;

  // Rank/Level if you store them here (optional)
  level?: number;
  rank?: number;

  // Per-subject progress (0..100)
  programmingProgress?: number;
  algorithmsProgress?: number;
  databasesProgress?: number;
  networkingProgress?: number;
  aiProgress?: number;
  securityProgress?: number;
};

const DEFAULT_PROGRESS: Required<
  Omit<UserProgress, "level" | "rank" | "updatedAt">
> = {
  totalXp: 0,
  quizzesCompleted: 0,
  programmingProgress: 0,
  algorithmsProgress: 0,
  databasesProgress: 0,
  networkingProgress: 0,
  aiProgress: 0,
  securityProgress: 0,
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

    const ref = firestore().doc(`users/${uid}/meta/progress`);

    const unsub = ref.onSnapshot(async (snap) => {
      if (!snap.exists) {
        // Optional: initialize the progress doc once so fields exist
        try {
          await ref.set(
            {
              ...DEFAULT_PROGRESS,
              updatedAt: firestore.FieldValue.serverTimestamp(),
            },
            { merge: true }
          );
        } catch {}
        setProgress(DEFAULT_PROGRESS);
        setLoading(false);
        return;
      }

      const data = snap.data() as UserProgress;

      // Ensure missing fields come back as 0 (so UI doesn’t break)
      setProgress({
        ...DEFAULT_PROGRESS,
        ...data,
      });
      setLoading(false);
    });

    return unsub;
  }, [uid]);

  return { progress, loading };
}
