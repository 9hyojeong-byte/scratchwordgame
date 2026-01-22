
import { WordData, GridCell } from '../types';

const DIRECTIONS = [
  [0, 1],   // H
  [1, 0],   // V
  [1, 1],   // D-DownRight
  [1, -1],  // D-DownLeft
  [0, -1],  // H-Rev
  [-1, 0],  // V-Rev
  [-1, -1], // D-UpLeft
  [-1, 1]   // D-UpRight
];

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function generateGrid(size: number, words: WordData[]): GridCell[][] {
  const grid: GridCell[][] = Array.from({ length: size }, (_, y) =>
    Array.from({ length: size }, (_, x) => ({
      char: '',
      x,
      y,
      isPartOfWord: false,
      isFound: false,
    }))
  );

  // Sort words by length descending to place longer ones first
  const sortedWords = [...words].sort((a, b) => b.en.length - a.en.length);

  for (const wordObj of sortedWords) {
    let placed = false;
    let attempts = 0;
    const word = wordObj.en.toUpperCase();

    while (!placed && attempts < 100) {
      attempts++;
      const direction = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
      const startX = Math.floor(Math.random() * size);
      const startY = Math.floor(Math.random() * size);

      if (canPlace(grid, word, startX, startY, direction, size)) {
        placeWord(grid, word, startX, startY, direction);
        placed = true;
      }
    }
  }

  // Fill empty spaces with random characters
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (grid[y][x].char === '') {
        grid[y][x].char = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
      }
    }
  }

  return grid;
}

function canPlace(grid: GridCell[][], word: string, startX: number, startY: number, direction: number[], size: number): boolean {
  for (let i = 0; i < word.length; i++) {
    const nextX = startX + direction[1] * i;
    const nextY = startY + direction[0] * i;

    if (nextX < 0 || nextX >= size || nextY < 0 || nextY >= size) return false;
    if (grid[nextY][nextX].char !== '' && grid[nextY][nextX].char !== word[i]) return false;
  }
  return true;
}

function placeWord(grid: GridCell[][], word: string, startX: number, startY: number, direction: number[]) {
  for (let i = 0; i < word.length; i++) {
    const nextX = startX + direction[1] * i;
    const nextY = startY + direction[0] * i;
    grid[nextY][nextX].char = word[i];
    grid[nextY][nextX].isPartOfWord = true;
  }
}
