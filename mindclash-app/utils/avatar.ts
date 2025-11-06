// utils/avatar.ts
import { AVATAR_OPTIONS } from "@/constants/user";

export function avatarEmojiFromId(id?: string): string {
  const found = AVATAR_OPTIONS.find((a) => a.id === id);
  return found?.emoji ?? "🙂";
}
