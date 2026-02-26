import React, { useState, useRef, useEffect, useCallback } from 'react';
import GameBoard from './GameBoard';
import GameStats from './GameStats';
import PowerUpIndicator from './PowerUpIndicator';
import NextShapePreview from './NextShapePreview';
import TouchControls from './TouchControls';
import LoginButton from './LoginButton';
import UserProfile from './UserProfile';
import Leaderboard from './Leaderboard';
import SaveScoreModal from './SaveScoreModal';
import RulesModal from './RulesModal';
import { Heart, Play, RotateCcw, Gamepad2, User, Settings, Info, TrendingUp, BookOpen } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useUserProfile, useGameStartCount, useIncrementGameStartCount } from '../hooks/useQueries';

export type GameState = 'menu' | 'playing' | 'gameOver';

export interface Position {
  x: number;
  y: number;
}

export interface PowerUp {
  type: 'lineBomb' | 'columnClear' | 'slowTime';
  duration?: number;
  active: boolean;
}

export interface Tetromino {
  shape: number[][];
  color: string;
  position: Position;
  type: string;
  hasPowerUp?: boolean;
  powerUpType?: PowerUp['type'];
}

export interface GameData {
  grid: string[][];
  currentPiece: Tetromino | null;
  nextPiece: Tetromino | null;
  score: number;
  highScore: number;
  linesCleared: number;
  speedLevel: number;
  difficultyLevel: number;
  gameState: GameState;
  activePowerUps: PowerUp[];
}

const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;

// App version in Semantic Versioning format - updated to 2.4.80
const APP_VERSION = '2.4.80';

// Speed settings - base interval decreases as speed level increases
const BASE_INTERVAL = 1000; // 1 second base
const SPEED_MULTIPLIER = 0.9; // Each level is 10% faster

// Tetromino shapes - all white blocks
const TETROMINOES = {
  I: {
    shape: [[1, 1, 1, 1]],
    color: '#ffffff'
  },
  O: {
    shape: [
      [1, 1],
      [1, 1]
    ],
    color: '#ffffff'
  },
  T: {
    shape: [
      [0, 1, 0],
      [1, 1, 1]
    ],
    color: '#ffffff'
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0]
    ],
    color: '#ffffff'
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1]
    ],
    color: '#ffffff'
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1]
    ],
    color: '#ffffff'
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1]
    ],
    color: '#ffffff'
  }
};

const POWER_UP_COLORS = {
  lineBomb: '#ff6b6b',
  columnClear: '#4ecdc4',
  slowTime: '#45b7d1'
};

// Helper function to truncate principal ID consistently (first 4 chars...last 4 chars)
export const truncatePrincipal = (principalId: string) => {
  if (principalId.length <= 12) return principalId;
  return `${principalId.slice(0, 4)}...${principalId.slice(-4)}`;
};

