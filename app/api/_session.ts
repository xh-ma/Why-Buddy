import crypto from "crypto";
import type { AgentId } from "./_agents";

export type Msg = { role:"user"|"agent"; name?:string; content:string; t:number };
export type Session = { id:string; topic:string; agents:AgentId[]; rrIndex:number; history:Msg[] };
export const SESSIONS = new Map<string, Session>();

export function createSession(topic:string, agents:AgentId[]): Session {
  const s: Session = { id: crypto.randomUUID(), topic, agents, rrIndex: 0, history: [] };
  SESSIONS.set(s.id, s); return s;
}
export const getSession = (id:string)=> SESSIONS.get(id);

export function recentContext(s: Session, n=8){
  return s.history.slice(-n).map(m=>`${m.role.toUpperCase()}${m.name?`(${m.name})`:""}: ${m.content}`).join("\n");
}
export function addUser(s:Session, text:string){ s.history.push({role:"user", content:text, t:Date.now()}); }
export function addAgent(s:Session, name:AgentId, text:string){ s.history.push({role:"agent", name, content:text, t:Date.now()}); }

// simple round-robin when no @mentions
export function nextAgents(s:Session, count=2): AgentId[] {
  const out: AgentId[] = [];
  for (let i=0;i<count && i<s.agents.length;i++) out.push(s.agents[(s.rrIndex+i)%s.agents.length]);
  s.rrIndex = (s.rrIndex + out.length) % s.agents.length;
  return out;
}
