import React from 'react';
import type { PowerUp } from './TetrisGame';
import { Zap, Clock, Bomb, ArrowDown } from 'lucide-react';

interface PowerUpIndicatorProps {
  activePowerUps: PowerUp[];
}

const PowerUpIndicator: React.FC<PowerUpIndicatorProps> = ({ activePowerUps }) => {
  const getPowerUpInfo = (type: PowerUp['type']) => {
    switch (type) {
      case 'lineBomb':
        return { 
          name: 'Line Bomb', 
          color: 'from-red-500 to-pink-500', 
          icon: <Bomb className="w-3 h-3 sm:w-4 sm:h-4" />,
          bgColor: 'bg-red-500'
        };
      case 'columnClear':
        return { 
          name: 'Column Clear', 
          color: 'from-teal-500 to-cyan-500', 
          icon: <ArrowDown className="w-3 h-3 sm:w-4 sm:h-4" />,
          bgColor: 'bg-teal-500'
        };
      case 'slowTime':
        return { 
          name: 'Slow Time', 
          color: 'from-blue-500 to-indigo-500', 
          icon: <Clock className="w-3 h-3 sm:w-4 sm:h-4" />,
          bgColor: 'bg-blue-500'
        };
      default:
        return { 
          name: 'Unknown', 
          color: 'from-gray-500 to-gray-600', 
          icon: <Zap className="w-3 h-3 sm:w-4 sm:h-4" />,
          bgColor: 'bg-gray-500'
        };
    }
  };

  if (activePowerUps.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-4 sm:p-6 min-w-[200px] sm:min-w-[240px] animate-slide-up">
        <h3 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-6 flex items-center gap-2">
          <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400" />
          <span className="hidden sm:inline">Active Power-Ups</span>
          <span className="sm:hidden">Power-Ups</span>
        </h3>
        <div className="glass rounded-xl p-3 sm:p-4 text-center">
          <div className="text-gray-400 text-xs sm:text-sm">No active power-ups</div>
          <div className="text-xs text-gray-500 mt-1">
            <span className="hidden sm:inline">Clear lines with colored blocks to activate!</span>
            <span className="sm:hidden">Clear colored blocks!</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-2xl p-4 sm:p-6 min-w-[200px] sm:min-w-[240px] animate-slide-up">
      <h3 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-6 flex items-center gap-2">
        <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400" />
        <span className="hidden sm:inline">Active Power-Ups</span>
        <span className="sm:hidden">Power-Ups</span>
      </h3>
      
      <div className="space-y-3">
        {activePowerUps.map((powerUp, index) => {
          const info = getPowerUpInfo(powerUp.type);
          const timeLeft = powerUp.duration ? Math.ceil(powerUp.duration / 1000) : null;
          
          return (
            <div key={index} className="glass rounded-xl p-3 sm:p-4 power-up-glow animate-scale-in">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-gradient-to-r ${info.color} flex items-center justify-center text-white`}>
                    {info.icon}
                  </div>
                  <div>
                    <div className="text-white font-semibold text-sm sm:text-base">{info.name}</div>
                    {timeLeft && (
                      <div className="text-xs text-gray-400">
                        {timeLeft}s remaining
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {timeLeft && (
                <div className="w-full bg-gray-700 rounded-full h-1.5">
                  <div 
                    className={`bg-gradient-to-r ${info.color} h-1.5 rounded-full transition-all duration-100`}
                    style={{ width: `${(timeLeft / 10) * 100}%` }}
                  ></div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PowerUpIndicator;
