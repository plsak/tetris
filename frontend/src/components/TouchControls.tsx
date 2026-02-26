import React from 'react';
import { ChevronLeft, ChevronRight, RotateCw, ArrowDown, ChevronsDown } from 'lucide-react';

interface TouchControlsProps {
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onRotate: () => void;
  onSoftDrop: () => void;
  onHardDrop: () => void;
  disabled?: boolean;
}

const TouchControls: React.FC<TouchControlsProps> = ({
  onMoveLeft,
  onMoveRight,
  onRotate,
  onSoftDrop,
  onHardDrop,
  disabled = false
}) => {
  const handleClick = (callback: () => void) => (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      callback();
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-4 w-full max-w-md animate-slide-up">
      <h3 className="text-lg font-bold text-white mb-4 text-center">Touch Controls</h3>
      
      <div className="grid grid-cols-5 gap-3">
        {/* Hard Drop */}
        <button
          onClick={handleClick(onHardDrop)}
          disabled={disabled}
          className={`
            aspect-square rounded-xl font-bold text-white flex items-center justify-center
            transition-all duration-150 active:scale-95 touch-manipulation
            ${disabled 
              ? 'bg-gray-600 cursor-not-allowed opacity-50' 
              : 'btn-success hover-lift shadow-lg active:shadow-sm'
            }
          `}
          style={{ minHeight: '60px' }}
        >
          <ChevronsDown className="w-6 h-6" />
        </button>

        {/* Soft Drop (Move Down One Line) */}
        <button
          onClick={handleClick(onSoftDrop)}
          disabled={disabled}
          className={`
            aspect-square rounded-xl font-bold text-white flex items-center justify-center
            transition-all duration-150 active:scale-95 touch-manipulation
            ${disabled 
              ? 'bg-gray-600 cursor-not-allowed opacity-50' 
              : 'bg-gradient-to-br from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 hover-lift shadow-lg active:shadow-sm'
            }
          `}
          style={{ minHeight: '60px' }}
        >
          <ArrowDown className="w-6 h-6" />
        </button>

        {/* Move Left */}
        <button
          onClick={handleClick(onMoveLeft)}
          disabled={disabled}
          className={`
            aspect-square rounded-xl font-bold text-white flex items-center justify-center
            transition-all duration-150 active:scale-95 touch-manipulation
            ${disabled 
              ? 'bg-gray-600 cursor-not-allowed opacity-50' 
              : 'btn-secondary hover-lift shadow-lg active:shadow-sm'
            }
          `}
          style={{ minHeight: '60px' }}
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        {/* Rotate */}
        <button
          onClick={handleClick(onRotate)}
          disabled={disabled}
          className={`
            aspect-square rounded-xl font-bold text-white flex items-center justify-center
            transition-all duration-150 active:scale-95 touch-manipulation
            ${disabled 
              ? 'bg-gray-600 cursor-not-allowed opacity-50' 
              : 'btn-modern hover-lift shadow-lg active:shadow-sm'
            }
          `}
          style={{ minHeight: '60px' }}
        >
          <RotateCw className="w-6 h-6" />
        </button>

        {/* Move Right */}
        <button
          onClick={handleClick(onMoveRight)}
          disabled={disabled}
          className={`
            aspect-square rounded-xl font-bold text-white flex items-center justify-center
            transition-all duration-150 active:scale-95 touch-manipulation
            ${disabled 
              ? 'bg-gray-600 cursor-not-allowed opacity-50' 
              : 'btn-secondary hover-lift shadow-lg active:shadow-sm'
            }
          `}
          style={{ minHeight: '60px' }}
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-5 gap-2 text-xs text-gray-300 text-center">
        <span>Drop</span>
        <span>Move Down</span>
        <span>Move Left</span>
        <span>Rotate</span>
        <span>Move Right</span>
      </div>
    </div>
  );
};

export default TouchControls;
