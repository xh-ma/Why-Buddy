import { BOT_PERSONALITIES, getPersonalityByHandle, type BotPersonality } from "./personalities";

export type MentionParseResult = {
  mentions: string[];           // raw handles found like ["maya", "skeptic"] (no @)
  targets: BotPersonality[];    // resolved personalities in order of first mention
  textWithoutMentions: string;  // message with @mentions removed/trimmed to feed to model
  isDirected: boolean;          // true if at least one valid mention was present
};

const mentionRegex = /(^|\s)@([a-zA-Z0-9_-]{2,32})\b/g; // @maya, @coach-mentor, @bea_01, etc.

export function parseMentions(input: string): MentionParseResult {
  const mentions: string[] = [];
  let match: RegExpExecArray | null;
  const seen = new Set<string>();
  const stripped = input.replace(mentionRegex, (full, leading, handle) => {
    const lower = handle.toLowerCase();
    if (!seen.has(lower)) {
      mentions.push(lower);
      seen.add(lower);
    }
    return leading.trimEnd() + ""; // remove the @mention token
  }).trim().replace(/\s{2,}/g, " ");

  const targets: BotPersonality[] = [];
  for (const m of mentions) {
    const p = getPersonalityByHandle(m);
    if (p && !targets.some(t => t.id === p.id)) targets.push(p);
  }

  return {
    mentions,
    targets,
    textWithoutMentions: stripped,
    isDirected: targets.length > 0,
  };
}

// Given a user message and a set of active bot IDs, compute which bots should reply.
// - If mentions include specific bots, only those intersecting with activeBots will respond.
// - If there are no valid mentions, all activeBots will respond (broadcast).
export function computeTargetBotIds(message: string, activeBots: string[]): string[] {
  const { targets, isDirected } = parseMentions(message);
  if (!isDirected) return activeBots;
  const targetIds = targets.map(t => t.id);
  return activeBots.filter(id => targetIds.includes(id));
}

// Utility to list all handles a bot can be mentioned by (e.g., ["@maya", "@coach-mentor"]).
export function mentionHandlesFor(bot: BotPersonality): string[] {
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, '').replace(/-/g, '');
  const handles = new Set<string>();
  handles.add(`@${norm(bot.id)}`);
  handles.add(`@${norm(bot.name)}`);
  for (const a of bot.aliases ?? []) handles.add(`@${norm(a)}`);
  return Array.from(handles);
}
