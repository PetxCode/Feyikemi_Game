
export type ViewState = 'SUBJECT_SELECTION' | 'DASHBOARD' | 'GAME' | 'PROFILE' | 'SHOP' | 'SKY_INVADERS';

export type Subject = 'MATH' | 'ENGLISH' | 'SCIENCE' | 'ARTS';

export type OperationType = 'ADDITION' | 'SUBTRACTION' | 'MULTIPLICATION' | 'DIVISION' | 'MIXED';

export type EnglishTopic = 'SPELLING' | 'GRAMMAR' | 'VOCABULARY' | 'ANTONYMS' | 'MIXED';

export type ScienceTopic = 'ANIMALS' | 'PLANTS' | 'SPACE' | 'HUMAN_BODY' | 'MIXED';

export type ArtsTopic = 'COLORS' | 'MUSIC' | 'SHAPES' | 'TOOLS' | 'MIXED';

export type Topic = OperationType | EnglishTopic | ScienceTopic | ArtsTopic;

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  isWordProblem: boolean;
}

export interface UserProfile {
  name: string;
  avatarId: string;
  xp: number;
  level: number;
  stars: number;
  streak: number;
  lastLoginDate: string;
  lastDailyChallenge: string; // Date string 'YYYY-MM-DD'
  badges: string[];
  unlockedAvatars: string[];
  totalQuestionsSolved: number;
  accuracyRate: number; // 0-100
  soundEnabled: boolean;
  musicEnabled: boolean;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: (profile: UserProfile) => boolean;
}

export interface GameResult {
  correct: boolean;
  timeTaken: number; // seconds
}

export interface Avatar {
  id: string;
  name: string;
  cost: number;
  emoji: string;
  color: string;
}