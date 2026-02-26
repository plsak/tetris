import React from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { LogIn, LogOut } from 'lucide-react';

const LoginButton: React.FC = () => {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  const isAuthenticated = !!identity;
  const disabled = loginStatus === 'logging-in';
  const text = loginStatus === 'logging-in' ? 'Logging in...' : isAuthenticated ? 'Logout' : 'Login';

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: any) {
        console.error('Login error:', error);
        if (error.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  return (
    <button
      onClick={handleAuth}
      disabled={disabled}
      className={`px-3 py-2 rounded-lg transition-colors font-medium text-sm flex items-center gap-2 ${
        isAuthenticated
          ? 'bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30'
          : 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30'
      } disabled:opacity-50`}
    >
      {loginStatus === 'logging-in' ? (
        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : isAuthenticated ? (
        <LogOut className="w-4 h-4" />
      ) : (
        <LogIn className="w-4 h-4" />
      )}
      <span className="hidden sm:inline">{text}</span>
    </button>
  );
};

export default LoginButton;
