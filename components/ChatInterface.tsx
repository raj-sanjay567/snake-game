'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  ArrowLeft,
  Send,
  Image as ImageIcon,
  Mic,
  X,
  StopCircle,
} from 'lucide-react';
import { DEFAULT_RETENTION, RETENTION_PERIODS } from '@/types';
import Message from './Message';

interface User {
  username: string;
  displayName: string;
}

interface ChatInterfaceProps {
  user: User;
  onLogout: () => void;
  onExit: () => void;
}

interface MessageData {
  _id: string;
  conversationId: string;
  senderId: string;
  content?: string;
  messageType: 'text' | 'image' | 'video' | 'audio';
  mediaId?: string;
  createdAt: string;
  expiresAt: string;
  readBy: string[];
  deliveredTo: string[];
}

export default function ChatInterface({ user, onLogout, onExit }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [retentionMs, setRetentionMs] = useState(DEFAULT_RETENTION);

  // Image upload states
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Voice recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  const lastMessageTimeRef = useRef<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadMessages();
    startPolling();

    return () => {
      stopPolling();
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      // Clean up media recorder on unmount
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        mediaRecorder.stop();
        mediaRecorder.stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [mediaRecorder]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadMessages = async () => {
    try {
      const response = await fetch('/api/messages');
      const data = await response.json();

      if (response.ok) {
        setMessages(data.messages);
        if (data.messages.length > 0) {
          lastMessageTimeRef.current = data.messages[data.messages.length - 1].createdAt;
        }
        await markMessagesAsRead(data.messages);
      }
    } catch (error) {
      console.error('Load messages error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadNewMessages = async () => {
    if (!lastMessageTimeRef.current) return;

    try {
      const response = await fetch(
        `/api/messages?after=${encodeURIComponent(lastMessageTimeRef.current)}`
      );
      const data = await response.json();

      if (response.ok && data.messages.length > 0) {
        setMessages((prev) => [...prev, ...data.messages]);
        lastMessageTimeRef.current = data.messages[data.messages.length - 1].createdAt;
        await markMessagesAsRead(data.messages);
      }
    } catch (error) {
      console.error('Load new messages error:', error);
    }
  };

  const markMessagesAsRead = async (messagesToMark: MessageData[]) => {
    const unreadMessageIds = messagesToMark
      .filter((msg) => !msg.readBy?.includes(user.username))
      .map((msg) => msg._id);

    if (unreadMessageIds.length === 0) return;

    try {
      await fetch('/api/messages/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageIds: unreadMessageIds }),
      });
    } catch (error) {
      console.error('Mark read error:', error);
    }
  };

  const startPolling = () => {
    pollingRef.current = setInterval(() => {
      loadNewMessages();
    }, 3000);
  };

  const stopPolling = () => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    setIsSending(true);

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: newMessage,
          messageType: 'text',
          retentionMs,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setMessages((prev) => [...prev, data.message]);
        setNewMessage('');
        lastMessageTimeRef.current = data.message.createdAt;
      }
    } catch (error) {
      console.error('Send message error:', error);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Image upload handlers
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      alert('Image must be less than 50MB');
      return;
    }

    setSelectedImage(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const cancelImageUpload = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const uploadImage = async () => {
    if (!selectedImage) return;

    setIsUploadingImage(true);

    try {
      const formData = new FormData();
      formData.append('file', selectedImage);
      formData.append('mediaType', 'image');
      formData.append('retentionMs', retentionMs.toString());

      const response = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setMessages((prev) => [...prev, data.message]);
        lastMessageTimeRef.current = data.message.createdAt;
        cancelImageUpload();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to upload image');
      }
    } catch (error) {
      console.error('Upload image error:', error);
      alert('Failed to upload image');
    } finally {
      setIsUploadingImage(false);
    }
  };

  // Voice recording handlers
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm',
      });

      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        await uploadVoiceMessage(audioBlob);

        stream.getTracks().forEach((track) => track.stop());
        setAudioChunks([]);
        setRecordingTime(0);
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
      setAudioChunks(chunks);

      recordingTimerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Recording error:', error);
      alert('Failed to access microphone');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
      setMediaRecorder(null);

      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }
    }
  };

  const cancelRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stream.getTracks().forEach((track) => track.stop());
      setIsRecording(false);
      setMediaRecorder(null);
      setAudioChunks([]);
      setRecordingTime(0);

      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }
    }
  };

  const uploadVoiceMessage = async (audioBlob: Blob) => {
    try {
      const formData = new FormData();
      formData.append('file', audioBlob, 'voice-message.webm');
      formData.append('mediaType', 'audio');
      formData.append('retentionMs', retentionMs.toString());

      const response = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setMessages((prev) => [...prev, data.message]);
        lastMessageTimeRef.current = data.message.createdAt;
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to upload voice message');
      }
    } catch (error) {
      console.error('Upload voice message error:', error);
      alert('Failed to upload voice message');
    }
  };

  const formatRecordingTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleDeleteMessage = async (messageId: string) => {
    try {
      const response = await fetch(`/api/messages/${messageId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // Remove message from local state
        setMessages((prev) => prev.filter((msg) => msg._id !== messageId));
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to delete message');
      }
    } catch (error) {
      console.error('Delete message error:', error);
      alert('Failed to delete message');
    }
  };

  return (
    <div className="h-full flex flex-col bg-zinc-950">
      {/* Header */}
      <div className="bg-zinc-900 border-b border-zinc-800 px-3 sm:px-4 py-3 safe-area-top flex items-center gap-2 sm:gap-3 shadow-lg">
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-white text-base sm:text-lg truncate">Private Chat</h2>
          <p className="text-xs text-zinc-400 truncate">Logged in as {user.displayName}</p>
        </div>
        <Button
          onClick={onExit}
          variant="ghost"
          size="sm"
          className="text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800 text-sm flex-shrink-0"
        >
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 mr-1" />
          Exit
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 bg-zinc-950">
        {isLoading ? (
          <div className="flex justify-center items-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500"></div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-zinc-500">
            <p className="text-lg">No messages yet</p>
            <p className="text-sm">Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => (
            <Message
              key={msg._id}
              message={msg}
              currentUsername={user.username}
              onDelete={handleDeleteMessage}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Image Preview */}
      {imagePreview && (
        <div className="border-t border-zinc-800 bg-zinc-900 p-3 sm:p-4 safe-area-bottom">
          <div className="relative inline-block">
            <img
              src={imagePreview}
              alt="Preview"
              className="max-h-32 rounded-lg border-2 border-emerald-600"
            />
            <button
              onClick={cancelImageUpload}
              className="absolute -top-2 -right-2 bg-red-600 hover:bg-red-700 rounded-full p-1"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>
          <Button
            onClick={uploadImage}
            disabled={isUploadingImage}
            className="mt-2 bg-emerald-600 hover:bg-emerald-700 w-full"
          >
            {isUploadingImage ? 'Uploading...' : 'Send Image'}
          </Button>
        </div>
      )}

      {/* Recording Indicator */}
      {isRecording && (
        <div className="border-t border-zinc-800 bg-zinc-900 p-3 sm:p-4 safe-area-bottom">
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap sm:flex-nowrap">
            <div className="flex-1 flex items-center gap-2 min-w-0">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse flex-shrink-0"></div>
              <span className="text-white font-mono text-sm">{formatRecordingTime(recordingTime)}</span>
              <span className="text-zinc-400 text-xs sm:text-sm truncate">Recording...</span>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={cancelRecording}
                variant="outline"
                size="sm"
                className="border-zinc-700 hover:bg-zinc-800 text-zinc-300 text-xs sm:text-sm"
              >
                Cancel
              </Button>
              <Button
                onClick={stopRecording}
                size="sm"
                className="bg-red-600 hover:bg-red-700 text-xs sm:text-sm"
              >
                <StopCircle className="w-4 h-4 sm:w-5 sm:h-5 mr-1" />
                Stop
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Input Area */}
      {!imagePreview && !isRecording && (
        <div className="border-t border-zinc-800 bg-zinc-900 p-3 sm:p-4 safe-area-bottom">
          <div className="flex gap-2 mb-2 overflow-x-auto">
            <select
              value={retentionMs}
              onChange={(e) => setRetentionMs(parseInt(e.target.value, 10))}
              className="bg-zinc-950 border border-zinc-700 text-white text-xs sm:text-sm rounded-lg px-2 sm:px-3 py-1 focus:ring-2 focus:ring-emerald-600 focus:outline-none flex-shrink-0"
            >
              {RETENTION_PERIODS.map((period) => (
                <option key={period.value} value={period.value}>
                  Delete after {period.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-1.5 sm:gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              size="icon"
              className="border-zinc-700 hover:bg-zinc-800 text-emerald-500 h-9 w-9 sm:h-10 sm:w-10 flex-shrink-0"
            >
              <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>

            <Button
              onClick={startRecording}
              variant="outline"
              size="icon"
              className="border-zinc-700 hover:bg-zinc-800 text-emerald-500 h-9 w-9 sm:h-10 sm:w-10 flex-shrink-0"
            >
              <Mic className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>

            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              className="bg-zinc-950 border-zinc-700 text-white flex-1 focus:ring-2 focus:ring-emerald-600 text-sm sm:text-base h-9 sm:h-10"
              disabled={isSending}
            />

            <Button
              onClick={sendMessage}
              disabled={!newMessage.trim() || isSending}
              className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 h-9 w-9 sm:h-10 sm:w-10 flex-shrink-0 p-0"
            >
              <Send className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
          </div>

          <div className="flex gap-2 mt-2 text-xs text-zinc-500">
            <p className="truncate">Messages expire after the selected time period</p>
          </div>
        </div>
      )}
    </div>
  );
}
