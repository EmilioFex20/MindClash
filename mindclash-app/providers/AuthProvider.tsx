// src/providers/AuthProvider.tsx
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  auth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  firebaseSignOut,
} from "@/lib/firebase";
import {
  getUserProfile,
  upsertUserProfile,
  readCachedUserProfile,
  UserProfile,
} from "@/data/userProfile";

type AuthCtx = {
  uid: string | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signUp: (
    email: string,
    password: string,
    initial?: Partial<UserProfile>
  ) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [uid, setUid] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Listen auth
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUid(u ? u.uid : null);
      if (u) {
        // optimistic: show cached profile fast
        const cached = await readCachedUserProfile();
        if (cached)
          setUserProfile(
            (prev) => ({ ...(prev ?? ({} as any)), ...cached } as UserProfile)
          );
        await refreshProfileInternal(u.uid);
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  async function refreshProfileInternal(userId: string) {
    const fresh = await getUserProfile(userId);
    if (fresh) setUserProfile(fresh);
  }

  const value = useMemo<AuthCtx>(
    () => ({
      uid,
      userProfile,
      loading,
      async signUp(email, password, initial) {
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        // Create Firestore profile immediately (merge-safe)
        await upsertUserProfile(cred.user.uid, initial ?? {});
        await refreshProfileInternal(cred.user.uid);
      },
      async signIn(email, password) {
        const cred = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        await refreshProfileInternal(cred.user.uid);
      },
      async signOut() {
        await firebaseSignOut(auth);
      },
      async refreshProfile() {
        if (uid) await refreshProfileInternal(uid);
      },
    }),
    [uid, userProfile, loading]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used within AuthProvider");
  return v;
}
