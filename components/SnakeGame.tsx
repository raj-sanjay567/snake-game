'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Pause, RotateCcw, ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type GameState = 'READY' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

interface Position {
  x: number;
  y: number;
}

interface SnakeGameProps {
  isActive: boolean;
}

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 3;
const MIN_SPEED = 50;

// Design system colors
const COLORS = {
  background: '#1a1a1a',
  grid: '#2a2a2a',
  snake: '#10b981',  // Emerald green
  snakeBody: '#14b887',
  snakeHead: '#059669',
  snakeDark: '#047857',
  food: '#ef4444',
  foodHighlight: '#f87171',
  foodDark: '#dc2626',
  text: '#e5e7eb',
  textMuted: '#9ca3af',
  accent: '#10b981',
};

export default function SnakeGame({ isActive }: SnakeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [nextDirection, setNextDirection] = useState<Direction>('RIGHT');
  const [gameState, setGameState] = useState<GameState>('READY');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  const [boardSize, setBoardSize] = useState(400);

  const gameLoopRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);

  // Swipe detection refs
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // Helper function to change direction (prevents illegal reverse)
  const changeDirection = useCallback((newDirection: Direction) => {
    if (gameState === 'GAME_OVER' || gameState === 'READY') return;

    const opposites: Record<Direction, Direction> = {
      UP: 'DOWN',
      DOWN: 'UP',
      LEFT: 'RIGHT',
      RIGHT: 'LEFT',
    };

    if (direction !== opposites[newDirection]) {
      setDirection(newDirection);
      setNextDirection(newDirection);
    }
  }, [gameState, direction]);

  // Load high score
  useEffect(() => {
    const saved = localStorage.getItem('snake_high_score');
    if (saved) setHighScore(parseInt(saved, 10));
  }, []);

  // Dynamic board sizing based on viewport
  useEffect(() => {
    const calculateBoardSize = () => {
      if (!containerRef.current) return;

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const isMobile = viewportWidth < 768;

      // Calculate reserved height dynamically
      // Mobile: header (56px + safe area), score (~100px), controls (~90px), d-pad (~200px), spacing (~80px)
      // Desktop: header (56px), score (~100px), controls (~100px), spacing (~80px)
      const reservedHeight = isMobile ? 526 : 336;
      const availableHeight = viewportHeight - reservedHeight;

      // Calculate available width with proper margins
      const horizontalPadding = isMobile ? 24 : 32;
      const availableWidth = Math.min(viewportWidth - horizontalPadding, 1024);

      // Use the smaller dimension to maintain 1:1 square aspect ratio
      const maxSize = Math.min(availableWidth, availableHeight);

      // Clamp based on viewport width for responsive sizing
      let minSize = 240;
      let maxAllowed = 800;

      if (viewportWidth <= 320) {
        minSize = 240;
        maxAllowed = 280;
      } else if (viewportWidth <= 360) {
        minSize = 260;
        maxAllowed = 320;
      } else if (viewportWidth <= 390) {
        minSize = 280;
        maxAllowed = 350;
      } else if (viewportWidth <= 430) {
        minSize = 300;
        maxAllowed = 390;
      }

      const optimalSize = Math.max(minSize, Math.min(maxSize, maxAllowed));

      setBoardSize(optimalSize);
    };

    calculateBoardSize();

    // Use ResizeObserver for responsive updates
    const resizeObserver = new ResizeObserver(() => {
      calculateBoardSize();
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // Also listen to window resize as backup
    window.addEventListener('resize', calculateBoardSize);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', calculateBoardSize);
    };
  }, []);

  // Generate random food
  const generateFood = useCallback((snakeBody: Position[]): Position => {
    let newFood: Position;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (snakeBody.some((s) => s.x === newFood.x && s.y === newFood.y));
    return newFood;
  }, []);

  // Check collisions (only self-collision, walls wrap around)
  const checkCollision = useCallback((head: Position, body: Position[]): boolean => {
    return body.slice(0, -1).some((s) => s.x === head.x && s.y === head.y);
  }, []);

  // Update game logic
  const updateGame = useCallback(() => {
    setSnake((prevSnake) => {
      const head = prevSnake[0];
      let newHead: Position;

      switch (direction) {
        case 'UP':
          newHead = { x: head.x, y: head.y - 1 };
          break;
        case 'DOWN':
          newHead = { x: head.x, y: head.y + 1 };
          break;
        case 'LEFT':
          newHead = { x: head.x - 1, y: head.y };
          break;
        case 'RIGHT':
          newHead = { x: head.x + 1, y: head.y };
          break;
      }

      // Wrap around boundaries
      if (newHead.x < 0) newHead.x = GRID_SIZE - 1;
      if (newHead.x >= GRID_SIZE) newHead.x = 0;
      if (newHead.y < 0) newHead.y = GRID_SIZE - 1;
      if (newHead.y >= GRID_SIZE) newHead.y = 0;

      if (checkCollision(newHead, prevSnake)) {
        setGameState('GAME_OVER');
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check if food eaten
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore((prev) => {
          const newScore = prev + 10;
          if (newScore > highScore) {
            setHighScore(newScore);
            localStorage.setItem('snake_high_score', newScore.toString());
          }
          return newScore;
        });
        setSpeed((prev) => Math.max(MIN_SPEED, prev - SPEED_INCREMENT));
        setFood(generateFood(newSnake));
        return newSnake;
      } else {
        newSnake.pop();
        return newSnake;
      }
    });
  }, [direction, food, highScore, checkCollision, generateFood]);

  // Game loop with requestAnimationFrame
  const gameLoop = useCallback(
    (timestamp: number) => {
      if (gameState !== 'PLAYING' || !isActive) {
        return;
      }

      if (timestamp - lastUpdateRef.current >= speed) {
        lastUpdateRef.current = timestamp;
        updateGame();
      }

      gameLoopRef.current = requestAnimationFrame(gameLoop);
    },
    [gameState, speed, updateGame, isActive]
  );

  // Start/stop game loop
  useEffect(() => {
    if (gameState === 'PLAYING' && isActive) {
      lastUpdateRef.current = performance.now();
      gameLoopRef.current = requestAnimationFrame(gameLoop);
    } else {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
        gameLoopRef.current = null;
      }
    }

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [gameState, gameLoop, isActive]);

  // Enhanced snake rendering function
  const drawSnakeHead = (ctx: CanvasRenderingContext2D, x: number, y: number, cellSize: number, dir: Direction) => {
    const centerX = x * cellSize + cellSize / 2;
    const centerY = y * cellSize + cellSize / 2;
    const radius = cellSize / 2 - 2;

    // Draw head with gradient
    const gradient = ctx.createRadialGradient(centerX - radius / 3, centerY - radius / 3, radius / 4, centerX, centerY, radius);
    gradient.addColorStop(0, COLORS.snake);
    gradient.addColorStop(1, COLORS.snakeDark);

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();

    // Draw eyes based on direction
    ctx.fillStyle = '#1a1a1a';
    const eyeSize = cellSize / 8;
    const eyeOffset = cellSize / 5;

    let eye1X = centerX, eye1Y = centerY, eye2X = centerX, eye2Y = centerY;

    switch (dir) {
      case 'UP':
        eye1X = centerX - eyeOffset;
        eye1Y = centerY - eyeOffset / 2;
        eye2X = centerX + eyeOffset;
        eye2Y = centerY - eyeOffset / 2;
        break;
      case 'DOWN':
        eye1X = centerX - eyeOffset;
        eye1Y = centerY + eyeOffset / 2;
        eye2X = centerX + eyeOffset;
        eye2Y = centerY + eyeOffset / 2;
        break;
      case 'LEFT':
        eye1X = centerX - eyeOffset / 2;
        eye1Y = centerY - eyeOffset;
        eye2X = centerX - eyeOffset / 2;
        eye2Y = centerY + eyeOffset;
        break;
      case 'RIGHT':
        eye1X = centerX + eyeOffset / 2;
        eye1Y = centerY - eyeOffset;
        eye2X = centerX + eyeOffset / 2;
        eye2Y = centerY + eyeOffset;
        break;
    }

    // Draw eyes
    ctx.beginPath();
    ctx.arc(eye1X, eye1Y, eyeSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(eye2X, eye2Y, eyeSize, 0, Math.PI * 2);
    ctx.fill();

    // Eye highlights
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(eye1X - eyeSize / 3, eye1Y - eyeSize / 3, eyeSize / 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(eye2X - eyeSize / 3, eye2Y - eyeSize / 3, eyeSize / 3, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawSnakeBody = (ctx: CanvasRenderingContext2D, x: number, y: number, cellSize: number, isLast: boolean) => {
    const centerX = x * cellSize + cellSize / 2;
    const centerY = y * cellSize + cellSize / 2;
    const radius = (cellSize / 2 - 3) * (isLast ? 0.8 : 1);

    // Draw body segment with gradient
    const gradient = ctx.createRadialGradient(centerX - radius / 3, centerY - radius / 3, radius / 4, centerX, centerY, radius);
    gradient.addColorStop(0, COLORS.snakeBody);
    gradient.addColorStop(1, COLORS.snakeDark);

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();

    // Add subtle highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.beginPath();
    ctx.arc(centerX - radius / 3, centerY - radius / 3, radius / 2, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawFood = (ctx: CanvasRenderingContext2D, x: number, y: number, cellSize: number) => {
    const centerX = x * cellSize + cellSize / 2;
    const centerY = y * cellSize + cellSize / 2;
    const radius = cellSize / 2 - 2;

    // Draw food with gradient (apple-like)
    const gradient = ctx.createRadialGradient(centerX - radius / 2, centerY - radius / 2, radius / 4, centerX, centerY, radius);
    gradient.addColorStop(0, COLORS.foodHighlight);
    gradient.addColorStop(0.7, COLORS.food);
    gradient.addColorStop(1, COLORS.foodDark);

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();

    // Add highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.arc(centerX - radius / 3, centerY - radius / 3, radius / 3, 0, Math.PI * 2);
    ctx.fill();

    // Add subtle stem
    ctx.fillStyle = '#10b981';
    ctx.fillRect(centerX - 1, centerY - radius - 2, 2, 3);
  };

  // Render canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size for high DPI
    const dpr = window.devicePixelRatio || 1;
    canvas.width = boardSize * dpr;
    canvas.height = boardSize * dpr;
    ctx.scale(dpr, dpr);

    const cellSize = boardSize / GRID_SIZE;

    // Clear canvas
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, boardSize, boardSize);

    // Draw subtle grid
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 0.3;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, boardSize);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(boardSize, i * cellSize);
      ctx.stroke();
    }

    // Draw snake body first
    for (let i = snake.length - 1; i > 0; i--) {
      drawSnakeBody(ctx, snake[i].x, snake[i].y, cellSize, i === snake.length - 1);
    }

    // Draw snake head last (on top)
    if (snake.length > 0) {
      drawSnakeHead(ctx, snake[0].x, snake[0].y, cellSize, direction);
    }

    // Draw food
    drawFood(ctx, food.x, food.y, cellSize);
  }, [snake, food, direction, boardSize]);

  // Keyboard controls
  useEffect(() => {
    if (!isActive) return;

    const handleKeyPress = (e: KeyboardEvent) => {
      if (gameState === 'GAME_OVER' || gameState === 'READY') return;

      let newDirection: Direction | null = null;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (direction !== 'DOWN') newDirection = 'UP';
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (direction !== 'UP') newDirection = 'DOWN';
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (direction !== 'RIGHT') newDirection = 'LEFT';
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (direction !== 'LEFT') newDirection = 'RIGHT';
          break;
        case ' ':
          if (gameState === 'PLAYING') setGameState('PAUSED');
          else if (gameState === 'PAUSED') setGameState('PLAYING');
          e.preventDefault();
          return;
      }

      if (newDirection) {
        setDirection(newDirection);
        setNextDirection(newDirection);
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameState, direction, isActive]);

  // Swipe gesture detection
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isActive) return;

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
      e.preventDefault();
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!touchStartRef.current) return;

      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStartRef.current.x;
      const deltaY = touch.clientY - touchStartRef.current.y;

      const minSwipeDistance = 30;
      const absDeltaX = Math.abs(deltaX);
      const absDeltaY = Math.abs(deltaY);

      if (absDeltaX > minSwipeDistance || absDeltaY > minSwipeDistance) {
        if (absDeltaX > absDeltaY) {
          changeDirection(deltaX > 0 ? 'RIGHT' : 'LEFT');
        } else {
          changeDirection(deltaY > 0 ? 'DOWN' : 'UP');
        }
      }

      touchStartRef.current = null;
      e.preventDefault();
    };

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
    };

    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchend', handleTouchEnd, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchend', handleTouchEnd);
      canvas.removeEventListener('touchmove', handleTouchMove);
    };
  }, [isActive, changeDirection]);

  const startGame = () => {
    setGameState('PLAYING');
  };

  const pauseGame = () => {
    setGameState('PAUSED');
  };

  const resumeGame = () => {
    setGameState('PLAYING');
  };

  const restartGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood({ x: 15, y: 15 });
    setDirection('RIGHT');
    setNextDirection('RIGHT');
    setScore(0);
    setSpeed(INITIAL_SPEED);
    setGameState('PLAYING');
  };

  return (
    <div ref={containerRef} className="flex flex-col h-full w-full max-w-full bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 overflow-hidden">
      <div className="flex-1 flex flex-col items-center justify-center px-3 sm:px-4 py-3 sm:py-4 overflow-y-auto min-h-0">
        {/* Score Display */}
        <div className="mb-3 sm:mb-4 w-full" style={{ maxWidth: `${Math.max(boardSize, 320)}px` }}>
          <div className="bg-zinc-900/60 backdrop-blur-sm rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-zinc-800 shadow-xl">
            <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center">
              <div>
                <div className="text-[10px] sm:text-xs text-zinc-500 font-medium uppercase tracking-wider mb-0.5 sm:mb-1">Score</div>
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-emerald-400 to-emerald-500 bg-clip-text text-transparent">{score}</div>
              </div>
              <div>
                <div className="text-[10px] sm:text-xs text-zinc-500 font-medium uppercase tracking-wider mb-0.5 sm:mb-1">Status</div>
                <div className="text-xs sm:text-sm md:text-base font-semibold text-zinc-300">
                  {gameState === 'READY' && '⚡ Ready'}
                  {gameState === 'PLAYING' && '🎮 Playing'}
                  {gameState === 'PAUSED' && '⏸ Paused'}
                  {gameState === 'GAME_OVER' && '☠ Game Over'}
                </div>
              </div>
              <div>
                <div className="text-[10px] sm:text-xs text-zinc-500 font-medium uppercase tracking-wider mb-0.5 sm:mb-1">High Score</div>
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-500 bg-clip-text text-transparent">{highScore}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Game Board Container */}
        <div className="relative" style={{ width: `${boardSize}px`, height: `${boardSize}px` }}>
          <canvas
            ref={canvasRef}
            width={boardSize}
            height={boardSize}
            className="w-full h-full border-2 sm:border-4 border-emerald-600/80 rounded-2xl sm:rounded-3xl shadow-2xl shadow-emerald-900/40 bg-zinc-950"
            style={{ touchAction: 'none', imageRendering: 'crisp-edges' }}
          />

          {/* Game Over Overlay */}
          {gameState === 'GAME_OVER' && (
            <div className="absolute inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center rounded-2xl sm:rounded-3xl">
              <div className="text-center px-4 sm:px-6">
                <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold text-red-500 mb-2 sm:mb-4 drop-shadow-lg">Game Over!</h2>
                <p className="text-xl sm:text-2xl md:text-3xl text-zinc-200 mb-1 sm:mb-2">Final Score: <span className="font-bold text-emerald-400">{score}</span></p>
                {score === highScore && score > 0 && (
                  <p className="text-lg sm:text-xl md:text-2xl text-yellow-400 mb-4 sm:mb-6 animate-pulse">🏆 New High Score!</p>
                )}
              </div>
            </div>
          )}

          {/* Paused Overlay */}
          {gameState === 'PAUSED' && (
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center rounded-2xl sm:rounded-3xl">
              <div className="text-center px-4">
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-zinc-200 mb-1 sm:mb-2">⏸ Paused</h2>
                <p className="text-sm sm:text-base text-zinc-400">Press Resume to continue</p>
              </div>
            </div>
          )}
        </div>

        {/* Game Controls */}
        <div className="mt-3 sm:mt-4 flex gap-2 sm:gap-3 flex-wrap justify-center">
          {gameState === 'READY' && (
            <Button
              onClick={startGame}
              className="bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600 text-white px-6 sm:px-8 py-4 sm:py-6 text-base sm:text-lg rounded-xl sm:rounded-2xl shadow-xl shadow-emerald-900/40 font-semibold transition-all"
            >
              <Play className="mr-1.5 sm:mr-2 w-5 h-5 sm:w-6 sm:h-6" /> Start Game
            </Button>
          )}
          {gameState === 'PLAYING' && (
            <Button
              onClick={pauseGame}
              className="bg-gradient-to-r from-yellow-600 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-white px-6 sm:px-8 py-4 sm:py-6 text-base sm:text-lg rounded-xl sm:rounded-2xl shadow-xl font-semibold transition-all"
            >
              <Pause className="mr-1.5 sm:mr-2 w-5 h-5 sm:w-6 sm:h-6" /> Pause
            </Button>
          )}
          {gameState === 'PAUSED' && (
            <Button
              onClick={resumeGame}
              className="bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600 text-white px-6 sm:px-8 py-4 sm:py-6 text-base sm:text-lg rounded-xl sm:rounded-2xl shadow-xl shadow-emerald-900/40 font-semibold transition-all"
            >
              <Play className="mr-1.5 sm:mr-2 w-5 h-5 sm:w-6 sm:h-6" /> Resume
            </Button>
          )}
          <Button
            onClick={restartGame}
            variant="outline"
            className="border-2 border-zinc-700 bg-zinc-900/50 hover:bg-zinc-800 text-zinc-300 px-6 sm:px-8 py-4 sm:py-6 text-base sm:text-lg rounded-xl sm:rounded-2xl shadow-xl font-semibold transition-all"
          >
            <RotateCcw className="mr-1.5 sm:mr-2 w-5 h-5 sm:w-6 sm:h-6" /> Restart
          </Button>
        </div>

        {/* Mobile Directional Controls */}
        <div className="mt-4 sm:mt-6 md:hidden mb-4">
          <div className="grid grid-cols-3 gap-2 sm:gap-3 w-44 sm:w-52 mx-auto">
            <div></div>
            <button
              onClick={() => changeDirection('UP')}
              className="bg-zinc-900/80 backdrop-blur-sm hover:bg-zinc-800 active:bg-emerald-600 border-2 border-zinc-700 rounded-xl p-3 sm:p-4 flex items-center justify-center transition-all shadow-lg touch-manipulation"
              disabled={gameState === 'READY' || gameState === 'GAME_OVER'}
            >
              <ChevronUp className="w-7 h-7 sm:w-9 sm:h-9 text-zinc-300" />
            </button>
            <div></div>

            <button
              onClick={() => changeDirection('LEFT')}
              className="bg-zinc-900/80 backdrop-blur-sm hover:bg-zinc-800 active:bg-emerald-600 border-2 border-zinc-700 rounded-xl p-3 sm:p-4 flex items-center justify-center transition-all shadow-lg touch-manipulation"
              disabled={gameState === 'READY' || gameState === 'GAME_OVER'}
            >
              <ChevronLeft className="w-7 h-7 sm:w-9 sm:h-9 text-zinc-300" />
            </button>
            <div className="flex items-center justify-center">
              <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full shadow-lg shadow-emerald-900/50"></div>
            </div>
            <button
              onClick={() => changeDirection('RIGHT')}
              className="bg-zinc-900/80 backdrop-blur-sm hover:bg-zinc-800 active:bg-emerald-600 border-2 border-zinc-700 rounded-xl p-3 sm:p-4 flex items-center justify-center transition-all shadow-lg touch-manipulation"
              disabled={gameState === 'READY' || gameState === 'GAME_OVER'}
            >
              <ChevronRight className="w-7 h-7 sm:w-9 sm:h-9 text-zinc-300" />
            </button>

            <div></div>
            <button
              onClick={() => changeDirection('DOWN')}
              className="bg-zinc-900/80 backdrop-blur-sm hover:bg-zinc-800 active:bg-emerald-600 border-2 border-zinc-700 rounded-xl p-3 sm:p-4 flex items-center justify-center transition-all shadow-lg touch-manipulation"
              disabled={gameState === 'READY' || gameState === 'GAME_OVER'}
            >
              <ChevronDown className="w-7 h-7 sm:w-9 sm:h-9 text-zinc-300" />
            </button>
            <div></div>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-2 sm:mt-4 text-center text-zinc-500 text-xs sm:text-sm max-w-md pb-6 sm:pb-8 safe-area-bottom">
          <p className="hidden md:block px-4">
            Use <span className="text-emerald-400 font-semibold">Arrow Keys</span> or{' '}
            <span className="text-emerald-400 font-semibold">WASD</span> to move •{' '}
            <span className="text-emerald-400 font-semibold">Space</span> to pause
          </p>
          <p className="md:hidden px-4">Use directional buttons or swipe to move</p>
        </div>
      </div>
    </div>
  );
}
