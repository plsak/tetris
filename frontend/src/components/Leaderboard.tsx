import React from 'react';
import { Trophy, Medal, Award, User, Crown } from 'lucide-react';
import { useTopScores } from '../hooks/useQueries';
import { ScoreEntry } from '../backend';
import { truncatePrincipal } from './TetrisGame';

interface LeaderboardProps {
  limit?: number;
}

const Leaderboard: React.FC<LeaderboardProps> = ({ limit = 5 }) => {
  const { data: topScores = [], isLoading } = useTopScores(limit);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-5 h-5 text-yellow-400" />;
      case 2:
        return <Medal className="w-5 h-5 text-gray-300" />;
      case 3:
        return <Award className="w-5 h-5 text-amber-600" />;
      default:
        return <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-gray-400">#{rank}</span>;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'from-yellow-500/20 to-yellow-600/20 border-yellow-500/30';
      case 2:
        return 'from-gray-400/20 to-gray-500/20 border-gray-400/30';
      case 3:
        return 'from-amber-600/20 to-amber-700/20 border-amber-600/30';
      default:
        return 'from-purple-500/10 to-blue-500/10 border-purple-500/20';
    }
  };

  const formatScore = (score: bigint) => {
    return Number(score).toLocaleString();
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000); // Convert nanoseconds to milliseconds
    return date.toLocaleDateString();
  };

  // Helper function to get display name - ensure consistent principal ID formatting
  const getDisplayName = (entry: ScoreEntry) => {
    // If the displayName looks like a principal ID (contains dots and is the right format)
    // or if it's a long string without spaces, apply truncation to ensure consistency
    const displayName = entry.displayName;
    
    // Check if it's already in the correct shortened format (4 chars...4 chars)
    const shortenedPattern = /^[a-z0-9]{4}\.\.\.[a-z0-9]{4}$/;
    if (shortenedPattern.test(displayName)) {
      return displayName; // Already correctly formatted
    }
    
    // Check if it looks like a full principal ID (long alphanumeric string with dashes)
    const principalPattern = /^[a-z0-9-]{20,}$/;
    if (principalPattern.test(displayName)) {
      return truncatePrincipal(displayName);
    }
    
    // If it contains no spaces and is longer than 12 characters, it might be a principal ID
    if (!displayName.includes(' ') && displayName.length > 12) {
      return truncatePrincipal(displayName);
    }
    
    // Otherwise, it's likely a nickname, return as-is
    return displayName;
  };

  if (isLoading) {
    return (
      <div className="glass-panel rounded-2xl p-4 sm:p-6 animate-slide-up">
        <div className="flex items-center gap-3 mb-4 sm:mb-6">
          <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />
          <h3 className="text-lg sm:text-xl font-bold text-white">Leaderboard</h3>
        </div>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="glass rounded-xl p-3 loading-shimmer">
              <div className="h-4 bg-white/10 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (topScores.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-4 sm:p-6 animate-slide-up">
        <div className="flex items-center gap-3 mb-4 sm:mb-6">
          <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />
          <h3 className="text-lg sm:text-xl font-bold text-white">Leaderboard</h3>
        </div>
        <div className="glass rounded-xl p-4 text-center">
          <User className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-400 text-sm">No scores saved yet</p>
          <p className="text-xs text-gray-500 mt-1">
            Be the first to save your score!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-2xl p-4 sm:p-6 animate-slide-up">
      <div className="flex items-center gap-3 mb-4 sm:mb-6">
        <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />
        <h3 className="text-lg sm:text-xl font-bold text-white">Leaderboard</h3>
      </div>
      
      <div className="space-y-2 sm:space-y-3">
        {topScores.slice(0, limit).map((entry, index) => {
          const rank = index + 1;
          const displayName = getDisplayName(entry);
          
          return (
            <div
              key={`${entry.principal.toString()}-${entry.timestamp}`}
              className={`glass rounded-xl p-3 sm:p-4 bg-gradient-to-r ${getRankColor(rank)} border transition-all duration-200 hover:scale-[1.02]`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                  <div className="flex-shrink-0">
                    {getRankIcon(rank)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-white font-semibold text-sm sm:text-base truncate">
                      {displayName}
                    </div>
                    <div className="text-xs text-gray-400">
                      {formatDate(entry.timestamp)}
                    </div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-lg sm:text-xl font-bold text-white font-mono">
                    {formatScore(entry.score)}
                  </div>
                  <div className="text-xs text-gray-400">points</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      {topScores.length > limit && (
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-400">
            Showing top {limit} of {topScores.length} scores
          </p>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
