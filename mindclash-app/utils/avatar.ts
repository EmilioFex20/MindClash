import { AVATAR_OPTIONS } from "@/constants/user";

export function avatarEmojiFromId(id?: string) {
  const found = AVATAR_OPTIONS.find((a) => a.id === id);
  return found?.emojiSource ?? require("@/assets/emojis/robot.png");
}
