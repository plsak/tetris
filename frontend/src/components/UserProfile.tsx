import React, { useState, useEffect } from 'react';
import { useUserProfile, useSaveUserProfile } from '../hooks/useQueries';
import { User, Edit3, Save, X, Copy, Check, AlertCircle } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';

interface UserProfileProps {
  onClose: () => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ onClose }) => {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading } = useUserProfile();
  const saveProfileMutation = useSaveUserProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [nickname, setNickname] = useState('');
  const [copied, setCopied] = useState(false);
  const [nicknameError, setNicknameError] = useState<string | null>(null);

  const principalId = identity?.getPrincipal().toString() || '';

  useEffect(() => {
    if (userProfile) {
      setNickname(userProfile.name);
    } else {
      // If no profile exists, start in editing mode
      setIsEditing(true);
    }
  }, [userProfile]);

  // Clear nickname error when user starts typing
  useEffect(() => {
    if (nicknameError) {
      setNicknameError(null);
    }
  }, [nickname]);

  const handleSave = async () => {
    if (nickname.trim()) {
      try {
        await saveProfileMutation.mutateAsync({ name: nickname.trim() });
        setIsEditing(false);
        setNicknameError(null);
      } catch (error: any) {
        console.error('Failed to save profile:', error);
        
        // Check if the error is about nickname uniqueness
        if (error.message && error.message.includes('Nickname already taken')) {
          setNicknameError('This nickname is already taken by another user. Please choose a different one.');
        } else {
          setNicknameError('Failed to save nickname. Please try again.');
        }
      }
    }
  };

  const handleCancel = () => {
    if (userProfile) {
      setNickname(userProfile.name);
      setIsEditing(false);
    } else {
      onClose();
    }
    setNicknameError(null);
  };

  const copyPrincipalId = async () => {
    try {
      await navigator.clipboard.writeText(principalId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy principal ID:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
        <div className="glass-panel rounded-2xl p-6 max-w-md w-full mx-4">
          <div className="flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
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
            <User className="w-6 h-6 text-purple-400" />
            User Profile
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Principal ID Section - Always shown for authenticated users with FULL principal ID */}
          <div className="glass rounded-xl p-4">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Principal ID
            </label>
            <div className="flex items-center gap-2">
              <div className="flex-1 px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg text-white font-mono text-sm break-all">
                {principalId}
              </div>
              <button
                onClick={copyPrincipalId}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
                title="Copy Principal ID"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Your unique Internet Identity identifier
            </p>
          </div>

          {/* Nickname Section */}
          <div className="glass rounded-xl p-4">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Nickname
            </label>
            
            {isEditing ? (
              <div className="space-y-3">
                <div>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="Enter your nickname"
                    className={`w-full px-3 py-2 bg-white/10 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:border-transparent ${
                      nicknameError 
                        ? 'border-red-500 focus:ring-red-400' 
                        : 'border-white/20 focus:ring-purple-400'
                    }`}
                    maxLength={50}
                    autoFocus
                  />
                  {nicknameError && (
                    <div className="flex items-center gap-2 mt-2 text-red-400 text-sm">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{nicknameError}</span>
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleSave}
                    disabled={!nickname.trim() || saveProfileMutation.isPending}
                    className="flex-1 px-4 py-2 btn-success rounded-lg font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saveProfileMutation.isPending ? (
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Save
                  </button>
                  <button
                    onClick={handleCancel}
                    disabled={saveProfileMutation.isPending}
                    className="flex-1 px-4 py-2 btn-secondary rounded-lg font-medium disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div className="text-white font-medium">
                  {userProfile?.name || (
                    <span className="text-gray-400 italic">
                      No nickname set
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {!userProfile && !isEditing && (
            <div className="glass rounded-xl p-4 text-center">
              <p className="text-gray-300 text-sm mb-3">
                Set a nickname to personalize your gaming experience!
              </p>
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 btn-modern rounded-lg font-medium flex items-center justify-center gap-2 mx-auto"
              >
                <Edit3 className="w-4 h-4" />
                Set Nickname
              </button>
            </div>
          )}

          {/* General error message for non-uniqueness errors */}
          {saveProfileMutation.isError && !nicknameError && (
            <div className="glass rounded-xl p-3 bg-red-500/20 border border-red-500/30">
              <p className="text-red-300 text-sm">
                Failed to save nickname. Please try again.
              </p>
            </div>
          )}

          {saveProfileMutation.isSuccess && !isEditing && (
            <div className="glass rounded-xl p-3 bg-green-500/20 border border-green-500/30">
              <p className="text-green-300 text-sm">
                Nickname saved successfully!
              </p>
            </div>
          )}

          {copied && (
            <div className="glass rounded-xl p-3 bg-blue-500/20 border border-blue-500/30">
              <p className="text-blue-300 text-sm">
                Principal ID copied to clipboard!
              </p>
            </div>
          )}

          {/* Nickname uniqueness info */}
          <div className="glass rounded-xl p-3 bg-blue-500/10 border border-blue-500/20">
            <p className="text-blue-300 text-xs">
              <strong>Note:</strong> Nicknames must be unique across all users. Choose something that represents you!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
