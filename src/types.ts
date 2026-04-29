/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PlayerScore {
  id: string;
  playerName: string;
  role: string;
  score: number;
  isWinner: boolean;
  isTieBreaker: boolean;
}

export interface GameSession {
  id: string;
  gameTitle: string;
  bggId?: string; // For data normalization
  date: string;
  durationMinutes: number;
  expansions: string[];
  notes: string;
  photos: string[]; // Base64 encoded images
  playerScores: PlayerScore[];
  createdAt: number;
}

export interface PlayerStats {
  playerName: string;
  totalPlays: number;
  wins: number;
  winRate: number;
  highScore: number;
  gamesPlayed: { [gameTitle: string]: number };
}

export type Language = 'en' | 'zh';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  isUnlocked: boolean;
  unlockedDate?: string;
  progress?: number;
  target?: number;
  isHidden?: boolean;
  hint?: string;
}
