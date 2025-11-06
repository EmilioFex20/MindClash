import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  db,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from "@/lib/firebase";

export type UserProfile = {
  username: string;
  selectedAvatar: string;
  learningGoal: string;
  createdAt?: any;
  updatedAt?: any;
};

// Firestore doc ref
const userRef = (uid: string) => doc(db, "users", uid);

// Create (first time) or merge (idempotent)
export async function upsertUserProfile(
  uid: string,
  data: Partial<UserProfile>
) {
  await setDoc(
    userRef(uid),
    {
      ...data,
      // set createdAt only if missing; Firestore merge=true will keep it if exists
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  // Cache locally for fast read
  await cacheUserProfile(data);
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(userRef(uid));
  if (!snap.exists) return null;
  const profile = snap.data() as UserProfile;
  await writeCache(profile);
  return profile;
}

// Local cache utils
const USER_CACHE_KEY = "userProfile";

async function writeCache(profile: Partial<UserProfile>) {
  const prevRaw = await AsyncStorage.getItem(USER_CACHE_KEY);
  const prev = prevRaw ? JSON.parse(prevRaw) : {};
  await AsyncStorage.setItem(
    USER_CACHE_KEY,
    JSON.stringify({ ...prev, ...profile })
  );
}

export async function readCachedUserProfile(): Promise<Partial<UserProfile> | null> {
  const raw = await AsyncStorage.getItem(USER_CACHE_KEY);
  return raw ? JSON.parse(raw) : null;
}

// Convenience for onboarding inputs
export async function cacheUserProfile(data: Partial<UserProfile>) {
  await writeCache(data);
}
