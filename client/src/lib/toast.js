const listeners = new Set();
let idCounter = 0;

export function showToast(message, { tone = "default" } = {}) {
  const toast = { id: ++idCounter, message, tone };
  listeners.forEach((fn) => fn(toast));
}

export function subscribeToasts(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
