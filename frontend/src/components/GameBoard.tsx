import React, { useRef, useEffect } from 'react';
import type { GameData } from './TetrisGame';

interface GameBoardProps {
  gameData: GameData;
}

const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;

// Responsive cell size based on screen width
const getCellSize = () => {
  if (typeof window === 'undefined') return 32;
  
  const screenWidth = window.innerWidth;
  if (screenWidth < 640) { // Mobile
    return Math.min(24, Math.floor((screenWidth - 64) / BOARD_WIDTH));
  } else if (screenWidth < 1024) { // Tablet
    return 28;
  } else { // Desktop
    return 32;
  }
};

const GameBoard: React.FC<GameBoardProps> = ({ gameData }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cellSizeRef = useRef(getCellSize());

  // Update cell size on window resize
  useEffect(() => {
    const handleResize = () => {
      cellSizeRef.current = getCellSize();
      // Force re-render by updating canvas dimensions
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = BOARD_WIDTH * cellSizeRef.current;
        canvas.height = BOARD_HEIGHT * cellSizeRef.current;
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const drawCell = (ctx: CanvasRenderingContext2D, x: number, y: number, color: string, isPowerUp = false) => {
    const CELL_SIZE = cellSizeRef.current;
    const pixelX = x * CELL_SIZE;
    const pixelY = y * CELL_SIZE;

    // Create gradient for depth
    const gradient = ctx.createLinearGradient(pixelX, pixelY, pixelX + CELL_SIZE, pixelY + CELL_SIZE);
    if (color === '#ffffff') {
      gradient.addColorStop(0, '#ffffff');
      gradient.addColorStop(0.5, '#f0f0f0');
      gradient.addColorStop(1, '#d0d0d0');
    } else {
      gradient.addColorStop(0, color);
      gradient.addColorStop(0.5, color + 'CC');
      gradient.addColorStop(1, color + '80');
    }

    // Draw main cell
    ctx.fillStyle = gradient;
    ctx.fillRect(pixelX, pixelY, CELL_SIZE, CELL_SIZE);

    // Draw border with glow effect
    ctx.strokeStyle = isPowerUp ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = isPowerUp ? 2 : 1;
    ctx.strokeRect(pixelX, pixelY, CELL_SIZE, CELL_SIZE);

    // Add highlight for 3D effect
    if (color === '#ffffff') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      const highlightSize = Math.max(2, Math.floor(CELL_SIZE / 8));
      ctx.fillRect(pixelX + 1, pixelY + 1, CELL_SIZE - 2, highlightSize);
      ctx.fillRect(pixelX + 1, pixelY + 1, highlightSize, CELL_SIZE - 2);
    }

    // Add power-up indicator with enhanced glow
    if (isPowerUp) {
      const centerX = pixelX + CELL_SIZE / 2;
      const centerY = pixelY + CELL_SIZE / 2;
      const radius = Math.max(3, Math.floor(CELL_SIZE / 6));
      
      // Outer glow
      ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
      ctx.shadowBlur = Math.max(6, Math.floor(CELL_SIZE / 3));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
      ctx.fill();
      
      // Reset shadow
      ctx.shadowBlur = 0;
      
      // Animated sparkle effect
      const time = Date.now() * 0.008;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.8 + 0.2 * Math.sin(time)})`;
      ctx.beginPath();
      ctx.arc(centerX, centerY, Math.max(1, Math.floor(radius / 2)), 0, 2 * Math.PI);
      ctx.fill();

      // Additional sparkles for larger cells
      if (CELL_SIZE >= 24) {
        for (let i = 0; i < 4; i++) {
          const angle = (time + i * Math.PI / 2) % (Math.PI * 2);
          const sparkleDistance = Math.max(4, Math.floor(CELL_SIZE / 4));
          const sparkleX = centerX + Math.cos(angle) * sparkleDistance;
          const sparkleY = centerY + Math.sin(angle) * sparkleDistance;
          ctx.fillStyle = `rgba(255, 255, 255, ${0.4 + 0.3 * Math.sin(time + i)})`;
          ctx.beginPath();
          ctx.arc(sparkleX, sparkleY, 1, 0, 2 * Math.PI);
          ctx.fill();
        }
      }
    }
  };

  const drawGrid = (ctx: CanvasRenderingContext2D) => {
    const CELL_SIZE = cellSizeRef.current;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 0.5;

    for (let x = 0; x <= BOARD_WIDTH; x++) {
      ctx.beginPath();
      ctx.moveTo(x * CELL_SIZE, 0);
      ctx.lineTo(x * CELL_SIZE, BOARD_HEIGHT * CELL_SIZE);
      ctx.stroke();
    }

    for (let y = 0; y <= BOARD_HEIGHT; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * CELL_SIZE);
      ctx.lineTo(BOARD_WIDTH * CELL_SIZE, y * CELL_SIZE);
      ctx.stroke();
    }
  };

  const drawTetromino = (ctx: CanvasRenderingContext2D, piece: any) => {
    if (!piece) return;

    piece.shape.forEach((row: number[], rowIndex: number) => {
      row.forEach((cell: number, colIndex: number) => {
        if (cell) {
          const x = piece.position.x + colIndex;
          const y = piece.position.y + rowIndex;
          if (x >= 0 && x < BOARD_WIDTH && y >= 0 && y < BOARD_HEIGHT) {
            drawCell(ctx, x, y, piece.color, piece.hasPowerUp);
          }
        }
      });
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const CELL_SIZE = cellSizeRef.current;
    canvas.width = BOARD_WIDTH * CELL_SIZE;
    canvas.height = BOARD_HEIGHT * CELL_SIZE;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background with subtle gradient
    const bgGradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    bgGradient.addColorStop(0, 'rgba(0, 0, 0, 0.9)');
    bgGradient.addColorStop(0.5, 'rgba(10, 10, 30, 0.8)');
    bgGradient.addColorStop(1, 'rgba(0, 0, 0, 0.9)');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    drawGrid(ctx);

    // Draw placed pieces
    gameData.grid.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell) {
          drawCell(ctx, x, y, cell);
        }
      });
    });

    // Draw current piece with subtle glow
    if (gameData.currentPiece) {
      ctx.shadowColor = 'rgba(255, 255, 255, 0.3)';
      ctx.shadowBlur = Math.max(2, Math.floor(CELL_SIZE / 8));
      drawTetromino(ctx, gameData.currentPiece);
      ctx.shadowBlur = 0;
    }
  }, [gameData]);

  const CELL_SIZE = cellSizeRef.current;

  return (
    <div className="relative animate-scale-in">
      <div className="glass-panel rounded-2xl p-2 sm:p-4">
        <canvas
          ref={canvasRef}
          width={BOARD_WIDTH * CELL_SIZE}
          height={BOARD_HEIGHT * CELL_SIZE}
          className="rounded-xl shadow-2xl max-w-full h-auto"
          tabIndex={0}
          style={{
            touchAction: 'none', // Prevent scrolling on touch
            maxWidth: '100%',
            height: 'auto'
          }}
        />
      </div>
    </div>
  );
};

export default GameBoard;
