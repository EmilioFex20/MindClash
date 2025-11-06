import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { FirebaseAuthTypes } from "@react-native-firebase/auth";
import { firebaseAuth } from "@/lib/firebase";

type AuthCtx = {
  user: FirebaseAuthTypes.User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sub = firebaseAuth.onAuthStateChanged((u) => {
      setUser(u);
      setLoading(false);
    });
    return sub;
  }, []);

  const value = useMemo<AuthCtx>(
    () => ({
      user,
      loading,
      async signIn(email, password) {
        await firebaseAuth.signInWithEmailAndPassword(email.trim(), password);
      },
      async signUp(email, password) {
        await firebaseAuth.createUserWithEmailAndPassword(
          email.trim(),
          password
        );
      },
      async signOut() {
        await firebaseAuth.signOut();
      },
    }),
    [user, loading]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used within AuthProvider");
  return v;
}
