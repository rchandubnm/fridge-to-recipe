const KEY = "fridge-to-recipe:sessions";
const MAX_SESSIONS = 20;

export function loadSessions() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSession(session) {
  try {
    const sessions = loadSessions().filter((s) => s.id !== session.id);
    sessions.unshift(session);
    localStorage.setItem(KEY, JSON.stringify(sessions.slice(0, MAX_SESSIONS)));
  } catch {
    // Storage can fail (quota, private mode) — silently skip persistence
    // rather than breaking the app over a non-critical feature.
  }
}

export function deleteSession(id) {
  try {
    const sessions = loadSessions().filter((s) => s.id !== id);
    localStorage.setItem(KEY, JSON.stringify(sessions));
  } catch {
    /* see saveSession */
  }
}
