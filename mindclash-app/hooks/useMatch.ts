// /hooks/useMatch.ts
import { useEffect, useMemo, useState } from "react";
import { listenMatch, Match } from "@/lib/duel";
import firestore from "@react-native-firebase/firestore";

export function useMatch(matchId?: string) {
  const [match, setMatch] = useState<(Match & { id: string }) | null>(null);
  const [now, setNow] = useState(() => firestore.Timestamp.now());

  useEffect(() => {
    if (!matchId) return;
    const unsub = listenMatch(matchId, setMatch);
    return unsub;
  }, [matchId]);

  // tick for timers
  useEffect(() => {
    const id = setInterval(() => setNow(firestore.Timestamp.now()), 500);
    return () => clearInterval(id);
  }, []);

  const remainingMs = useMemo(() => {
    if (!match || match.status !== "active" || !match.lastAdvanceAt)
      return null;
    const elapsed = now.toMillis() - match.lastAdvanceAt.toMillis();
    return Math.max(0, (match.perQuestionMs ?? 15000) - elapsed);
  }, [match, now]);

  return { match, remainingMs };
}
