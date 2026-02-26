import React from 'react';
import { X, Trophy, Target, Zap, Star, Award } from 'lucide-react';

interface RulesModalProps {
  onClose: () => void;
}

const RulesModal: React.FC<RulesModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
      <div className="glass-panel rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto animate-scale-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-3">
            <Trophy className="w-6 h-6 text-yellow-400" />
            Game Rules & Scoring
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Basic Gameplay */}
          <div className="glass rounded-xl p-4">
            <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-400" />
              Basic Gameplay
            </h3>
            <div className="space-y-2 text-sm text-gray-300">
              <p>• Arrange falling tetromino blocks to create complete horizontal lines</p>
              <p>• Complete lines disappear and award points</p>
              <p>• Game ends when blocks reach the top of the grid</p>
              <p>• Use arrow keys (desktop) or touch controls (mobile) to move and rotate pieces</p>
            </div>
          </div>

          {/* Scoring System */}
          <div className="glass rounded-xl p-4">
            <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-green-400" />
              Scoring System
            </h3>
            <div className="space-y-3">
              <div className="glass-panel rounded-lg p-3">
                <h4 className="font-semibold text-white mb-2">Basic Actions</h4>
                <div className="space-y-1 text-sm text-gray-300">
                  <p>• <strong>Placing a piece:</strong> 10 points</p>
                  <p>• <strong>Soft drop (↓ key):</strong> 1 point per line</p>
                  <p>• <strong>Hard drop (Space):</strong> 2 points per line dropped</p>
                </div>
              </div>
              
              <div className="glass-panel rounded-lg p-3">
                <h4 className="font-semibold text-white mb-2">Line Clearing Bonuses</h4>
                <div className="space-y-1 text-sm text-gray-300">
                  <p>• <strong>1 Line:</strong> 100 × Level points</p>
                  <p>• <strong>2 Lines:</strong> 300 × Level points</p>
                  <p>• <strong>3 Lines:</strong> 500 × Level points</p>
                  <p>• <strong>4 Lines (Tetris):</strong> 800 × Level points</p>
                </div>
              </div>
            </div>
          </div>

          {/* Level Progression */}
          <div className="glass rounded-xl p-4">
            <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
              <Zap className="w-5 h-5 text-purple-400" />
              Level Progression
            </h3>
            <div className="space-y-2 text-sm text-gray-300">
              <p>• Level increases every 1,000 points (Level 1 → 2 → 3...)</p>
              <p>• Higher levels increase falling speed and scoring multipliers</p>
              <p>• Maximum level: 100</p>
              <p>• Each level makes the game 10% faster than the previous</p>
            </div>
          </div>

          {/* Power-Ups */}
          <div className="glass rounded-xl p-4">
            <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-400" />
              Power-Up Blocks
            </h3>
            <div className="space-y-3">
              <p className="text-sm text-gray-300 mb-3">
                Special colored blocks (15% chance) activate when part of a cleared line:
              </p>
              
              <div className="space-y-2">
                <div className="flex items-center gap-3 p-2 glass-panel rounded-lg">
                  <div className="w-4 h-4 rounded-full bg-red-500"></div>
                  <div className="text-sm">
                    <strong className="text-white">Line Bomb:</strong>
                    <span className="text-gray-300 ml-2">Clears an additional random line</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-2 glass-panel rounded-lg">
                  <div className="w-4 h-4 rounded-full bg-teal-500"></div>
                  <div className="text-sm">
                    <strong className="text-white">Column Clear:</strong>
                    <span className="text-gray-300 ml-2">Removes all blocks from a random column</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-2 glass-panel rounded-lg">
                  <div className="w-4 h-4 rounded-full bg-blue-500"></div>
                  <div className="text-sm">
                    <strong className="text-white">Slow Time:</strong>
                    <span className="text-gray-300 ml-2">Reduces falling speed for 10 seconds</span>
                  </div>
                </div>
              </div>
              
              <p className="text-xs text-gray-400 mt-3">
                * Power-ups provide gameplay benefits but do not award additional points
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="glass rounded-xl p-4">
            <h3 className="text-lg font-bold text-white mb-3">Controls</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold text-white mb-2">Desktop</h4>
                <div className="space-y-1 text-sm text-gray-300">
                  <p>• <kbd className="px-2 py-1 bg-gray-700 rounded text-xs">←→</kbd> Move left/right</p>
                  <p>• <kbd className="px-2 py-1 bg-gray-700 rounded text-xs">↑</kbd> Rotate piece</p>
                  <p>• <kbd className="px-2 py-1 bg-gray-700 rounded text-xs">↓</kbd> Soft drop</p>
                  <p>• <kbd className="px-2 py-1 bg-gray-700 rounded text-xs">Space</kbd> Hard drop</p>
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-white mb-2">Mobile</h4>
                <div className="space-y-1 text-sm text-gray-300">
                  <p>• Touch controls optimized for right-hand play</p>
                  <p>• Drop, Move Down, Move Left, Rotate, Move Right</p>
                  <p>• Visual feedback for all interactions</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="glass rounded-xl p-4">
            <h3 className="text-lg font-bold text-white mb-3">Pro Tips</h3>
            <div className="space-y-2 text-sm text-gray-300">
              <p>• Plan ahead using the next piece preview</p>
              <p>• Save power-up pieces for strategic moments</p>
              <p>• Clear multiple lines simultaneously for bonus points</p>
              <p>• Use soft drop to earn extra points while maintaining control</p>
              <p>• Hard drop for maximum points when you're confident about placement</p>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-white/10">
          <button
            onClick={onClose}
            className="w-full px-6 py-3 btn-modern rounded-xl font-bold flex items-center justify-center gap-2 hover-lift"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  );
};

export default RulesModal;
