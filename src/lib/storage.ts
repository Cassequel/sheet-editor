import type { Annotation, CanonicalImage } from '../types';

const STORAGE_KEY = 'sheet-music-annotator.session.v1';

export interface StoredSession {
  image: CanonicalImage;
  annotations: Annotation[];
}

export function saveSession(session: StoredSession): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    return true;
  } catch {
    return false;
  }
}

export function loadSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredSession;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
