'use client';

import { useState, useRef, useEffect } from 'react';
import { Download, Play, Pause, Volume2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MessageProps {
  message: {
    _id: string;
    senderId: string;
    content?: string;
    messageType: 'text' | 'image' | 'video' | 'audio';
    mediaId?: string;
    createdAt: string;
    expiresAt: string;
    readBy: string[];
    deliveredTo: string[];
  };
  currentUsername: string;
  onDelete?: (messageId: string) => void;
}

export default function Message({ message, currentUsername, onDelete }: MessageProps) {
  const isOwnMessage = message.senderId === currentUsername;
  const displayName = message.senderId === 'user_a' ? 'Person A' : 'Person B';
  const timestamp = new Date(message.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || message.messageType !== 'audio') return;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setDuration(audio.duration);
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [message.messageType]);

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;

    const newTime = parseFloat(e.target.value);
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleDownload = async () => {
    if (!message.mediaId) return;

    try {
      const response = await fetch(`/api/media/${message.mediaId}`);
      if (!response.ok) throw new Error('Download failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `media-${message.mediaId}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Download error:', error);
    }
  };

  const handleDelete = async () => {
    if (!onDelete || isDeleting) return;

    if (!confirm('Are you sure you want to delete this message?')) return;

    setIsDeleting(true);
    onDelete(message._id);
  };

  return (
    <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[75%] ${isOwnMessage ? 'items-end' : 'items-start'} flex flex-col`}>
        {!isOwnMessage && <div className="text-xs text-gray-400 mb-1">{displayName}</div>}

        <div
          className={`rounded-2xl px-4 py-2 ${
            isOwnMessage
              ? 'bg-emerald-600 text-white'
              : 'bg-zinc-800 text-white'
          }`}
        >
          {message.messageType === 'text' && <p className="whitespace-pre-wrap break-words">{message.content}</p>}

          {message.messageType === 'image' && message.mediaId && (
            <div className="space-y-2">
              <div className="relative group">
                <img
                  src={`/api/media/${message.mediaId}`}
                  alt="Shared image"
                  className="rounded-lg max-w-full h-auto cursor-pointer hover:opacity-90 transition-opacity"
                  onClick={() => window.open(`/api/media/${message.mediaId}`, '_blank')}
                />
                <button
                  onClick={handleDownload}
                  className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Download className="w-4 h-4 text-white" />
                </button>
              </div>
              {message.content && (
                <p className="text-sm break-words">{message.content}</p>
              )}
            </div>
          )}

          {message.messageType === 'video' && message.mediaId && (
            <div className="space-y-2">
              <video
                src={`/api/media/${message.mediaId}`}
                controls
                className="rounded-lg max-w-full"
              />
              <Button
                onClick={handleDownload}
                variant="ghost"
                size="sm"
                className="w-full"
              >
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
            </div>
          )}

          {message.messageType === 'audio' && message.mediaId && (
            <div className="space-y-2 min-w-[250px]">
              <audio ref={audioRef} src={`/api/media/${message.mediaId}`} preload="metadata" />

              <div className="flex items-center gap-3">
                <button
                  onClick={togglePlayPause}
                  className={`p-2 rounded-full ${
                    isOwnMessage
                      ? 'bg-emerald-700 hover:bg-emerald-800'
                      : 'bg-zinc-700 hover:bg-zinc-600'
                  } transition-colors`}
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5" />
                  )}
                </button>

                <div className="flex-1">
                  <input
                    type="range"
                    min="0"
                    max={duration || 0}
                    value={currentTime}
                    onChange={handleSeek}
                    className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                  <div className="flex justify-between text-xs mt-1 opacity-80">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>

                <button
                  onClick={handleDownload}
                  className={`p-2 rounded-full ${
                    isOwnMessage
                      ? 'bg-emerald-700 hover:bg-emerald-800'
                      : 'bg-zinc-700 hover:bg-zinc-600'
                  } transition-colors`}
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-1 text-xs opacity-80">
                <Volume2 className="w-3 h-3" />
                <span>Voice message</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
          <span>{timestamp}</span>
          {isOwnMessage && (
            <>
              <span>
                {message.deliveredTo?.length > 1 ? '✓✓' : '✓'}
              </span>
              {onDelete && (
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="ml-1 text-red-400 hover:text-red-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  title="Delete message"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
