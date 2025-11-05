interface AvatarOption {
  id: string;
  emoji: string;
  name: string;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  { id: "robot", emoji: "🤖", name: "Robo Coder" },
  { id: "wizard", emoji: "🧙‍♂️", name: "Code Wizard" },
  { id: "ninja", emoji: "🥷", name: "Bug Ninja" },
  { id: "scientist", emoji: "👩‍🔬", name: "Data Scientist" },
  { id: "astronaut", emoji: "👨‍🚀", name: "Space Explorer" },
  { id: "superhero", emoji: "🦸‍♀️", name: "Code Hero" },
];