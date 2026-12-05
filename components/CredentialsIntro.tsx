'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  ArrowLeft,
  Gamepad2,
  Target,
  Zap,
  Trophy,
  Eye,
  EyeOff,
  Keyboard,
  Smartphone
} from 'lucide-react';

interface CredentialsIntroProps {
  onLogin: (password: string) => Promise<void>;
  onExit: () => void;
}

export default function CredentialsIntro({ onLogin, onExit }: CredentialsIntroProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="h-full flex flex-col bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950">
      {/* Header */}
      <div className="bg-zinc-900/80 backdrop-blur-sm border-b border-zinc-800 px-4 py-3 flex items-center shadow-lg">
        <Button
          onClick={onExit}
          variant="ghost"
          size="sm"
          className="text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800/50 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-1" />
          Back
        </Button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 mb-6 shadow-lg shadow-emerald-900/50">
              <Gamepad2 className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
              Welcome to the World of <span className="text-emerald-400">Snake</span>
            </h1>
            <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
              A timeless arcade classic, redesigned with a modern touch
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-2 gap-6 mb-12">
            {/* The Classic Concept */}
            <div className="bg-zinc-900/50 backdrop-blur-sm border border-zinc-800 rounded-2xl p-6 hover:border-emerald-800 transition-colors">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <Target className="w-6 h-6 text-emerald-400" />
                </div>
                <h2 className="text-xl font-semibold text-white">The Classic Concept</h2>
              </div>
              <p className="text-zinc-400 leading-relaxed">
                Guide the snake across the board, collect food to grow longer, and achieve the highest score possible.
                A simple objective that creates endless challenge and excitement.
              </p>
            </div>

            {/* How It Works */}
            <div className="bg-zinc-900/50 backdrop-blur-sm border border-zinc-800 rounded-2xl p-6 hover:border-emerald-800 transition-colors">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <Zap className="w-6 h-6 text-emerald-400" />
                </div>
                <h2 className="text-xl font-semibold text-white">How It Works</h2>
              </div>
              <ul className="text-zinc-400 space-y-2 leading-relaxed">
                <li>• The snake moves across a grid</li>
                <li>• Food appears at random positions</li>
                <li>• Each item increases your score and length</li>
                <li>• Challenge grows with speed and size</li>
              </ul>
            </div>

            {/* Game Controls */}
            <div className="bg-zinc-900/50 backdrop-blur-sm border border-zinc-800 rounded-2xl p-6 hover:border-emerald-800 transition-colors">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <Keyboard className="w-6 h-6 text-emerald-400" />
                </div>
                <h2 className="text-xl font-semibold text-white">Desktop Controls</h2>
              </div>
              <ul className="text-zinc-400 space-y-2 leading-relaxed">
                <li>• <span className="text-emerald-400 font-medium">Arrow Keys</span> - Navigate</li>
                <li>• <span className="text-emerald-400 font-medium">WASD</span> - Alternative control</li>
                <li>• <span className="text-emerald-400 font-medium">Spacebar</span> - Pause/Resume</li>
              </ul>
            </div>

            {/* Mobile Controls */}
            <div className="bg-zinc-900/50 backdrop-blur-sm border border-zinc-800 rounded-2xl p-6 hover:border-emerald-800 transition-colors">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <Smartphone className="w-6 h-6 text-emerald-400" />
                </div>
                <h2 className="text-xl font-semibold text-white">Mobile Controls</h2>
              </div>
              <ul className="text-zinc-400 space-y-2 leading-relaxed">
                <li>• <span className="text-emerald-400 font-medium">Touch Pad</span> - Directional buttons</li>
                <li>• <span className="text-emerald-400 font-medium">Swipe</span> - Gesture control</li>
                <li>• <span className="text-emerald-400 font-medium">Responsive</span> - Fits any screen</li>
              </ul>
            </div>
          </div>

          {/* The Experience */}
          <div className="bg-gradient-to-br from-emerald-900/20 to-emerald-800/10 border border-emerald-800/50 rounded-2xl p-6 mb-12">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-emerald-500/20 rounded-lg">
                <Trophy className="w-6 h-6 text-emerald-400" />
              </div>
              <h2 className="text-xl font-semibold text-white">The Experience</h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 text-zinc-300">
              <div className="flex items-start gap-2">
                <span className="text-emerald-400 mt-0.5">✓</span>
                <span>Responsive game board</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-emerald-400 mt-0.5">✓</span>
                <span>Smooth movement</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-emerald-400 mt-0.5">✓</span>
                <span>Progressive difficulty</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-emerald-400 mt-0.5">✓</span>
                <span>Score tracking</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-emerald-400 mt-0.5">✓</span>
                <span>High score persistence</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-emerald-400 mt-0.5">✓</span>
                <span>Mobile-friendly controls</span>
              </div>
            </div>
          </div>

          {/* Access Section */}
          <div className="bg-zinc-900/80 backdrop-blur-sm border border-zinc-800 rounded-2xl p-8 max-w-md mx-auto">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">Ready to continue?</h2>
              <p className="text-zinc-400">Enter your access credentials to proceed</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-zinc-950 border-zinc-700 text-white placeholder:text-zinc-500 h-12 pr-12 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  disabled={isLoading}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600 text-white h-12 text-base font-medium shadow-lg shadow-emerald-900/30 transition-all"
                disabled={!password || isLoading}
              >
                {isLoading ? 'Verifying...' : 'Continue'}
              </Button>
            </form>
          </div>

          {/* Footer Spacing */}
          <div className="h-8"></div>
        </div>
      </div>
    </div>
  );
}
