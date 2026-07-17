import type { EpisodeNote } from './types';

interface SavedNotesListProps {
  notes: EpisodeNote[];
  selectedNoteId: string | null;
  onSelect: (id: string) => void;
}

/**
 * Formats an ISO date string into DD-MM-YYYY format.
 */
function formatDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return '';
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  } catch {
    return '';
  }
}

export function SavedNotesList({ notes, selectedNoteId, onSelect }: SavedNotesListProps) {
  // Sort the displayed list by updatedAt, newest first.
  const sortedNotes = [...notes].sort((a, b) => {
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  if (sortedNotes.length === 0) {
    return (
      <div className="empty-state">
        <p>No saved notes yet.</p>
      </div>
    );
  }

  return (
    <ul className="notes-list" aria-label="Saved episode notes">
      {sortedNotes.map((note) => {
        const isSelected = note.id === selectedNoteId;
        return (
          <li key={note.id} className="note-list-item">
            <button
              type="button"
              className={`note-card-button ${isSelected ? 'note-card-selected' : ''}`}
              onClick={() => onSelect(note.id)}
              aria-current={isSelected ? 'true' : undefined}
            >
              <div className="note-header-row">
                <h3 className="note-title">{note.showTitle}</h3>
                <div className="note-meta-container">
                  {isSelected && <span className="selected-tag">Selected</span>}
                  <span className="note-meta-episode">
                    S{note.seasonNumber} E{note.episodeNumber}
                  </span>
                </div>
              </div>
              <p className="note-body-preview">{note.rawNotes}</p>
              <div className="note-footer-row">
                <span className="note-date">Updated: {formatDate(note.updatedAt)}</span>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
