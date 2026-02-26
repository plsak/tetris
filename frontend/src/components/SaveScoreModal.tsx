import React, { useState } from 'react';
import { Save, X, Trophy, AlertCircle, Check } from 'lucide-react';
import { useSaveScore } from '../hooks/useQueries';

interface SaveScoreModalProps {
  score: number;
  linesCleared: number;
  level: number;
  onClose: () => void;
  onSaved?: () => void;
}

const SaveScoreModal: React.FC<SaveScoreModalProps> = ({
  score,
  linesCleared,
  level,
  onClose,
  onSaved
}) => {
  const [showConfirmation, setShowConfirmation] = useState(false);
  const saveScoreMutation = useSaveScore();

  const handleSave = async () => {
    try {
      await saveScoreMutation.mutateAsync(score);
      setShowConfirmation(true);
      setTimeout(() => {
        onSaved?.();
        onClose();
      }, 2000);
    } catch (error) {
      console.error('Failed to save score:', error);
    }
  };

  const handleSkip = () => {
    onClose();
  };

  if (showConfirmation) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
        <div className="glass-panel rounded-2xl p-6 max-w-md w-full mx-4 animate-scale-in">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-green-400" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
              Score Saved!
            </h2>
            <p className="text-gray-300 text-sm">
              Your score has been added to the leaderboard.
            </p>
            <div className="glass rounded-xl p-3 mt-4">
              <div className="text-2xl font-bold gradient-text font-mono">
                {score.toLocaleString()}
              </div>
              <div className="text-sm text-gray-400">points</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
      <div className="glass-panel rounded-2xl p-6 max-w-md w-full mx-4 animate-scale-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-3">
            <Trophy className="w-6 h-6 text-yellow-400" />
            Save Your Score
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="space-y-4 mb-6">
          <div className="glass rounded-xl p-4 text-center">
            <div className="text-3xl font-bold gradient-text font-mono mb-2">
              {score.toLocaleString()}
            </div>
            <div className="text-sm text-gray-400">Final Score</div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="glass rounded-xl p-3 text-center">
              <div className="text-lg font-bold text-white">{linesCleared}</div>
              <div className="text-xs text-gray-400">Lines Cleared</div>
            </div>
            <div className="glass rounded-xl p-3 text-center">
              <div className="text-lg font-bold text-purple-400">{level}</div>
              <div className="text-xs text-gray-400">Level Reached</div>
            </div>
          </div>

          <div className="glass rounded-xl p-4 bg-blue-500/10 border border-blue-500/20">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-blue-300 text-sm font-medium mb-1">
                  Save to Leaderboard
                </p>
                <p className="text-blue-200 text-xs">
                  Your score will be saved to the global leaderboard and visible to all players. 
                  You can save multiple scores over time.
                </p>
              </div>
            </div>
          </div>
        </div>

        {saveScoreMutation.isError && (
          <div className="glass rounded-xl p-3 bg-red-500/20 border border-red-500/30 mb-4">
            <p className="text-red-300 text-sm">
              Failed to save score. Please try again.
            </p>
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={handleSkip}
            disabled={saveScoreMutation.isPending}
            className="flex-1 px-4 py-3 btn-secondary rounded-xl font-medium disabled:opacity-50"
          >
            Skip
          </button>
          <button
            onClick={handleSave}
            disabled={saveScoreMutation.isPending}
            className="flex-1 px-4 py-3 btn-success rounded-xl font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saveScoreMutation.isPending ? (
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Score
          </button>
        </div>
      </div>
    </div>
  );
};

export default SaveScoreModal;
