import React from 'react';
import type { GameData } from './TetrisGame';
import { Trophy, Target, Zap, TrendingUp } from 'lucide-react';

interface GameStatsProps {
  gameData: GameData;
}

const GameStats: React.FC<GameStatsProps> = ({ gameData }) => {
  return (
    <div className="glass-panel rounded-2xl p-4 sm:p-6 min-w-[200px] sm:min-w-[240px] animate-slide-up">
      <h3 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-6 flex items-center gap-2">
        <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />
        <span className="hidden sm:inline">Game Stats</span>
        <span className="sm:hidden">Stats</span>
      </h3>
      
      <div className="space-y-3 sm:space-y-4">
        <div className="glass rounded-xl p-3 sm:p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-300 font-medium flex items-center gap-2 text-sm sm:text-base">
              <Target className="w-3 h-3 sm:w-4 sm:h-4" />
              Score
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold gradient-text font-mono">
            {gameData.score.toLocaleString()}
          </div>
        </div>
        
        <div className="glass rounded-xl p-3 sm:p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-300 font-medium flex items-center gap-2 text-sm sm:text-base">
              <Trophy className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400" />
              <span className="hidden sm:inline">High Score</span>
              <span className="sm:hidden">High</span>
            </span>
          </div>
          <div className="text-lg sm:text-xl font-bold text-yellow-400 font-mono">
            {gameData.highScore.toLocaleString()}
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          <div className="glass rounded-xl p-2 sm:p-3">
            <div className="text-gray-300 text-xs sm:text-sm font-medium mb-1">Lines</div>
            <div className="text-base sm:text-lg font-bold text-white font-mono">
              {gameData.linesCleared}
            </div>
          </div>
          
          <div className="glass rounded-xl p-2 sm:p-3">
            <div className="text-gray-300 text-xs sm:text-sm font-medium mb-1 flex items-center gap-1">
              <Zap className="w-2 h-2 sm:w-3 sm:h-3" />
              Level
            </div>
            <div className="text-base sm:text-lg font-bold text-purple-400 font-mono">
              {gameData.difficultyLevel}
            </div>
          </div>
        </div>
        
        <div className="glass rounded-xl p-3 sm:p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-green-400" />
            <span className="text-gray-300 text-xs sm:text-sm font-medium">
              <span className="hidden sm:inline">Next Level Progress</span>
              <span className="sm:hidden">Progress</span>
            </span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-1.5 sm:h-2 mb-2">
            <div 
              className="bg-gradient-to-r from-purple-500 to-pink-500 h-1.5 sm:h-2 rounded-full transition-all duration-300"
              style={{ width: `${(gameData.score % 1000) / 10}%` }}
            ></div>
          </div>
          <div className="text-xs text-gray-400 font-mono">
            {1000 - (gameData.score % 1000)} pts to level {gameData.difficultyLevel + 1}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameStats;
