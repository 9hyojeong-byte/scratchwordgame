
export interface WordData {
  en: string;
  ko: string;
  pos: 'noun' | 'verb' | 'adj' | 'adv';
}

export interface GridCell {
  char: string;
  x: number;
  y: number;
  isPartOfWord: boolean;
  isFound: boolean;
  highlightColor?: string;
}

export interface GameState {
  level: number;
  score: number;
  lives: number;
  foundWords: string[]; // List of 'en' words found
  isGameOver: boolean;
  isLevelComplete: boolean;
  grid: GridCell[][];
  targetWords: WordData[];
}

export interface LevelConfig {
  gridSize: number;
  words: WordData[];
}
