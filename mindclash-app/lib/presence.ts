import firestore from "@react-native-firebase/firestore";
import { useEffect } from "react";

export function onlineUsersQuery() {
  const cutoff = firestore.Timestamp.fromDate(new Date(Date.now() - 30 * 1000));
  return firestore()
    .collection("users")
    .where("lastSeen", ">", cutoff)
    .orderBy("lastSeen", "desc");
}
