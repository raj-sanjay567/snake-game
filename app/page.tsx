'use client';

import { useState } from 'react';
import SnakeGame from '@/components/SnakeGame';
import Chat from '@/components/Chat';
import Navigation from '@/components/Navigation';

export type View = 'game' | 'chat';

export default function Home() {
  const [currentView, setCurrentView] = useState<View>('game');

  return (
    <main className="h-dvh w-full max-w-full bg-zinc-900 flex flex-col overflow-hidden">
      <Navigation currentView={currentView} onViewChange={setCurrentView} />

      <div className="flex-1 overflow-hidden relative min-h-0">
        {/* Keep SnakeGame mounted but hidden when in chat view */}
        <div
          className={`absolute inset-0 ${currentView === 'game' ? 'block' : 'hidden'}`}
        >
          <SnakeGame isActive={currentView === 'game'} />
        </div>

        {/* Chat view */}
        {currentView === 'chat' && (
          <div className="absolute inset-0">
            <Chat onExit={() => setCurrentView('game')} />
          </div>
        )}
      </div>
    </main>
  );
}
