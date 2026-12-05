'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Lock, ArrowLeft } from 'lucide-react';

interface PasswordEntryProps {
  onLogin: (password: string) => Promise<void>;
  onExit: () => void;
}

export default function PasswordEntry({ onLogin, onExit }: PasswordEntryProps) {
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await onLogin(password);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Invalid password';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-black via-zinc-900 to-black">
      {/* Header with Exit Button */}
      <div className="bg-zinc-900 border-b border-zinc-800 px-4 py-3 flex items-center shadow-lg">
        <Button
          onClick={onExit}
          variant="ghost"
          size="sm"
          className="text-zinc-400 hover:text-white hover:bg-zinc-800"
        >
          <ArrowLeft className="w-5 h-5 mr-1" />
          Exit
        </Button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-8">
          <div className="flex justify-center mb-6">
            <div className="bg-green-500/10 p-4 rounded-full">
              <Lock className="w-12 h-12 text-green-500" />
            </div>
          </div>

          <h2 className="text-2xl font-bold text-center text-white mb-2">Credentials</h2>
          <p className="text-center text-gray-400 mb-8">Enter your access password</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-black border-zinc-700 text-white placeholder:text-gray-500 h-12"
                disabled={isLoading}
                autoFocus
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-500 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-green-600 hover:bg-green-700 h-12 text-lg"
              disabled={!password || isLoading}
            >
              {isLoading ? 'Verifying...' : 'Continue'}
            </Button>
          </form>
        </div>
      </div>
      </div>
    </div>
  );
}
