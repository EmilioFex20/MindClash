import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { doc, onSnapshot } from "@react-native-firebase/firestore";
import { useAuth } from "@/providers/AuthProvider";

export type UserProfile = {
  username?: string;
  selectedAvatar?: string;
  learningGoal?: string;
  bio?: string;
  level?: number;
  xp?: number;
  xpToNext?: number;
  streak: number;
  totalPoints: number;
  rank: number;
  joinDate: Date;
  quizzesCompleted: number;
  duelsWon: number;
  duelsPlayed: number;
  badgesEarned: number;
  hoursLearned: number;
};

export function useUserProfile() {
  const { uid } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setProfile(null);
      setLoading(false);
      return;
    }
    const ref = doc(db, "users", uid);
    const unsub = onSnapshot(ref, (snap) => {
      setProfile(snap.exists() ? (snap.data() as UserProfile) : null);
      setLoading(false);
    });
    return unsub;
  }, [uid]);

  return { profile, loading };
}
