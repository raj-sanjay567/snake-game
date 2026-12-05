'use client';

import { Menu, Gamepad2, Key, User, Settings, LogOut } from 'lucide-react';
import { View } from '@/app/page';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface NavigationProps {
  currentView: View;
  onViewChange: (view: View) => void;
}

export default function Navigation({ currentView, onViewChange }: NavigationProps) {
  return (
    <nav className="bg-zinc-900/95 backdrop-blur-sm border-b border-zinc-800 px-4 py-3 flex justify-center items-center shadow-lg relative">
      <h1 className="text-base sm:text-lg md:text-xl font-outfit font-semibold tracking-wide flex items-center gap-2">
        <span className="text-rose-400">❤️</span>
        <span className="text-emerald-400">pooshi</span>
        <span className="text-rose-400">❤️</span>
        <span className="text-emerald-400">sanju</span>
        <span className="text-rose-400">❤️</span>
        <span className="text-emerald-400">lishi</span>
      </h1>

      <DropdownMenu>
        <DropdownMenuTrigger className="absolute right-4 p-2 hover:bg-zinc-800/50 rounded-lg transition-all text-zinc-300 hover:text-emerald-400">
          <Menu className="w-6 h-6" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 bg-zinc-900/95 backdrop-blur-sm border-zinc-800 shadow-xl">
          {/* All items have uniform styling */}
          <DropdownMenuItem
            onClick={() => onViewChange('game')}
            className="flex items-center gap-3 py-3 px-3 text-zinc-300 hover:text-emerald-400 hover:bg-zinc-800/50 cursor-pointer transition-colors"
          >
            <Gamepad2 className="w-5 h-5" />
            <span className="font-medium">Game</span>
          </DropdownMenuItem>

          <DropdownMenuSeparator className="bg-zinc-800/50" />

          <div className="flex items-center gap-3 py-3 px-3 text-zinc-300">
            <User className="w-5 h-5" />
            <span className="font-medium">User</span>
          </div>

          <div className="flex items-center gap-3 py-3 px-3 text-zinc-300">
            <Settings className="w-5 h-5" />
            <span className="font-medium">Settings</span>
          </div>

          <DropdownMenuItem
            onClick={() => onViewChange('chat')}
            className="flex items-center gap-3 py-3 px-3 text-zinc-300 hover:text-emerald-400 hover:bg-zinc-800/50 cursor-pointer transition-colors"
          >
            <Key className="w-5 h-5" />
            <span className="font-medium">Credentials</span>
          </DropdownMenuItem>

          <div className="flex items-center gap-3 py-3 px-3 text-zinc-300">
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Sign out</span>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );
}
