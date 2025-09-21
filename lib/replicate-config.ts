import { BotPersonality } from './personalities';

export interface ReplicateConfig {
    model: string;
    temperature: number;
    max_tokens: number;
    top_p: number;
}

export interface BotResponse {
    botId: string;
    message: string;
    timestamp: Date;
    isTyping?: boolean;
}

export interface ChatMessage {
    id: string;
    type: 'user' | 'bot';
    botId?: string;
    content: string;
    timestamp: Date;
}

// Default Replicate model configuration
export const DEFAULT_REPLICATE_CONFIG: ReplicateConfig = {
    model: "openai/gpt-5", // Align with the referenced Replicate model
    temperature: 0.7,
    max_tokens: 500,
    top_p: 0.9
};

// Configuration for different personality types
export const PERSONALITY_CONFIGS: Record<string, Partial<ReplicateConfig>> = {
    'beginner': {
        temperature: 0.8, // Curious and exploratory
        max_tokens: 300
    },
    'skeptic': {
        temperature: 0.4, // Precise and analytical
        max_tokens: 350
    },
    'coach-mentor': {
        temperature: 0.6, // Supportive and structured
        max_tokens: 400
    },
    'humorist': {
        temperature: 0.85, // Playful and creative, but not too random
        max_tokens: 320,   // Keep quips short and snappy
        top_p: 0.92
    }
};

// Helper function to get configuration for a specific personality
export const getReplicateConfigForPersonality = (personalityId: string): ReplicateConfig => {
    const personalityConfig = PERSONALITY_CONFIGS[personalityId] || {};
    return {
        ...DEFAULT_REPLICATE_CONFIG,
        ...personalityConfig
    };
};


export interface ReplicateRequest {
    personality: BotPersonality;
    message: string;
    context: {
        activeBots: string[];
        chatHistory: Array<{ botId: string, message: string }>;
    };
    config: ReplicateConfig;
}

export interface ReplicateResponse {
    botId: string;
    message: string;
    success: boolean;
    error?: string;
}

