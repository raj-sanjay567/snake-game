'use client';

import { useState, useEffect } from 'react';
import CredentialsIntro from './CredentialsIntro';
import ChatInterface from './ChatInterface';

interface ChatProps {
  onExit: () => void;
  requireAuth?: boolean;
}

export default function Chat({ onExit, requireAuth = true }: ChatProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<{
    username: string;
    displayName: string;
  } | null>(null);

  const checkAuth = async () => {
    try {
      // If requireAuth is true, always show password page
      if (requireAuth) {
        setIsLoading(false);
        return;
      }

      const response = await fetch('/api/auth/check');
      const data = await response.json();

      if (data.isAuthenticated) {
        setIsAuthenticated(true);
        setUser(data.user);
      }
    } catch (error) {
      console.error('Auth check error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Check authentication status on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const handleLogin = async (password: string) => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'Login failed');
    }

    const data = await response.json();
    setUser(data.user);
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    try {
      // Clear server-side session
      await fetch('/api/auth/logout', { method: 'POST' });
      // Clear client-side state
      setIsAuthenticated(false);
      setUser(null);
      // Return to game
      onExit();
    } catch (error) {
      console.error('Logout error:', error);
      // Even if API fails, clear client state and exit
      setIsAuthenticated(false);
      setUser(null);
      onExit();
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500 mx-auto mb-4"></div>
          <p className="text-zinc-400 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <CredentialsIntro onLogin={handleLogin} onExit={onExit} />;
  }

  return <ChatInterface user={user!} onLogout={handleLogout} onExit={onExit} />;
}
