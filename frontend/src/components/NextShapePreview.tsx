import React, { useRef, useEffect } from 'react';
import type { Tetromino } from './TetrisGame';
import { Eye, Star } from 'lucide-react';

interface NextShapePreviewProps {
  nextPiece: Tetromino | null;
}

const PREVIEW_WIDTH = 4;
const PREVIEW_HEIGHT = 4;

// Responsive cell size for preview
const getPreviewCellSize = () => {
  if (typeof window === 'undefined') return 24;
  
  const screenWidth = window.innerWidth;
  if (screenWidth < 640) { // Mobile
    return 18;
  } else if (screenWidth < 1024) { // Tablet
    return 20;
  } else { // Desktop
    return 24;
  }
};

const NextShapePreview: React.FC<NextShapePreviewProps> = ({ nextPiece }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cellSizeRef = useRef(getPreviewCellSize());

  // Update cell size on window resize
  useEffect(() => {
    const handleResize = () => {
      cellSizeRef.current = getPreviewCellSize();
      // Force re-render by updating canvas dimensions
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = PREVIEW_WIDTH * cellSizeRef.current;
        canvas.height = PREVIEW_HEIGHT * cellSizeRef.current;
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const drawCell = (ctx: CanvasRenderingContext2D, x: number, y: number, color: string, isPowerUp = false) => {
    const CELL_SIZE = cellSizeRef.current;
    const pixelX = x * CELL_SIZE;
    const pixelY = y * CELL_SIZE;

    // Draw main cell with gradient
    const gradient = ctx.createLinearGradient(pixelX, pixelY, pixelX + CELL_SIZE, pixelY + CELL_SIZE);
    if (color === '#ffffff') {
      gradient.addColorStop(0, '#ffffff');
      gradient.addColorStop(1, '#e0e0e0');
    } else {
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, color + '80');
    }
    
    ctx.fillStyle = gradient;
    ctx.fillRect(pixelX, pixelY, CELL_SIZE, CELL_SIZE);

    // Draw border with subtle glow
    ctx.strokeStyle = isPowerUp ? 'rgba(255, 255, 255, 0.8)' : 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(pixelX, pixelY, CELL_SIZE, CELL_SIZE);

    // Add highlight for white blocks
    if (color === '#ffffff') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      const highlightSize = Math.max(1, Math.floor(CELL_SIZE / 6));
      ctx.fillRect(pixelX + 1, pixelY + 1, CELL_SIZE - 2, highlightSize);
    }

    // Add power-up indicator with glow
    if (isPowerUp) {
      const centerX = pixelX + CELL_SIZE / 2;
      const centerY = pixelY + CELL_SIZE / 2;
      const radius = Math.max(2, Math.floor(CELL_SIZE / 5));
      
      // Outer glow
      ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
      ctx.shadowBlur = Math.max(4, Math.floor(CELL_SIZE / 3));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
      ctx.fill();
      
      // Reset shadow
      ctx.shadowBlur = 0;
      
      // Inner sparkle
      const time = Date.now() * 0.005;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.7 + 0.3 * Math.sin(time)})`;
      ctx.beginPath();
      ctx.arc(centerX, centerY, Math.max(1, Math.floor(radius / 2)), 0, 2 * Math.PI);
      ctx.fill();
    }
  };

  const drawTetromino = (ctx: CanvasRenderingContext2D, piece: Tetromino) => {
    // Center the piece in the preview area
    const offsetX = Math.floor((PREVIEW_WIDTH - piece.shape[0].length) / 2);
    const offsetY = Math.floor((PREVIEW_HEIGHT - piece.shape.length) / 2);

    piece.shape.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        if (cell) {
          const x = offsetX + colIndex;
          const y = offsetY + rowIndex;
          if (x >= 0 && x < PREVIEW_WIDTH && y >= 0 && y < PREVIEW_HEIGHT) {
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
    canvas.width = PREVIEW_WIDTH * CELL_SIZE;
    canvas.height = PREVIEW_HEIGHT * CELL_SIZE;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background with subtle gradient
    const bgGradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    bgGradient.addColorStop(0, 'rgba(0, 0, 0, 0.8)');
    bgGradient.addColorStop(1, 'rgba(0, 0, 0, 0.6)');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw subtle grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 0.5;

    for (let x = 0; x <= PREVIEW_WIDTH; x++) {
      ctx.beginPath();
      ctx.moveTo(x * CELL_SIZE, 0);
      ctx.lineTo(x * CELL_SIZE, PREVIEW_HEIGHT * CELL_SIZE);
      ctx.stroke();
    }

    for (let y = 0; y <= PREVIEW_HEIGHT; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * CELL_SIZE);
      ctx.lineTo(PREVIEW_WIDTH * CELL_SIZE, y * CELL_SIZE);
      ctx.stroke();
    }

    // Draw next piece
    if (nextPiece) {
      drawTetromino(ctx, nextPiece);
    }
  }, [nextPiece]);

  const CELL_SIZE = cellSizeRef.current;

  return (
    <div className="glass-panel rounded-2xl p-4 sm:p-6 min-w-[200px] sm:min-w-[240px] animate-slide-up">
      <h3 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-6 flex items-center gap-2">
        <Eye className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-400" />
        <span className="hidden sm:inline">Next Shape</span>
        <span className="sm:hidden">Next</span>
      </h3>
      
      <div className="flex justify-center mb-4">
        <div className="glass rounded-xl p-2 sm:p-3">
          <canvas
            ref={canvasRef}
            width={PREVIEW_WIDTH * CELL_SIZE}
            height={PREVIEW_HEIGHT * CELL_SIZE}
            className="rounded-lg max-w-full h-auto"
            style={{
              maxWidth: '100%',
              height: 'auto'
            }}
          />
        </div>
      </div>
      
      {nextPiece?.hasPowerUp && (
        <div className="glass rounded-xl p-3 text-center power-up-glow animate-scale-in">
          <div className="flex items-center justify-center gap-2">
            <Star className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400" />
            <span className="text-xs sm:text-sm text-yellow-400 font-bold">Power-Up Block!</span>
            <Star className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400" />
          </div>
          <div className="text-xs text-gray-300 mt-1">
            Clear a line to activate
          </div>
        </div>
      )}
    </div>
  );
};

export default NextShapePreview;
