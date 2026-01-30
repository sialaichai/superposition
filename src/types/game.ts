export interface Position {
  x: number;
  y: number;
}

export interface Player {
  x: number;
  y: number;
  vx: number;
  vy: number;
  isClimbing: boolean;
  isFalling: boolean;
  isDigging: boolean;
  facingRight: boolean;
  digTimer: number;
}

export interface Enemy {
  x: number;
  y: number;
  vx: number;
  vy: number;
  isClimbing: boolean;
  isFalling: boolean;
  facingRight: boolean;
  id: number;
}

export interface Gold {
  x: number;
  y: number;
  collected: boolean;
  questionId: number;
}

export interface DugHole {
  x: number;
  y: number;
  timer: number;
  filled: boolean;
}

export type TileType = 'empty' | 'brick' | 'ladder' | 'rope' | 'gold' | 'start' | 'exit';

export interface Level {
  id: number;
  name: string;
  map: string[];
  enemies: Position[];
  goldCount: number;
  enemySpeed: number;
  enemyCount: number;
}

export type GameState = 'menu' | 'playing' | 'question' | 'levelComplete' | 'gameOver' | 'victory' | 'paused';

export interface GameStats {
  score: number;
  lives: number;
  currentLevel: number;
  goldCollected: number;
  totalGold: number;
}
