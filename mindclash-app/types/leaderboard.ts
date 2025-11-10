import { ImageSourcePropType } from "react-native";

export interface GlobalLeaderboardEntry {
  rank: number;
  username: string;
  avatar: ImageSourcePropType;
  level: number;
  xp: number;
  streak: number;
  badges: number;
  country: string;
  isCurrentUser: boolean;
}

export interface FriendsLeaderboardEntry {
  rank: number;
  username: string;
  avatar: ImageSourcePropType;
  level: number;
  xp: number;
  streak: number;
  badges: number;
  isCurrentUser: boolean;
}

export interface WeeklyLeaderEntry {
  rank: number;
  username: string;
  avatar: ImageSourcePropType;
  weeklyXP: number;
  change: string;
  isCurrentUser?: boolean;
}

export interface SubjectLeaderEntry {
  rank: number;
  username: string;
  avatar: ImageSourcePropType;
  score: number;
  isCurrentUser?: boolean;
}

export interface SubjectLeaders {
  programming: SubjectLeaderEntry[];
  algorithms: SubjectLeaderEntry[];
}