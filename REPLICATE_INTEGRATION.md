# Replicate Integration Guide for Why-Buddy

## Overview
This document explains how to integrate the personality system with Replicate AI models for the Why-Buddy study group chat application.

## Personality System Architecture

### 1. Personality Configuration
Each AI bot has a defined personality in `lib/personalities.ts` with:
- **System Prompt**: Detailed instructions for the AI model
- **Interaction Style**: How the bot behaves in group conversations
- **Specializations**: Subject areas the bot excels in
- **Model Configuration**: Custom temperature/token settings per personality

### 2. Key Files
- `lib/personalities.ts` - Bot personality definitions and system prompts
- `lib/replicate-config.ts` - Replicate model configuration and API types
- `lib/types.ts` - TypeScript interfaces for the entire system

## Backend Integration Points

### API Endpoint Structure (Suggested)
```
POST /api/chat/message
```

### Request Format
```typescript
{
  message: string,
  sessionId: string,
  selectedBots: string[], // Array of bot IDs like ['math-tutor', 'quiz-master']
  chatHistory?: Array<{botId: string, message: string}>
}
```

### Response Format
```typescript
{
  responses: Array<{
    botId: string,
    message: string,
    success: boolean,
    error?: string
  }>
}
```

## Replicate Integration Steps

### 1. For Each Selected Bot:
```typescript
import { getPersonalityById, createContextualPrompt } from '@/lib/personalities';
import { getReplicateConfigForPersonality } from '@/lib/replicate-config';

const personality = getPersonalityById(botId);
const config = getReplicateConfigForPersonality(botId);
const contextualPrompt = createContextualPrompt(
  personality,
  userMessage,
  selectedBots,
  chatHistory
);
```

### 2. Call Replicate API:
```typescript
const response = await replicate.run(config.model, {
  input: {
    prompt: contextualPrompt,
    temperature: config.temperature,
    max_tokens: config.max_tokens,
    top_p: config.top_p,
    system_prompt: personality.systemPrompt
  }
});
```

### 3. Process Responses:
- Each selected bot should respond to the user's message
- Bots should be aware of each other (group context)
- Filter responses for appropriate length and content
- Return all bot responses simultaneously

## Key Considerations

### Group Chat Behavior
- Bots should reference each other's responses when appropriate
- Use the `createContextualPrompt()` function to include group context
- Each bot maintains its unique personality while collaborating

### Response Management
- Implement typing indicators while waiting for Replicate responses
- Handle errors gracefully (some bots might fail while others succeed)
- Consider rate limiting and concurrent request management

### Model Selection
Current default: `meta/meta-llama-3-70b-instruct`
You can change this in `DEFAULT_REPLICATE_CONFIG` or use different models per personality.

## Environment Variables
```bash
REPLICATE_API_TOKEN=your_replicate_token_here
```

## Example Implementation Flow

1. **User sends message**: "Help me understand calculus limits"
2. **Selected bots**: Math Tutor (Alex) + Quiz Master (Quinn) + Cheerleader (Sage)
3. **System generates prompts**:
   - Alex: Focus on step-by-step explanation
   - Quinn: Create follow-up practice questions
   - Sage: Provide encouragement and motivation
4. **Replicate calls**: 3 simultaneous API calls with personality-specific prompts
5. **Response processing**: Format and return all 3 bot responses
6. **UI displays**: Show all responses in chat with proper avatars and styling

## Testing
- Test with single bot first
- Test with multiple bots to ensure proper group dynamics
- Test error handling when Replicate API fails
- Test rate limiting and concurrent requests

## Performance Considerations
- Cache frequently used prompts
- Implement response streaming if possible
- Consider batching requests or using Replicate's batch API
- Monitor token usage across different personalities

## Next Steps
1. Set up Replicate API credentials
2. Create the `/api/chat/message` endpoint
3. Implement the prompt generation logic
4. Test with the personality selector UI
5. Add error handling and loading states
6. Optimize for performance and user experience