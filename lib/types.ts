export interface User {
  id: string;
  name: string;
  avatar?: string;
}

export interface StudySession {
  id: string;
  userId: string;
  selectedBots: string[];
  startTime: Date;
  endTime?: Date;
  isActive: boolean;
}

export interface ChatState {
  sessionId: string;
  selectedPersonalities: string[];
  messages: ChatMessage[];
  isLoading: boolean;
  typingBots: string[];
}

export interface ChatMessage {
  id: string;
  type: 'user' | 'bot' | 'system';
  botId?: string;
  content: string;
  timestamp: Date;
  reactions?: ChatReaction[];
}

export interface ChatReaction {
  emoji: string;
  userId: string;
  timestamp: Date;
}

export interface PersonalitySelectionState {
  selectedIds: string[];
  maxSelection: number;
  minSelection: number;
}

// UI Component Props Types
export interface PersonalityCardProps {
  personality: BotPersonality;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onDeselect: (id: string) => void;
  disabled?: boolean;
}

export interface ChatBubbleProps {
  message: ChatMessage;
  personality?: BotPersonality;
  isUser?: boolean;
  showAvatar?: boolean;
  onReact?: (messageId: string, emoji: string) => void;
}

export interface TypingIndicatorProps {
  botIds: string[];
  personalities: BotPersonality[];
}

// Import and re-export from other files for convenience
import type { BotPersonality } from './personalities';

export type { BotPersonality };