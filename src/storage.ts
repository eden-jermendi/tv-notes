import type { EpisodeNote } from './types';

const STORAGE_KEY = 'tv-notes:saved-episodes';

/**
 * Loads all saved episode notes from localStorage.
 * Handles missing data, malformed JSON, and unexpected types.
 */
export function loadNotes(): EpisodeNote[] {
  try {
    const rawData = localStorage.getItem(STORAGE_KEY);
    if (!rawData) {
      return [];
    }
    const parsedData = JSON.parse(rawData);
    if (!Array.isArray(parsedData)) {
      console.warn('[Storage Warning] Expected an array of episode notes, but received:', parsedData);
      return [];
    }
    return parsedData as EpisodeNote[];
  } catch (error) {
    console.warn('[Storage Warning] Failed to parse saved episode notes from localStorage:', error);
    return [];
  }
}

/**
 * Saves the complete episode-note array to localStorage.
 */
export function saveNotes(notes: EpisodeNote[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    return true;
  } catch (error) {
    console.error('[Storage Error] Failed to save episode notes to localStorage:', error);
    return false;
  }
}
