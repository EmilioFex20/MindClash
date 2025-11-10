import firestore, {
  FirebaseFirestoreTypes,
} from "@react-native-firebase/firestore";

export type Match = {
  status: "waiting" | "active" | "finished" | "cancelled" | "abandoned";
  createdAt?: FirebaseFirestoreTypes.Timestamp | null;
  startedAt?: FirebaseFirestoreTypes.Timestamp | null;
  hostUid: string;
  opponentUid?: string | null;
  currentIndex: number;
  perQuestionMs: number;
  questionIds: string[];
  lastAdvanceAt?: FirebaseFirestoreTypes.Timestamp | null;
  scores: Record<string, number>; // { [uid]: points }
  answers?: Record<string, Record<number, { choice: number; at: any }>>;
  winnerUid?: string | null;
};

export async function createMatch(
  hostUid: string,
  questionIds: string[],
  perQuestionMs = 15000
) {
  const ref = firestore().collection("matches").doc();
  const data: Match = {
    status: "waiting",
    createdAt: firestore.FieldValue.serverTimestamp() as any,
    startedAt: null,
    hostUid,
    opponentUid: null,
    currentIndex: 0,
    perQuestionMs,
    questionIds,
    lastAdvanceAt: null,
    scores: { [hostUid]: 0 },
    answers: {},
    winnerUid: null,
  };
  await ref.set(data);
  return ref.id;
}

/** Quick-match: try to join someone else’s waiting match; if none, create one. */
export async function findOrCreateOpenMatch(
  uid: string,
  questionIds: string[],
  perQuestionMs = 15000,
  opponentUid?: string
) {
  // If this is a directed match (from an invite), skip the public queue & create H2H
  if (opponentUid) {
    return createDirectedMatch(uid, opponentUid, questionIds, perQuestionMs);
  }

  // === original public queue logic ===
  const q = await firestore()
    .collection("matches")
    .where("status", "==", "waiting")
    .limit(10)
    .get();

  const first = q.docs.find((d) => (d.data() as Match).hostUid !== uid);
  if (first) {
    await joinMatch(first.id, uid);
    return first.id;
  }
  return createMatch(uid, questionIds, perQuestionMs);
}

export async function createHeadToHeadMatch(
  hostUid: string,
  opponentUid: string,
  questionIds: string[],
  perQuestionMs = 15000
) {
  return createDirectedMatch(hostUid, opponentUid, questionIds, perQuestionMs);
}

// /lib/duel.ts
export async function createWaitingMatchForInvite(
  hostUid: string,
  questionIds: string[],
  perQuestionMs = 15000
) {
  // If you already have "createMatch" internally, call it directly:
  // return createMatch(hostUid, questionIds, perQuestionMs);

  // If you don't want to export createMatch, inline the write here:
  const ref = firestore().collection("matches").doc();
  const now = firestore.FieldValue.serverTimestamp();
  await ref.set({
    id: ref.id,
    status: "waiting",
    hostUid,
    opponentUid: null,
    questionIds,
    perQuestionMs,
    createdAt: now,
    startedAt: null,
    lastAdvanceAt: null,
    currentIndex: 0,
    scores: { [hostUid]: 0 },
    answers: {},
    winnerUid: null,
    finishedAt: null,
  });
  return ref.id;
}

/**
 * Create a head-to-head match immediately between hostUid and opponentUid.
 * Status = "active", timers initialized, both scores present.
 */
async function createDirectedMatch(
  hostUid: string,
  opponentUid: string,
  questionIds: string[],
  perQuestionMs: number
) {
  const ref = firestore().collection("matches").doc();
  const now = firestore.FieldValue.serverTimestamp();

  await ref.set({
    id: ref.id,
    status: "active", // start immediately
    hostUid,
    opponentUid,
    questionIds,
    perQuestionMs,
    createdAt: now,
    startedAt: now,
    lastAdvanceAt: now, // clients compute remaining from this
    currentIndex: 0,
    scores: { [hostUid]: 0, [opponentUid]: 0 },
    answers: {}, // { [uid]: { [index]: { choice, at } } }
    winnerUid: null, // filled at finish
    finishedAt: null,
  });

  return ref.id;
}

export async function joinMatch(matchId: string, opponentUid: string) {
  const ref = firestore().doc(`matches/${matchId}`);
  await firestore().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new Error("Match not found");
    const m = snap.data() as Match;
    if (m.status !== "waiting" || m.opponentUid) {
      throw new Error("Match unavailable");
    }
    tx.update(ref, {
      opponentUid,
      status: "active",
      startedAt: firestore.FieldValue.serverTimestamp(),
      lastAdvanceAt: firestore.FieldValue.serverTimestamp(),
      [`scores.${opponentUid}`]: 0,
    });
  });
}

export function listenMatch(
  matchId: string,
  cb: (m: Match & { id: string }) => void
) {
  return firestore()
    .doc(`matches/${matchId}`)
    .onSnapshot(
      (doc) => {
        if (!doc.exists) return;
        cb({ id: doc.id, ...(doc.data() as Match) });
      },
      (err) => {
        console.warn("listenMatch error:", err);
      }
    );
}

