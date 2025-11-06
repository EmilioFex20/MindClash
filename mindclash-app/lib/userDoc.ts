// lib/userDoc.ts
import { db } from "@/lib/firebase";
import { doc, setDoc, getDoc } from "firebase/firestore";

export type UserDoc = {
  email: string | null;
  username: string | null;
  avatarUrl: string | null;
  level: number;
  xp: number;
  leaderboardPoints: number;
  streak: number; // 🔹 único campo de racha
};

export async function ensureUserDoc(uid: string, data?: Partial<UserDoc>) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    const newDoc: UserDoc = {
      email: data?.email ?? null,
      username: data?.username ?? null,
      avatarUrl: data?.avatarUrl ?? null,
      level: 1,
      xp: 0,
      leaderboardPoints: 0,
      streak: 0, // 🔹 valor inicial
    };
    await setDoc(ref, newDoc);
  }
}