const TetrisGame: React.FC = () => {
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useUserProfile();
  const { data: gameStartCount = BigInt(0) } = useGameStartCount();
  const incrementGameStartMutation = useIncrementGameStartCount();
  const [gameState, setGameState] = useState<GameState>('menu');
  const [showProfile, setShowProfile] = useState(false);
  const [showSaveScore, setShowSaveScore] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [gameData, setGameData] = useState<GameData>({
    grid: Array(BOARD_HEIGHT).fill(null).map(() => Array(BOARD_WIDTH).fill('')),
    currentPiece: null,
    nextPiece: null,
    score: 0,
    highScore: parseInt(localStorage.getItem('tetris-high-score') || '0'),
    linesCleared: 0,
    speedLevel: 1,
    difficultyLevel: 1,
    gameState: 'menu',
    activePowerUps: []
  });

  const dropIntervalRef = useRef<number | undefined>(undefined);
  const powerUpTimerRef = useRef<number | undefined>(undefined);
  const gameStateRef = useRef<GameState>('menu');
  const gameDataRef = useRef<GameData>(gameData);
  const lastDropTimeRef = useRef<number>(0);

  // Keep refs in sync with state
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    gameDataRef.current = gameData;
  }, [gameData]);

  const getCurrentDropInterval = useCallback(() => {
    const slowTimeActive = gameDataRef.current.activePowerUps.some(p => p.type === 'slowTime' && p.active);
    const baseInterval = BASE_INTERVAL * Math.pow(SPEED_MULTIPLIER, gameDataRef.current.speedLevel - 1);
    return slowTimeActive ? baseInterval * 2 : baseInterval;
  }, []);

  const createTetromino = useCallback((): Tetromino => {
    const types = Object.keys(TETROMINOES);
    const type = types[Math.floor(Math.random() * types.length)];
    const tetromino = TETROMINOES[type as keyof typeof TETROMINOES];

    // 15% chance for power-up block
    const hasPowerUp = Math.random() < 0.15;
    const powerUpTypes: PowerUp['type'][] = ['lineBomb', 'columnClear', 'slowTime'];
    const powerUpType = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];

    return {
      shape: tetromino.shape,
      color: hasPowerUp ? POWER_UP_COLORS[powerUpType] : tetromino.color,
      position: { x: Math.floor(BOARD_WIDTH / 2) - Math.floor(tetromino.shape[0].length / 2), y: 0 },
      type,
      hasPowerUp,
      powerUpType: hasPowerUp ? powerUpType : undefined
    };
  }, []);

  const isValidPosition = useCallback((piece: Tetromino, grid: string[][], offset: Position = { x: 0, y: 0 }): boolean => {
    const newX = piece.position.x + offset.x;
    const newY = piece.position.y + offset.y;

    for (let y = 0; y < piece.shape.length; y++) {
      for (let x = 0; x < piece.shape[y].length; x++) {
        if (piece.shape[y][x]) {
          const boardX = newX + x;
          const boardY = newY + y;

          if (boardX < 0 || boardX >= BOARD_WIDTH || boardY >= BOARD_HEIGHT) {
            return false;
          }

          if (boardY >= 0 && grid[boardY][boardX]) {
            return false;
          }
        }
      }
    }
    return true;
  }, []);

  const rotatePiece = useCallback((piece: Tetromino): Tetromino => {
    // Rotate the shape matrix 90 degrees clockwise
    const rows = piece.shape.length;
    const cols = piece.shape[0].length;
    const rotated: number[][] = [];
    
    // Create new matrix with swapped dimensions
    for (let i = 0; i < cols; i++) {
      rotated[i] = [];
      for (let j = 0; j < rows; j++) {
        // For 90-degree clockwise rotation: new[i][j] = old[rows-1-j][i]
        rotated[i][j] = piece.shape[rows - 1 - j][i];
      }
    }
    
    return { ...piece, shape: rotated };
  }, []);

  const activatePowerUp = useCallback((powerUpType: PowerUp['type'], grid: string[][]): { newGrid: string[][]; linesCleared: number } => {
    let newGrid = [...grid];
    let linesCleared = 0;

    switch (powerUpType) {
      case 'lineBomb':
        // Clear a random line that has blocks
        const linesWithBlocks = newGrid.map((row, index) => ({ row, index }))
          .filter(({ row }) => row.some(cell => cell !== ''));
        if (linesWithBlocks.length > 0) {
          const randomLine = linesWithBlocks[Math.floor(Math.random() * linesWithBlocks.length)];
          newGrid.splice(randomLine.index, 1);
          newGrid.unshift(Array(BOARD_WIDTH).fill(''));
          linesCleared = 1; // Count this as one line cleared for scoring
        }
        break;

      case 'columnClear':
        // Clear a random column that has blocks - this doesn't count as lines cleared
        const columnsWithBlocks = [];
        for (let x = 0; x < BOARD_WIDTH; x++) {
          if (newGrid.some(row => row[x] !== '')) {
            columnsWithBlocks.push(x);
          }
        }
        if (columnsWithBlocks.length > 0) {
          const randomColumn = columnsWithBlocks[Math.floor(Math.random() * columnsWithBlocks.length)];
          for (let y = 0; y < BOARD_HEIGHT; y++) {
            if (newGrid[y][randomColumn] !== '') {
              newGrid[y][randomColumn] = '';
            }
          }
        }
        break;

      case 'slowTime':
        // Activate slow time power-up
        setGameData(prev => ({
          ...prev,
          activePowerUps: [...prev.activePowerUps.filter(p => p.type !== 'slowTime'), 
            { type: 'slowTime', duration: 10000, active: true }]
        }));
        break;
    }

    return { newGrid, linesCleared };
  }, []);

  const clearLines = useCallback((grid: string[][], placedPiece?: Tetromino): { newGrid: string[][]; linesCleared: number; powerUpsActivated: PowerUp['type'][] } => {
    let newGrid = [...grid];
    let linesCleared = 0;
    let powerUpsActivated: PowerUp['type'][] = [];

    for (let y = BOARD_HEIGHT - 1; y >= 0; y--) {
      if (newGrid[y].every(cell => cell !== '')) {
        // Check for power-ups in the cleared line
        if (placedPiece?.hasPowerUp && placedPiece.powerUpType) {
          // Check if the power-up block is in this line
          const pieceInLine = placedPiece.shape.some((row, rowIndex) => {
            return row.some((cell, colIndex) => {
              if (cell) {
                const boardY = placedPiece.position.y + rowIndex;
                return boardY === y;
              }
              return false;
            });
          });

          if (pieceInLine) {
            powerUpsActivated.push(placedPiece.powerUpType);
          }
        }

        newGrid.splice(y, 1);
        newGrid.unshift(Array(BOARD_WIDTH).fill(''));
        linesCleared++;
        y++; // Check the same line again
      }
    }

    // Activate power-ups and count any additional lines they clear
    for (const powerUpType of powerUpsActivated) {
      const result = activatePowerUp(powerUpType, newGrid);
      newGrid = result.newGrid;
      linesCleared += result.linesCleared; // Add any lines cleared by power-ups
    }

    return { newGrid, linesCleared, powerUpsActivated };
  }, [activatePowerUp]);

  const placePiece = useCallback((piece: Tetromino, grid: string[][]): string[][] => {
    const newGrid = grid.map(row => [...row]);
    
    piece.shape.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell) {
          const boardX = piece.position.x + x;
          const boardY = piece.position.y + y;
          
          if (boardY >= 0 && boardX >= 0 && boardX < BOARD_WIDTH && boardY < BOARD_HEIGHT) {
            newGrid[boardY][boardX] = piece.color;
          }
        }
      });
    });
    
    return newGrid;
  }, []);

  const calculateScore = useCallback((linesCleared: number, dropDistance: number = 0, level: number = 1): number => {
    let score = 0;
    
    // Points for placing a piece (soft landing)
    score += 10;
    
    // Points for hard drop distance
    if (dropDistance > 0) {
      score += dropDistance * 2;
    }
    
    // Points for clearing lines with level multiplier
    if (linesCleared > 0) {
      const baseLineScore = [0, 100, 300, 500, 800]; // 0, 1, 2, 3, 4 lines
      const lineScore = baseLineScore[Math.min(linesCleared, 4)] || 800;
      score += lineScore * level;
    }
    
    return score;
  }, []);

  const updatePowerUps = useCallback(() => {
    setGameData(prev => {
      const updatedPowerUps = prev.activePowerUps.map(powerUp => {
        if (powerUp.duration && powerUp.duration > 0) {
          return { ...powerUp, duration: powerUp.duration - 100 };
        }
        return { ...powerUp, active: false };
      }).filter(powerUp => powerUp.active && (powerUp.duration === undefined || powerUp.duration > 0));

      return { ...prev, activePowerUps: updatedPowerUps };
    });
  }, []);

  const dropPiece = useCallback(() => {
    if (gameStateRef.current !== 'playing' || !gameDataRef.current.currentPiece) {
      return;
    }

    const currentTime = Date.now();
    const dropInterval = getCurrentDropInterval();
    
    // Check if enough time has passed since last drop
    if (currentTime - lastDropTimeRef.current < dropInterval) {
      return;
    }

    lastDropTimeRef.current = currentTime;

    const currentPiece = gameDataRef.current.currentPiece;
    const currentGrid = gameDataRef.current.grid;

    // Try to move the piece down by one line
    if (isValidPosition(currentPiece, currentGrid, { x: 0, y: 1 })) {
      // Piece can move down - move it down exactly one line
      setGameData(prev => ({
        ...prev,
        currentPiece: prev.currentPiece ? {
          ...prev.currentPiece,
          position: { 
            ...prev.currentPiece.position, 
            y: prev.currentPiece.position.y + 1 
          }
        } : null
      }));
    } else {
      // Piece cannot move down - it has landed, place it and spawn new piece
      const newGrid = placePiece(currentPiece, currentGrid);
      const { newGrid: clearedGrid, linesCleared } = clearLines(newGrid, currentPiece);
      
      // Calculate score with restored scoring system
      const scoreToAdd = calculateScore(linesCleared, 0, gameDataRef.current.difficultyLevel);
      
      const newScore = gameDataRef.current.score + scoreToAdd;
      const newLinesCleared = gameDataRef.current.linesCleared + linesCleared;
      
      // Calculate new speed level and difficulty level based on score (every 1000 points)
      const newSpeedLevel = Math.floor(newScore / 1000) + 1;
      const newDifficultyLevel = Math.min(100, newSpeedLevel); // Cap at 100
      
      const newHighScore = Math.max(gameDataRef.current.highScore, newScore);
      
      // Save high score to localStorage for guest users
      if (newScore > gameDataRef.current.highScore) {
        localStorage.setItem('tetris-high-score', newScore.toString());
      }

      // Move next piece to current and create new next piece
      const newCurrentPiece = gameDataRef.current.nextPiece || createTetromino();
      const newNextPiece = createTetromino();

      // Check game over - if the new piece cannot be placed at its starting position
      if (!isValidPosition(newCurrentPiece, clearedGrid)) {
        setGameState('gameOver');
        setGameData(prev => ({ 
          ...prev, 
          gameState: 'gameOver', 
          score: newScore, 
          highScore: newHighScore, 
          linesCleared: newLinesCleared, 
          speedLevel: newSpeedLevel,
          difficultyLevel: newDifficultyLevel
        }));
        return;
      }

      setGameData(prev => ({
        ...prev,
        grid: clearedGrid,
        currentPiece: newCurrentPiece,
        nextPiece: newNextPiece,
        score: newScore,
        highScore: newHighScore,
        linesCleared: newLinesCleared,
        speedLevel: newSpeedLevel,
        difficultyLevel: newDifficultyLevel
      }));
    }
  }, [isValidPosition, placePiece, clearLines, calculateScore, createTetromino, getCurrentDropInterval]);

  const moveLeft = useCallback(() => {
    setGameData(prev => {
      if (!prev.currentPiece || prev.gameState !== 'playing') return prev;
      
      if (isValidPosition(prev.currentPiece, prev.grid, { x: -1, y: 0 })) {
        return {
          ...prev,
          currentPiece: {
            ...prev.currentPiece,
            position: { ...prev.currentPiece.position, x: prev.currentPiece.position.x - 1 }
          }
        };
      }
      return prev;
    });
  }, [isValidPosition]);

  const moveRight = useCallback(() => {
    setGameData(prev => {
      if (!prev.currentPiece || prev.gameState !== 'playing') return prev;
      
      if (isValidPosition(prev.currentPiece, prev.grid, { x: 1, y: 0 })) {
        return {
          ...prev,
          currentPiece: {
            ...prev.currentPiece,
            position: { ...prev.currentPiece.position, x: prev.currentPiece.position.x + 1 }
          }
        };
      }
      return prev;
    });
  }, [isValidPosition]);

  const softDrop = useCallback(() => {
    setGameData(prev => {
      if (!prev.currentPiece || prev.gameState !== 'playing') return prev;
      
      if (isValidPosition(prev.currentPiece, prev.grid, { x: 0, y: 1 })) {
        // Award 1 point for soft drop
        return {
          ...prev,
          currentPiece: {
            ...prev.currentPiece,
            position: { ...prev.currentPiece.position, y: prev.currentPiece.position.y + 1 }
          },
          score: prev.score + 1
        };
      }
      return prev;
    });
  }, [isValidPosition]);

  const hardDrop = useCallback(() => {
    setGameData(prev => {
      if (!prev.currentPiece || prev.gameState !== 'playing') return prev;
      
      let dropDistance = 0;
      while (isValidPosition(prev.currentPiece, prev.grid, { x: 0, y: dropDistance + 1 })) {
        dropDistance++;
      }
      
      if (dropDistance > 0) {
        const droppedPiece = {
          ...prev.currentPiece,
          position: { ...prev.currentPiece.position, y: prev.currentPiece.position.y + dropDistance }
        };
        
        const newGrid = placePiece(droppedPiece, prev.grid);
        const { newGrid: clearedGrid, linesCleared } = clearLines(newGrid, droppedPiece);
        
        // Calculate score with hard drop distance and restored scoring system
        const scoreToAdd = calculateScore(linesCleared, dropDistance, prev.difficultyLevel);
        
        const newScore = prev.score + scoreToAdd;
        const newLinesCleared = prev.linesCleared + linesCleared;
        const newSpeedLevel = Math.floor(newScore / 1000) + 1;
        const newDifficultyLevel = Math.min(100, newSpeedLevel);
        const newHighScore = Math.max(prev.highScore, newScore);
        
        if (newScore > prev.highScore) {
          localStorage.setItem('tetris-high-score', newScore.toString());
        }

        // Move next piece to current and create new next piece
        const newCurrentPiece = prev.nextPiece || createTetromino();
        const newNextPiece = createTetromino();

        if (!isValidPosition(newCurrentPiece, clearedGrid)) {
          setGameState('gameOver');
          return { 
            ...prev, 
            gameState: 'gameOver', 
            score: newScore, 
            highScore: newHighScore, 
            linesCleared: newLinesCleared, 
            speedLevel: newSpeedLevel,
            difficultyLevel: newDifficultyLevel
          };
        }

        return {
          ...prev,
          grid: clearedGrid,
          currentPiece: newCurrentPiece,
          nextPiece: newNextPiece,
          score: newScore,
          highScore: newHighScore,
          linesCleared: newLinesCleared,
          speedLevel: newSpeedLevel,
          difficultyLevel: newDifficultyLevel
        };
      }
      
      return prev;
    });
  }, [isValidPosition, placePiece, clearLines, calculateScore, createTetromino]);

  const rotate = useCallback(() => {
    setGameData(prev => {
      if (!prev.currentPiece || prev.gameState !== 'playing') return prev;
      
      const rotatedPiece = rotatePiece(prev.currentPiece);
      
      // Try the rotation at the current position first
      if (isValidPosition(rotatedPiece, prev.grid)) {
        return { ...prev, currentPiece: rotatedPiece };
      }
      
      // If rotation fails at current position, try wall kicks
      const wallKicks = [
        { x: -1, y: 0 }, // Try moving left
        { x: 1, y: 0 },  // Try moving right
        { x: 0, y: -1 }, // Try moving up
        { x: -2, y: 0 }, // Try moving left more
        { x: 2, y: 0 },  // Try moving right more
      ];
      
      for (const kick of wallKicks) {
        const kickedPiece = {
          ...rotatedPiece,
          position: {
            x: rotatedPiece.position.x + kick.x,
            y: rotatedPiece.position.y + kick.y
          }
        };
        
        if (isValidPosition(kickedPiece, prev.grid)) {
          return { ...prev, currentPiece: kickedPiece };
        }
      }
      
      // If all wall kicks fail, don't rotate
      return prev;
    });
  }, [rotatePiece, isValidPosition]);

  const startGame = useCallback(async () => {
    // Increment the game start counter
    try {
      await incrementGameStartMutation.mutateAsync();
    } catch (error) {
      console.error('Failed to increment game start counter:', error);
      // Continue with game start even if counter increment fails
    }

    const firstPiece = createTetromino();
    const nextPiece = createTetromino();
    
    setGameData(prev => ({
      ...prev,
      grid: Array(BOARD_HEIGHT).fill(null).map(() => Array(BOARD_WIDTH).fill('')),
      currentPiece: firstPiece,
      nextPiece: nextPiece,
      score: 0,
      linesCleared: 0,
      speedLevel: 1,
      difficultyLevel: 1,
      gameState: 'playing',
      activePowerUps: []
    }));
    setGameState('playing');
    lastDropTimeRef.current = Date.now();
  }, [createTetromino, incrementGameStartMutation]);

  const resetGame = useCallback(() => {
    if (dropIntervalRef.current) {
      clearInterval(dropIntervalRef.current);
      dropIntervalRef.current = undefined;
    }
    
    if (powerUpTimerRef.current) {
      clearInterval(powerUpTimerRef.current);
      powerUpTimerRef.current = undefined;
    }
    
    setGameData(prev => ({
      ...prev,
      grid: Array(BOARD_HEIGHT).fill(null).map(() => Array(BOARD_WIDTH).fill('')),
      currentPiece: null,
      nextPiece: null,
      score: 0,
      linesCleared: 0,
      speedLevel: 1,
      difficultyLevel: 1,
      gameState: 'menu',
      activePowerUps: []
    }));
    setGameState('menu');
    lastDropTimeRef.current = 0;
  }, []);

  // Main game loop - automatic falling using requestAnimationFrame for smoother timing
  useEffect(() => {
    let animationId: number;

    const gameLoop = () => {
      if (gameStateRef.current === 'playing' && gameDataRef.current.currentPiece) {
        dropPiece();
      }
      animationId = requestAnimationFrame(gameLoop);
    };

    if (gameState === 'playing') {
      lastDropTimeRef.current = Date.now();
      animationId = requestAnimationFrame(gameLoop);
    }

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [gameState, dropPiece]);

  // Power-up timer
  useEffect(() => {
    if (gameState === 'playing') {
      if (powerUpTimerRef.current) {
        clearInterval(powerUpTimerRef.current);
      }
      powerUpTimerRef.current = window.setInterval(updatePowerUps, 100);
    } else if (powerUpTimerRef.current) {
      clearInterval(powerUpTimerRef.current);
      powerUpTimerRef.current = undefined;
    }

    return () => {
      if (powerUpTimerRef.current) {
        clearInterval(powerUpTimerRef.current);
      }
    };
  }, [gameState, updatePowerUps]);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (gameState !== 'playing') return;

    switch (event.key.toLowerCase()) {
      case 'arrowleft':
        event.preventDefault();
        moveLeft();
        break;
      case 'arrowright':
        event.preventDefault();
        moveRight();
        break;
      case 'arrowdown':
        event.preventDefault();
        softDrop(); // Changed from hardDrop to softDrop
        break;
      case 'arrowup':
        event.preventDefault();
        rotate();
        break;
      case ' ':
        event.preventDefault();
        hardDrop();
        break;
    }
  }, [gameState, moveLeft, moveRight, softDrop, rotate, hardDrop]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  useEffect(() => {
    return () => {
      if (dropIntervalRef.current) {
        clearInterval(dropIntervalRef.current);
      }
      if (powerUpTimerRef.current) {
        clearInterval(powerUpTimerRef.current);
      }
    };
  }, []);

  const isAuthenticated = !!identity;

  // Helper function to get display name for authenticated users
  const getDisplayName = () => {
    if (!isAuthenticated) return 'Guest Mode';
    if (userProfile?.name) return userProfile.name;
    // For logged-in users without a nickname, show truncated Principal ID
    return truncatePrincipal(identity?.getPrincipal().toString() || '');
  };

  const handleGameOverAction = (action: 'playAgain' | 'menu' | 'saveScore') => {
    if (action === 'saveScore' && isAuthenticated) {
      setShowSaveScore(true);
    } else if (action === 'playAgain') {
      startGame();
    } else if (action === 'menu') {
      resetGame();
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-2 sm:p-4">
      {/* Authentication Status Bar */}
      <div className="fixed top-4 right-4 z-50 animate-fade-in">
        <div className="glass-panel rounded-xl p-3 flex items-center gap-3">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-300" />
            <div className="flex flex-col">
              <span className="text-sm text-gray-300">
                {getDisplayName()}
              </span>
              {isAuthenticated && userProfile?.name && (
                <span className="text-xs text-purple-400">
                  {truncatePrincipal(identity?.getPrincipal().toString() || '')}
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            {isAuthenticated && (
              <button
                onClick={() => setShowProfile(true)}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
                title="Profile Settings"
              >
                <Settings className="w-4 h-4" />
              </button>
            )}
            <LoginButton />
          </div>
        </div>
      </div>

      <div className="text-center mb-4 sm:mb-8 animate-fade-in">
        <h1 className="text-4xl sm:text-6xl font-bold gradient-text mb-2 text-shadow">
          TETRIS+
        </h1>
        <p className="text-gray-300 text-base sm:text-lg font-medium">
          Enhanced Block Puzzle Game
        </p>
        {isAuthenticated && (
          <p className="text-sm text-purple-400 mt-1">
            {userProfile?.name ? `Welcome back, ${userProfile.name}!` : `Welcome, ${truncatePrincipal(identity?.getPrincipal().toString() || '')}!`}
          </p>
        )}
      </div>

      {gameState === 'menu' && (
        <div className="w-full max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
            {/* Main Menu */}
            <div className="flex-1 max-w-md mx-auto lg:mx-0">
              <div className="glass rounded-2xl p-6 sm:p-8 animate-scale-in">
                <div className="text-center">
                  <div className="mb-6">
                    <Gamepad2 className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 text-purple-400" />
                    <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">Welcome to Tetris+</h2>
                    <p className="text-gray-300 mb-6 leading-relaxed text-sm sm:text-base">
                      Enhanced Tetris with power-ups, progressive speed increases, and next shape preview!
                    </p>
                    {!isAuthenticated && (
                      <div className="glass-panel rounded-xl p-4 mb-6">
                        <p className="text-sm text-gray-300 mb-2">
                          <strong>Guest Mode:</strong> Your high scores will be saved locally.
                        </p>
                        <p className="text-xs text-gray-400">
                          Log in with Internet Identity to save scores to the leaderboard and set a nickname.
                        </p>
                      </div>
                    )}
                    {isAuthenticated && !userProfile?.name && (
                      <div className="glass-panel rounded-xl p-4 mb-6">
                        <p className="text-sm text-yellow-300 mb-2">
                          <strong>Set Your Nickname:</strong> Personalize your gaming experience!
                        </p>
                        <button
                          onClick={() => setShowProfile(true)}
                          className="text-xs text-purple-400 hover:text-purple-300 underline"
                        >
                          Click here to set your nickname
                        </button>
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-4">
                    <button
                      onClick={startGame}
                      disabled={incrementGameStartMutation.isPending}
                      className="w-full px-6 py-4 btn-modern rounded-xl font-bold text-lg flex items-center justify-center gap-3 hover-lift disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {incrementGameStartMutation.isPending ? (
                        <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Play className="w-5 h-5" />
                      )}
                      Start Game
                    </button>

                    <button
                      onClick={() => setShowRules(true)}
                      className="w-full px-6 py-3 btn-secondary rounded-xl font-bold text-base flex items-center justify-center gap-3 hover-lift"
                    >
                      <BookOpen className="w-5 h-5" />
                      Rules
                    </button>
                    
                    {gameData.highScore > 0 && (
                      <div className="glass-panel rounded-xl p-4 animate-slide-up">
                        <p className="text-gray-400 text-sm font-medium">
                          {isAuthenticated ? 'Your High Score' : 'Local High Score'}
                        </p>
                        <p className="text-xl sm:text-2xl font-bold gradient-text font-mono">
                          {gameData.highScore.toLocaleString()}
                        </p>
                      </div>
                    )}

                    {/* Game Start Counter */}
                    <div className="glass-panel rounded-xl p-4 animate-slide-up">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <TrendingUp className="w-4 h-4 text-green-400" />
                        <p className="text-gray-400 text-sm font-medium">
                          Games Played
                        </p>
                      </div>
                      <p className="text-xl sm:text-2xl font-bold text-green-400 font-mono">
                        {Number(gameStartCount).toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Community-wide statistic
                      </p>
                    </div>
                  </div>

                  {/* Version Display */}
                  <div className="mt-6 pt-4 border-t border-white/10">
                    <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
                      <Info className="w-3 h-3" />
                      <span>Version {APP_VERSION}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Leaderboard */}
            <div className="flex-1 max-w-md mx-auto lg:mx-0">
              <Leaderboard limit={5} />
            </div>
          </div>
        </div>
      )}

      {(gameState === 'playing' || gameState === 'gameOver') && (
        <div className="w-full max-w-7xl mx-auto">
          {/* Mobile Layout */}
          <div className="block lg:hidden">
            <div className="flex flex-col items-center space-y-4">
              {/* Top Stats Row */}
              <div className="flex gap-2 w-full max-w-md">
                <div className="flex-1">
                  <GameStats gameData={gameData} />
                </div>
              </div>
              
              {/* Next Shape Preview - positioned directly above game board */}
              <div className="w-full max-w-md">
                <NextShapePreview nextPiece={gameData.nextPiece} />
              </div>
              
              {/* Game Board */}
              <div className="relative">
                <GameBoard gameData={gameData} />
                
                {gameState === 'gameOver' && (
                  <div className="absolute inset-0 glass-dark rounded-2xl flex items-center justify-center animate-scale-in">
                    <div className="text-center p-4">
                      <h2 className="text-2xl sm:text-4xl font-bold text-red-400 mb-4 sm:mb-6 text-shadow">GAME OVER</h2>
                      <div className="space-y-3 mb-6 sm:mb-8">
                        <div className="glass-panel rounded-lg p-3">
                          <p className="text-white text-lg sm:text-xl font-semibold">Final Score</p>
                          <p className="text-2xl sm:text-3xl font-bold gradient-text font-mono">
                            {gameData.score.toLocaleString()}
                          </p>
                        </div>
                        <div className="flex gap-4">
                          <div className="glass-panel rounded-lg p-3 flex-1">
                            <p className="text-gray-300 text-sm">Lines</p>
                            <p className="text-lg font-bold text-white">{gameData.linesCleared}</p>
                          </div>
                          <div className="glass-panel rounded-lg p-3 flex-1">
                            <p className="text-gray-300 text-sm">Level</p>
                            <p className="text-lg font-bold text-purple-400">{gameData.difficultyLevel}</p>
                          </div>
                        </div>
                        {gameData.score === gameData.highScore && gameData.score > 0 && (
                          <div className="glass-panel rounded-lg p-3 power-up-glow">
                            <p className="text-yellow-400 font-bold text-base sm:text-lg">🎉 NEW HIGH SCORE! 🎉</p>
                          </div>
                        )}
                      </div>
                      <div className="space-y-3">
                        {isAuthenticated && (
                          <button
                            onClick={() => handleGameOverAction('saveScore')}
                            className="w-full px-6 py-3 btn-modern rounded-xl font-bold flex items-center justify-center gap-2 hover-lift"
                          >
                            <Play className="w-4 h-4" />
                            Save Score
                          </button>
                        )}
                        <button
                          onClick={() => handleGameOverAction('playAgain')}
                          className="w-full px-6 py-3 btn-success rounded-xl font-bold flex items-center justify-center gap-2 hover-lift"
                        >
                          <Play className="w-4 h-4" />
                          Play Again
                        </button>
                        <button
                          onClick={() => handleGameOverAction('menu')}
                          className="w-full px-6 py-3 btn-secondary rounded-xl font-bold flex items-center justify-center gap-2 hover-lift"
                        >
                          <RotateCcw className="w-4 h-4" />
                          Back to Menu
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Touch Controls */}
              <TouchControls
                onMoveLeft={moveLeft}
                onMoveRight={moveRight}
                onRotate={rotate}
                onSoftDrop={softDrop}
                onHardDrop={hardDrop}
                disabled={gameState !== 'playing'}
              />

              {/* Power-ups and Controls */}
              <div className="flex gap-2 w-full max-w-md">
                <div className="flex-1">
                  <PowerUpIndicator activePowerUps={gameData.activePowerUps} />
                </div>
                <div className="flex-1">
                  <div className="glass-panel rounded-2xl p-4">
                    <h3 className="text-base font-bold text-white mb-3">Power-Ups</h3>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: POWER_UP_COLORS.lineBomb }}></div>
                        <span className="text-gray-300">Line Bomb</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: POWER_UP_COLORS.columnClear }}></div>
                        <span className="text-gray-300">Column Clear</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: POWER_UP_COLORS.slowTime }}></div>
                        <span className="text-gray-300">Slow Time</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={resetGame}
                className="w-full max-w-md px-4 py-3 btn-secondary rounded-xl font-bold flex items-center justify-center gap-2 hover-lift"
              >
                <RotateCcw className="w-4 h-4" />
                Back to Menu
              </button>
            </div>
          </div>

          {/* Desktop Layout */}
          <div className="hidden lg:flex gap-8 items-start animate-fade-in">
            <div className="space-y-6">
              <GameStats gameData={gameData} />
              <PowerUpIndicator activePowerUps={gameData.activePowerUps} />
            </div>
            
            <div className="relative">
              <GameBoard gameData={gameData} />
              
              {gameState === 'gameOver' && (
                <div className="absolute inset-0 glass-dark rounded-2xl flex items-center justify-center animate-scale-in">
                  <div className="text-center p-6">
                    <h2 className="text-4xl font-bold text-red-400 mb-6 text-shadow">GAME OVER</h2>
                    <div className="space-y-3 mb-8">
                      <div className="glass-panel rounded-lg p-3">
                        <p className="text-white text-xl font-semibold">Final Score</p>
                        <p className="text-3xl font-bold gradient-text font-mono">
                          {gameData.score.toLocaleString()}
                        </p>
                      </div>
                      <div className="flex gap-4">
                        <div className="glass-panel rounded-lg p-3 flex-1">
                          <p className="text-gray-300 text-sm">Lines</p>
                          <p className="text-lg font-bold text-white">{gameData.linesCleared}</p>
                        </div>
                        <div className="glass-panel rounded-lg p-3 flex-1">
                          <p className="text-gray-300 text-sm">Level</p>
                          <p className="text-lg font-bold text-purple-400">{gameData.difficultyLevel}</p>
                        </div>
                      </div>
                      {gameData.score === gameData.highScore && gameData.score > 0 && (
                        <div className="glass-panel rounded-lg p-3 power-up-glow">
                          <p className="text-yellow-400 font-bold text-lg">🎉 NEW HIGH SCORE! 🎉</p>
                        </div>
                      )}
                    </div>
                    <div className="space-y-3">
                      {isAuthenticated && (
                        <button
                          onClick={() => handleGameOverAction('saveScore')}
                          className="w-full px-6 py-3 btn-modern rounded-xl font-bold flex items-center justify-center gap-2 hover-lift"
                        >
                          <Play className="w-4 h-4" />
                          Save Score
                        </button>
                      )}
                      <button
                        onClick={() => handleGameOverAction('playAgain')}
                        className="w-full px-6 py-3 btn-success rounded-xl font-bold flex items-center justify-center gap-2 hover-lift"
                      >
                        <Play className="w-4 h-4" />
                        Play Again
                      </button>
                      <button
                        onClick={() => handleGameOverAction('menu')}
                        className="w-full px-6 py-3 btn-secondary rounded-xl font-bold flex items-center justify-center gap-2 hover-lift"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Back to Menu
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6 min-w-[200px]">
              <NextShapePreview nextPiece={gameData.nextPiece} />
              
              <div className="glass-panel rounded-2xl p-4">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Gamepad2 className="w-5 h-5 text-purple-400" />
                  Controls
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Move:</span>
                    <div className="flex gap-1">
                      <kbd className="px-2 py-1 bg-gray-700 rounded text-white text-xs">←</kbd>
                      <kbd className="px-2 py-1 bg-gray-700 rounded text-white text-xs">→</kbd>
                      <kbd className="px-2 py-1 bg-gray-700 rounded text-white text-xs">↓</kbd>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Rotate:</span>
                    <kbd className="px-2 py-1 bg-gray-700 rounded text-white text-xs">↑</kbd>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Drop:</span>
                    <kbd className="px-2 py-1 bg-gray-700 rounded text-white text-xs">Space</kbd>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-white/10">
                  <div className="space-y-2">
                    <button
                      onClick={softDrop}
                      disabled={gameState !== 'playing'}
                      className="w-full px-3 py-2 btn-secondary rounded-lg font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      ↓ Move Down
                    </button>
                  </div>
                </div>
              </div>

              <div className="glass-panel rounded-2xl p-4">
                <h3 className="text-lg font-bold text-white mb-4">Power-Ups</h3>
                <div className="space-y-3 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: POWER_UP_COLORS.lineBomb }}></div>
                    <span className="text-gray-300">Line Bomb</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: POWER_UP_COLORS.columnClear }}></div>
                    <span className="text-gray-300">Column Clear</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: POWER_UP_COLORS.slowTime }}></div>
                    <span className="text-gray-300">Slow Time</span>
                  </div>
                </div>
              </div>

              <button
                onClick={resetGame}
                className="w-full px-4 py-3 btn-secondary rounded-xl font-bold flex items-center justify-center gap-2 hover-lift"
              >
                <RotateCcw className="w-4 h-4" />
                Back to Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Profile Modal */}
      {showProfile && isAuthenticated && (
        <UserProfile onClose={() => setShowProfile(false)} />
      )}

      {/* Save Score Modal */}
      {showSaveScore && isAuthenticated && (
        <SaveScoreModal
          score={gameData.score}
          linesCleared={gameData.linesCleared}
          level={gameData.difficultyLevel}
          onClose={() => setShowSaveScore(false)}
          onSaved={() => {
            // Optionally refresh leaderboard or show success message
          }}
        />
      )}

      {/* Rules Modal */}
      {showRules && (
        <RulesModal onClose={() => setShowRules(false)} />
      )}

      <footer className="mt-8 sm:mt-12 text-center text-gray-400 animate-fade-in">
        <p className="flex items-center justify-center gap-2 text-sm">
          © 2025. Built with <Heart className="w-4 h-4 text-red-500" fill="currentColor" /> using{' '}
          <a 
            href="https://caffeine.ai" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-purple-400 hover:text-purple-300 transition-colors font-medium"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
};

export default TetrisGame;