export async function joinOpenMatch(matchId: string, uid: string) {
  const ref = firestore().doc(`matches/${matchId}`);

  return firestore().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new Error("Match not found");
    const m = snap.data() as any;

    // Must be in waiting, and no opponent yet, and host isn't you
    if (m.status !== "waiting") return false;
    if (m.opponentUid) return false;
    if (m.hostUid === uid) return false;

    tx.update(ref, {
      opponentUid: uid,
      status: "active",
      startedAt: firestore.FieldValue.serverTimestamp(),
      lastAdvanceAt: firestore.FieldValue.serverTimestamp(),
      [`scores.${uid}`]: 0,
    });

    return true;
  });
}

/** Answer once per question; adds score if correct. */
export async function submitAnswer(opts: {
  matchId: string;
  uid: string;
  index: number; // current question index
  choice: number;
  correctChoice: number;
  points?: number; // default 100
}) {
  const { matchId, uid, index, choice, correctChoice, points = 100 } = opts;
  const ref = firestore().doc(`matches/${matchId}`);

  await firestore().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new Error("Match missing");
    const m = snap.data() as Match;

    if (m.status !== "active" || m.currentIndex !== index) return;

    // prevent double-answers
    const already = m.answers?.[uid]?.[index];
    if (already) return;

    const isCorrect = choice === correctChoice;
    const updates: any = {};
    updates[`answers.${uid}.${index}`] = {
      choice,
      at: firestore.FieldValue.serverTimestamp(),
    };
    if (isCorrect) {
      const curr = m.scores?.[uid] ?? 0;
      updates[`scores.${uid}`] = curr + points;
    }
    tx.update(ref, updates);
  });
}

export async function abandonIfStillWaiting(matchId: string, uid: string) {
  const ref = firestore().doc(`matches/${matchId}`);
  await firestore().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return;
    const m = snap.data() as any;
    if (m.status === "waiting" && m.hostUid === uid && !m.opponentUid) {
      tx.update(ref, {
        status: "abandoned",
        endedAt: firestore.FieldValue.serverTimestamp(),
      });
    }
  });
}

/** Advance when both answered or timer expired. Call from UI on small interval or after submit. */
export async function tryAdvance(matchId: string) {
  const ref = firestore().doc(`matches/${matchId}`);

  await firestore().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return;
    const m = snap.data() as Match;
    if (m.status !== "active") return;

    const now = firestore.Timestamp.now();
    const last = (m.lastAdvanceAt as any) ?? now;
    const msElapsed = now.toMillis() - last.toMillis();
    const perMs = m.perQuestionMs ?? 15000;

    const bothAnswered =
      m.hostUid &&
      m.opponentUid &&
      !!m.answers?.[m.hostUid]?.[m.currentIndex] &&
      !!m.answers?.[m.opponentUid]?.[m.currentIndex];

    if (!bothAnswered && msElapsed < perMs) return;

    const nextIndex = m.currentIndex + 1;
    const isLast = nextIndex >= (m.questionIds?.length || 0);

    if (isLast) {
      const hostScore = m.scores?.[m.hostUid] || 0;
      const oppScore = m.opponentUid ? m.scores?.[m.opponentUid] || 0 : 0;
      const winner =
        hostScore === oppScore
          ? null
          : hostScore > oppScore
          ? m.hostUid
          : m.opponentUid;

      tx.update(ref, {
        status: "finished",
        winnerUid: winner ?? null,
        finishedAt: firestore.FieldValue.serverTimestamp(),
      });
    } else {
      tx.update(ref, {
        currentIndex: nextIndex,
        lastAdvanceAt: firestore.FieldValue.serverTimestamp(),
      });
    }
  });
}

/** Award XP once per match using your claim pattern. Call when match hits "finished". */
export async function awardDuelOnce(opts: {
  uid: string;
  matchId: string;
  points: number;
  mirrorToProfile?: boolean;
}) {
  const { uid, matchId, points, mirrorToProfile } = opts;
  const claimRef = firestore().doc(`users/${uid}/claims/duel_${matchId}`);
  const progressRef = firestore().doc(`users/${uid}/meta/progress`);
  const profileRef = firestore().doc(`users/${uid}`);

  await firestore().runTransaction(async (tx) => {
    const claimSnap = await tx.get(claimRef);
    if (claimSnap.exists()) return;

    tx.set(claimRef, {
      type: "duel_award",
      matchId,
      points,
      createdAt: firestore.FieldValue.serverTimestamp(),
    });

    tx.set(
      progressRef,
      {
        totalXp: firestore.FieldValue.increment(points),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    if (mirrorToProfile) {
      tx.set(
        profileRef,
        {
          xp: firestore.FieldValue.increment(points),
          totalPoints: firestore.FieldValue.increment(points),
          updatedAt: firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
    }
  });
}
