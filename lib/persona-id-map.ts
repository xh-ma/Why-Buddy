// lib/persona-id-map.ts
export const clientToServerId: Record<string, string> = {
    beginner: "beginner",
    skeptic: "skeptic",
    coach: "coach-mentor",
    humor: "humorist",
};

export const serverToClientId: Record<string, string> = Object.fromEntries(
    Object.entries(clientToServerId).map(([k, v]) => [v, k])
);
