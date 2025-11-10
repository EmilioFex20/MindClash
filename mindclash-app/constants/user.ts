interface AvatarOption {
  id: string;
  emojiSource: any; // Para la importación de imágenes
  name: string;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  { id: "robot", emojiSource: require("@/assets/emojis/robot.png"), name: "Robo Coder" },
  { id: "wizard", emojiSource: require("@/assets/emojis/wizard.png"), name: "Code Wizard" },
  { id: "ninja", emojiSource: require("@/assets/emojis/ninja.png"), name: "Bug Ninja" },
  { id: "scientist", emojiSource: require("@/assets/emojis/scientist.png"), name: "Data Scientist" },
  { id: "astronaut", emojiSource: require("@/assets/emojis/astronaut.png"), name: "Space Explorer" },
  { id: "superhero", emojiSource: require("@/assets/emojis/superhero.png"), name: "Code Hero" },
];