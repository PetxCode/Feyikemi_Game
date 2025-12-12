
import { Avatar, Badge, UserProfile } from './types';
import { Rocket, Star, Trophy, Zap, Brain, Target, Flame } from 'lucide-react';

export const XP_PER_LEVEL = 500;
export const STREAK_BONUS_MULTIPLIER = 0.1; // 10% bonus per streak day

export const INITIAL_PROFILE: UserProfile = {
  name: 'Cadet',
  avatarId: 'astro-1',
  xp: 0,
  level: 1,
  stars: 0,
  streak: 0,
  lastLoginDate: new Date().toISOString().split('T')[0],
  lastDailyChallenge: '',
  badges: [],
  unlockedAvatars: ['astro-1'],
  totalQuestionsSolved: 0,
  accuracyRate: 0,
  soundEnabled: true,
  musicEnabled: true,
};

export const AVATARS: Avatar[] = [
  { id: 'astro-1', name: 'Rookie', cost: 0, emoji: '🧑‍🚀', color: 'bg-blue-500' },
  { id: 'alien-1', name: 'Zorg', cost: 100, emoji: '👽', color: 'bg-green-500' },
  { id: 'robot-1', name: 'Beep', cost: 250, emoji: '🤖', color: 'bg-gray-500' },
  { id: 'cat-1', name: 'Space Cat', cost: 500, emoji: '🐱', color: 'bg-orange-500' },
  { id: 'ufo-1', name: 'Saucer', cost: 1000, emoji: '🛸', color: 'bg-purple-500' },
  { id: 'star-1', name: 'Nova', cost: 2000, emoji: '🌟', color: 'bg-yellow-500' },
];

export const BADGES: Badge[] = [
  {
    id: 'first-step',
    name: 'First Step',
    description: 'Solved your first problem',
    icon: 'Rocket',
    condition: (p) => p.totalQuestionsSolved >= 1,
  },
  {
    id: 'math-whiz',
    name: 'Math Whiz',
    description: 'Solved 50 problems',
    icon: 'Brain',
    condition: (p) => p.totalQuestionsSolved >= 50,
  },
  {
    id: 'rich-kid',
    name: 'Star Collector',
    description: 'Earned 100 stars',
    icon: 'Star',
    condition: (p) => p.stars >= 100,
  },
  {
    id: 'streak-master',
    name: 'On Fire',
    description: 'Achieved a 3-day streak',
    icon: 'Flame',
    condition: (p) => p.streak >= 3,
  },
  {
    id: 'level-up',
    name: 'Rising Star',
    description: 'Reached Level 5',
    icon: 'Trophy',
    condition: (p) => p.level >= 5,
  },
];
