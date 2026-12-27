export const PROFILE_CHANGED_EVENT = 'profile:changed';

export function notifyProfileChanged(): void {
  window.dispatchEvent(new Event(PROFILE_CHANGED_EVENT));
}

export function subscribeProfileChanged(handler: () => void): () => void {
  window.addEventListener(PROFILE_CHANGED_EVENT, handler);
  return () => window.removeEventListener(PROFILE_CHANGED_EVENT, handler);
}
