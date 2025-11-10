import firestore, {
  FirebaseFirestoreTypes,
} from "@react-native-firebase/firestore";
import { createWaitingMatchForInvite, joinOpenMatch } from "./duel";

type SendInviteInput = {
  fromUid: string;
  toUid: string;
  questionIds: string[];
  perQuestionMs?: number;
};

export async function sendInvite(opts: {
  fromUid: string;
  toUid: string;
  questionIds: string[];
  perQuestionMs: number;
}) {
  const { fromUid, toUid, questionIds, perQuestionMs } = opts;

  // 1) host creates a WAITING match
  const matchId = await createWaitingMatchForInvite(
    fromUid,
    questionIds,
    perQuestionMs
  );

  // 2) write invite under recipient
  const inviteRef = await firestore()
    .collection("users")
    .doc(toUid)
    .collection("invites")
    .add({
      fromUid,
      matchId,
      status: "pending",
      createdAt: firestore.FieldValue.serverTimestamp(),
    });

  return { inviteId: inviteRef.id, matchId };
}

// Subscribe to incoming pending invites
// invites.ts
export function listenIncomingInvites(
  toUid: string,
  cb: (invites: Array<{ id: string; fromUid: string; matchId: string }>) => void
) {
  const base = firestore()
    .collection("users")
    .doc(toUid)
    .collection("invites")
    .where("status", "==", "pending");

  let q = base.orderBy("createdAt", "desc").limit(10);
  console.log("[Invites] subscribe for", toUid);

  // Attach once; if we hit an index error, we reattach without orderBy.
  const attach = (query: FirebaseFirestoreTypes.Query) =>
    query.onSnapshot(
      (snap) => {
        const out =
          (snap?.docs ?? [])
            .map((d) => {
              const x = d.data() as any;
              return {
                id: d.id,
                fromUid: x.fromUid ?? "",
                matchId: x.matchId ?? "",
              };
            })
            .filter((v) => v.id && v.fromUid && v.matchId) ?? [];

        console.log("[Invites] snapshot count:", out.length);
        cb(out);
      },
      (err: any) => {
        console.warn("[Invites] onSnapshot error:", err?.code, err?.message);
        // If missing-index error, fall back without orderBy
        if (
          err?.code === "failed-precondition" ||
          String(err?.message || "").includes("index")
        ) {
          console.log("[Invites] falling back without orderBy(createdAt)");
          const unsub2 = base.limit(10).onSnapshot(
            (snap) => {
              const out =
                (snap?.docs ?? [])
                  .map((d) => {
                    const x = d.data() as any;
                    return {
                      id: d.id,
                      fromUid: x.fromUid ?? "",
                      matchId: x.matchId ?? "",
                    };
                  })
                  .filter((v) => v.id && v.fromUid && v.matchId) ?? [];
              console.log("[Invites] fallback snapshot count:", out.length);
              cb(out);
            },
            (err2: any) => {
              console.warn(
                "[Invites] fallback error:",
                err2?.code,
                err2?.message
              );
              cb([]);
            }
          );
          // Return a noop unsub; caller’s cleanup will run both anyway
          return () => unsub2();
        } else {
          cb([]);
        }
      }
    );

  return attach(q);
}

// Accept: claim opponent slot if still waiting, update invite
export async function acceptInvite(opts: { toUid: string; inviteId: string }) {
  const { toUid, inviteId } = opts;

  const invRef = firestore()
    .collection("users")
    .doc(toUid)
    .collection("invites")
    .doc(inviteId);

  // Read invite first to get the matchId
  const invSnap = await invRef.get();
  if (!invSnap.exists) throw new Error("Invite not found");

  const inv = invSnap.data() as any;
  if (inv.status !== "pending") throw new Error("Invite not pending");

  const matchId = inv.matchId as string;
  if (!matchId) throw new Error("Invite missing matchId");

  // Try to join the waiting match
  const ok = await joinOpenMatch(matchId, toUid);

  if (!ok) {
    // Someone else joined / host canceled / not waiting anymore
    await invRef.set(
      {
        status: "expired",
        updatedAt: firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
    throw new Error("Invite expired");
  }

  // Mark as accepted
  await invRef.set(
    {
      status: "accepted",
      acceptedAt: firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  return matchId;
}
// Decline
export async function declineInvite({
  toUid,
  inviteId,
}: {
  toUid: string;
  inviteId: string;
}) {
  await firestore()
    .doc(`users/${toUid}/invites/${inviteId}`)
    .update({ status: "declined" });
}
