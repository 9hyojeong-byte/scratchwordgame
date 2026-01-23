
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { VOCABULARY, COLORS } from './constants';
import { GameState, GridCell, WordData } from './types';
import { generateGrid } from './utils/gridGenerator';
import { Heart, Trophy, RefreshCw, ChevronRight, AlertCircle, HelpCircle, MessageSquare, ExternalLink } from 'lucide-react';

const DIRECTIONS = [
  [0, 1], [1, 0], [1, 1], [1, -1], [0, -1], [-1, 0], [-1, -1], [-1, 1]
];

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    level: 0,
    score: 0,
    lives: 3,
    foundWords: [],
    isGameOver: false,
    isLevelComplete: false,
    grid: [],
    targetWords: [],
  });

  const [selection, setSelection] = useState<{ start: { x: number, y: number }, end: { x: number, y: number } } | null>(null);
  const [levelClickCount, setLevelClickCount] = useState(0);
  const [errorCorrectionMsg, setErrorCorrectionMsg] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  // Initialize Level
  const initLevel = useCallback((levelIndex: number) => {
    const config = VOCABULARY[levelIndex];
    const newGrid = generateGrid(config.gridSize, config.words);
    setGameState(prev => ({
      ...prev,
      level: levelIndex,
      foundWords: [],
      isGameOver: false,
      isLevelComplete: false,
      lives: 3,
      grid: newGrid,
      targetWords: config.words,
    }));
    setLevelClickCount(0);
    setErrorCorrectionMsg(null);
  }, []);

  useEffect(() => {
    initLevel(0);
  }, [initLevel]);

  // Handle Level Skip Shortcut (Cheat Code)
  const handleLevelClick = () => {
    const nextCount = levelClickCount + 1;
    if (nextCount >= 10) {
      if (gameState.level < VOCABULARY.length - 1) {
        initLevel(gameState.level + 1);
      } else {
        setGameState(prev => ({ ...prev, isLevelComplete: true }));
      }
      setLevelClickCount(0);
    } else {
      setLevelClickCount(nextCount);
    }
  };

  const getPosLabel = (pos: string) => {
    switch (pos) {
      case 'noun': return '(명)';
      case 'verb': return '(동)';
      case 'adj': return '(형)';
      case 'adv': return '(부)';
      default: return '';
    }
  };

  // Find a word's coordinates in the grid for the hint feature
  const findWordCoords = (wordEn: string): { x: number, y: number }[] | null => {
    const word = wordEn.toUpperCase();
    const size = gameState.grid.length;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (gameState.grid[y][x].char === word[0]) {
          for (const [dy, dx] of DIRECTIONS) {
            let match = true;
            const coords = [];
            for (let i = 0; i < word.length; i++) {
              const ny = y + dy * i;
              const nx = x + dx * i;
              if (ny < 0 || ny >= size || nx < 0 || nx >= size || gameState.grid[ny][nx].char !== word[i]) {
                match = false;
                break;
              }
              coords.push({ x: nx, y: ny });
            }
            if (match) return coords;
          }
        }
      }
    }
    return null;
  };

  const useHint = (wordEn: string) => {
    if (gameState.isGameOver || gameState.isLevelComplete || gameState.foundWords.includes(wordEn)) return;

    const coords = findWordCoords(wordEn);
    
    // Developer mistake handler: word not in grid
    if (!coords) {
      setErrorCorrectionMsg("저의 실수입니다! 맞은것으로 처리할게요~");
      
      setGameState(prev => {
        const newFoundWords = [...prev.foundWords, wordEn];
        const isLevelComplete = newFoundWords.length === prev.targetWords.length;
        return {
          ...prev,
          foundWords: newFoundWords,
          score: prev.score + (wordEn.length * 10), // Give points anyway
          isLevelComplete
        };
      });

      // Clear message after 3 seconds
      setTimeout(() => setErrorCorrectionMsg(null), 3000);
      return;
    }

    if (gameState.lives <= 0) return;

    const highlightColor = COLORS[gameState.foundWords.length % COLORS.length];

    setGameState(prev => {
      const newGrid = prev.grid.map(row => row.map(cell => ({ ...cell })));
      coords.forEach(c => {
        newGrid[c.y][c.x].isFound = true;
        newGrid[c.y][c.x].highlightColor = highlightColor;
      });

      const newFoundWords = [...prev.foundWords, wordEn];
      const nextLives = prev.lives - 1;
      const isLevelComplete = newFoundWords.length === prev.targetWords.length;
      const isGameOver = nextLives <= 0 && !isLevelComplete;

      return {
        ...prev,
        grid: newGrid,
        foundWords: newFoundWords,
        lives: nextLives,
        isGameOver,
        isLevelComplete
      };
    });
  };

  // Handle Touch/Mouse Selection
  const getCellFromEvent = (e: React.MouseEvent | React.TouchEvent): { x: number, y: number } | null => {
    if (!gridRef.current) return null;
    const rect = gridRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? (e as React.TouchEvent).touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? (e as React.TouchEvent).touches[0].clientY : (e as React.MouseEvent).clientY;

    const cellSize = rect.width / gameState.grid.length;
    const x = Math.floor((clientX - rect.left) / cellSize);
    const y = Math.floor((clientY - rect.top) / cellSize);

    if (x >= 0 && x < gameState.grid.length && y >= 0 && y < gameState.grid.length) {
      return { x, y };
    }
    return null;
  };

  const onStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (gameState.isGameOver || gameState.isLevelComplete) return;
    const cell = getCellFromEvent(e);
    if (cell) {
      setSelection({ start: cell, end: cell });
    }
  };

  const onMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!selection || gameState.isGameOver || gameState.isLevelComplete) return;
    const cell = getCellFromEvent(e);
    if (cell) {
      setSelection({ ...selection, end: cell });
    }
  };

  const onEnd = () => {
    if (!selection) return;

    const selectedWord = getSelectedString(selection);
    const reversedSelectedWord = selectedWord.split('').reverse().join('');
    
    let matchedWord = gameState.targetWords.find(w => 
      (w.en.toUpperCase() === selectedWord || w.en.toUpperCase() === reversedSelectedWord) && 
      !gameState.foundWords.includes(w.en)
    );

    if (matchedWord) {
      markWordAsFound(selection, matchedWord.en);
    } else {
      const cells = getCellsInSelection(selection);
      if (cells.length > 1) {
        setGameState(prev => {
          const nextLives = prev.lives - 1;
          return {
            ...prev,
            lives: nextLives,
            isGameOver: nextLives <= 0
          };
        });
      }
    }
    setSelection(null);
  };

  const getSelectedString = (sel: { start: { x: number, y: number }, end: { x: number, y: number } }): string => {
    const cells = getCellsInSelection(sel);
    return cells.map(c => gameState.grid[c.y][c.x].char).join('');
  };

  const getCellsInSelection = (sel: { start: { x: number, y: number }, end: { x: number, y: number } }) => {
    const dx = sel.end.x - sel.start.x;
    const dy = sel.end.y - sel.start.y;
    const steps = Math.max(Math.abs(dx), Math.abs(dy));
    
    const isValidDir = dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy);
    if (!isValidDir) return [];

    const cells = [];
    const stepX = dx === 0 ? 0 : dx / steps;
    const stepY = dy === 0 ? 0 : dy / steps;

    for (let i = 0; i <= steps; i++) {
      cells.push({
        x: Math.round(sel.start.x + i * stepX),
        y: Math.round(sel.start.y + i * stepY)
      });
    }
    return cells;
  };

  const markWordAsFound = (sel: { start: { x: number, y: number }, end: { x: number, y: number } }, wordEn: string) => {
    const cells = getCellsInSelection(sel);
    const highlightColor = COLORS[gameState.foundWords.length % COLORS.length];

    setGameState(prev => {
      const newGrid = prev.grid.map(row => row.map(cell => ({ ...cell })));
      cells.forEach(c => {
        newGrid[c.y][c.x].isFound = true;
        newGrid[c.y][c.x].highlightColor = highlightColor;
      });

      const newFoundWords = [...prev.foundWords, wordEn];
      const isLevelComplete = newFoundWords.length === prev.targetWords.length;

      return {
        ...prev,
        grid: newGrid,
        foundWords: newFoundWords,
        score: prev.score + (wordEn.length * 10),
        isLevelComplete
      };
    });
  };

  const nextLevel = () => {
    if (gameState.level < VOCABULARY.length - 1) {
      initLevel(gameState.level + 1);
    }
  };

  const restartGame = () => {
    setGameState(prev => ({ ...prev, score: 0 }));
    initLevel(0);
  };

  const isCellSelected = (x: number, y: number) => {
    if (!selection) return false;
    const cells = getCellsInSelection(selection);
    return cells.some(c => c.x === x && c.y === y);
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-white shadow-2xl relative overflow-hidden">
      {/* Header */}
      <div className="bg-indigo-600 p-4 text-white shrink-0">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-2">
            <Trophy size={20} className="text-yellow-400" />
            <span className="font-bold text-lg">{gameState.score}</span>
          </div>
          <div 
            className="text-center cursor-pointer active:scale-95 transition-transform"
            onClick={handleLevelClick}
          >
            <h1 className="text-sm uppercase tracking-widest font-black opacity-80">Level</h1>
            <p className="text-2xl font-black">{gameState.level + 1}</p>
          </div>
          <div className="flex items-center gap-1">
            {Array.from({ length: 3 }).map((_, i) => (
              <Heart 
                key={i} 
                size={20} 
                fill={i < gameState.lives ? "#ef4444" : "none"} 
                className={i < gameState.lives ? "text-red-500" : "text-indigo-300"} 
              />
            ))}
          </div>
        </div>
        <div className="w-full bg-indigo-800 rounded-full h-2 overflow-hidden">
          <div 
            className="bg-yellow-400 h-full transition-all duration-500 ease-out"
            style={{ width: `${(gameState.foundWords.length / gameState.targetWords.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Grid Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 bg-slate-50 overflow-hidden relative">
        <div 
          ref={gridRef}
          className="grid bg-white rounded-xl shadow-lg border-4 border-indigo-100 p-1 w-full max-w-[400px] touch-none select-none relative"
          style={{ 
            gridTemplateColumns: `repeat(${gameState.grid.length}, 1fr)`,
            gridTemplateRows: `repeat(${gameState.grid.length}, 1fr)`
          }}
          onMouseDown={onStart}
          onMouseMove={onMove}
          onMouseUp={onEnd}
          onMouseLeave={onEnd}
          onTouchStart={onStart}
          onTouchMove={onMove}
          onTouchEnd={onEnd}
        >
          {gameState.grid.map((row, y) => (
            row.map((cell, x) => (
              <div 
                key={`${x}-${y}`}
                className={`
                  grid-cell flex items-center justify-center font-black text-xs sm:text-base md:text-lg 
                  rounded transition-all duration-200 cursor-pointer
                  ${cell.isFound ? cell.highlightColor : ''}
                  ${isCellSelected(x, y) ? 'bg-indigo-200 scale-105 z-10' : ''}
                  ${!cell.isFound && !isCellSelected(x, y) ? 'text-slate-700' : 'text-white'}
                `}
              >
                {cell.char}
              </div>
            ))
          ))}
        </div>

        {/* Error Correction Toast */}
        {errorCorrectionMsg && (
          <div className="absolute top-8 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-2 animate-in slide-in-from-top-4 fade-in duration-300 z-50 whitespace-nowrap">
            <MessageSquare size={18} className="text-yellow-300" />
            <span className="font-bold text-sm">{errorCorrectionMsg}</span>
          </div>
        )}
      </div>

      {/* Target Word Meanings List */}
      <div className="h-1/3 bg-white border-t p-4 overflow-y-auto shrink-0 flex flex-col">
        <div className="flex-1">
          <div className="flex justify-center items-center gap-2 mb-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase text-center">단어를 찾아보세요 ({gameState.foundWords.length}/{gameState.targetWords.length})</h3>
            <div className="flex items-center text-[10px] text-red-400 font-bold bg-red-50 px-2 py-0.5 rounded-full border border-red-100">
              <HelpCircle size={10} className="mr-1" /> 클릭 시 힌트 (하트 -1)
            </div>
          </div>
          <div className="flex flex-wrap gap-2 justify-center pb-4">
            {gameState.targetWords.map((word, idx) => {
              const isFound = gameState.foundWords.includes(word.en);
              return (
                <button 
                  key={idx}
                  disabled={isFound || gameState.isGameOver || gameState.isLevelComplete}
                  onClick={() => useHint(word.en)}
                  className={`
                    px-3 py-1.5 rounded-full text-sm font-semibold border transition-all duration-300
                    ${isFound ? 'bg-slate-100 text-slate-400 line-through border-transparent' : 'bg-white text-slate-700 border-indigo-200 shadow-sm active:scale-95 active:bg-indigo-50'}
                  `}
                >
                  <span className="text-indigo-400 font-bold mr-1">{getPosLabel(word.pos)}</span>
                  {word.ko}
                </button>
              );
            })}
          </div>
        </div>
        
        {/* Footer Link */}
        <div className="pt-2 pb-4 flex justify-center border-t border-slate-50 mt-auto">
          <a 
            href="https://koo-vibecoding-gal.vercel.app/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-400 hover:text-indigo-600 transition-colors uppercase tracking-widest bg-indigo-50 px-4 py-2 rounded-full border border-indigo-100 active:scale-95"
          >
            다른 앱 더 보기 <ExternalLink size={10} />
          </a>
        </div>
      </div>

      {/* Overlays */}
      {gameState.isGameOver && (
        <div className="absolute inset-0 bg-indigo-900/90 flex flex-col items-center justify-center p-8 z-50 text-white animate-in fade-in zoom-in duration-300">
          <AlertCircle size={80} className="text-red-400 mb-6" />
          <h2 className="text-4xl font-black mb-2">Game Over!</h2>
          <p className="text-lg opacity-80 mb-8 text-center">안타깝네요! 하트를 모두 잃었습니다.</p>
          <button 
            onClick={restartGame}
            className="flex items-center gap-2 bg-yellow-400 text-indigo-900 px-8 py-4 rounded-full font-black text-xl hover:scale-105 transition-transform"
          >
            <RefreshCw /> 다시 시작하기
          </button>
        </div>
      )}

      {gameState.isLevelComplete && (
        <div className="absolute inset-0 bg-green-600/95 flex flex-col items-center justify-center p-8 z-50 text-white animate-in fade-in zoom-in duration-300">
          <Trophy size={100} className="text-yellow-400 mb-6" />
          <h2 className="text-4xl font-black mb-2">Excellent!</h2>
          <p className="text-lg opacity-90 mb-8">레벨 {gameState.level + 1}을(를) 클리어했습니다!</p>
          {gameState.level < VOCABULARY.length - 1 ? (
            <button 
              onClick={nextLevel}
              className="flex items-center gap-2 bg-white text-green-700 px-8 py-4 rounded-full font-black text-xl hover:scale-105 transition-transform"
            >
              다음 레벨로 <ChevronRight />
            </button>
          ) : (
            <div className="text-center">
              <p className="text-2xl font-black mb-4">모든 레벨을 정복하셨습니다!</p>
              <button 
                onClick={restartGame}
                className="flex items-center gap-2 bg-yellow-400 text-indigo-900 px-8 py-4 rounded-full font-black text-xl hover:scale-105 transition-transform"
              >
                <RefreshCw /> 처음부터 다시 하기
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default App;
