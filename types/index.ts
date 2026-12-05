import { ObjectId } from 'mongodb';

export interface User {
  _id?: ObjectId;
  username: 'user_a' | 'user_b';
  displayName: string;
  passwordHash: string;
  createdAt: Date;
}

export interface Conversation {
  _id?: ObjectId;
  conversationId: string;
  participants: string[]; // ['user_a', 'user_b']
  createdAt: Date;
}

export interface Message {
  _id?: ObjectId;
  conversationId: string;
  senderId: string; // 'user_a' or 'user_b'
  content?: string;
  messageType: 'text' | 'image' | 'video' | 'audio';
  mediaId?: string; // Reference to media_metadata document
  createdAt: Date;
  expiresAt: Date;
  readBy: string[]; // Array of usernames who have read the message
  deliveredTo: string[]; // Array of usernames who have received the message
}

export interface MediaMetadata {
  _id?: ObjectId;
  mediaId: string;
  messageId: string;
  conversationId: string;
  storageId: ObjectId; // GridFS file _id
  mediaType: 'image' | 'video' | 'audio';
  mimeType: string;
  fileSize: number;
  fileName: string;
  createdAt: Date;
  expiresAt: Date;
}

export interface RetentionPeriod {
  label: string;
  value: number; // in milliseconds
}

export const RETENTION_PERIODS: RetentionPeriod[] = [
  { label: '1 hour', value: 60 * 60 * 1000 },
  { label: '6 hours', value: 6 * 60 * 60 * 1000 },
  { label: '24 hours', value: 24 * 60 * 60 * 1000 },
  { label: '48 hours', value: 48 * 60 * 60 * 1000 },
  { label: '7 days', value: 7 * 24 * 60 * 60 * 1000 },
];

export const DEFAULT_RETENTION = 7 * 24 * 60 * 60 * 1000; // 7 days
