import type { FormEvent } from 'react';
import type { EpisodeNoteDraft } from './types';

interface EpisodeEditorProps {
  draft: EpisodeNoteDraft;
  errors: Partial<Record<keyof EpisodeNoteDraft, string>>;
  saveStatus: 'idle' | 'success' | 'error';
  isEditing: boolean;
  isDirty: boolean;
  onChange: (updatedDraft: EpisodeNoteDraft) => void;
  onSubmit: (e: FormEvent) => void;
  onNewNote: () => void;
}

export function EpisodeEditor({
  draft,
  errors,
  saveStatus,
  isEditing,
  isDirty,
  onChange,
  onSubmit,
  onNewNote,
}: EpisodeEditorProps) {
  const handleChange = (field: keyof EpisodeNoteDraft, value: string) => {
    onChange({
      ...draft,
      [field]: value,
    });
  };

  return (
    <form onSubmit={onSubmit} className="editor-form" noValidate>
      <div className="editor-header">
        <p className="card-placeholder-title">
          {isEditing ? `Editing: ${draft.showTitle || 'Untitled'}` : 'Create new note'}
        </p>
        {isDirty && (
          <span className="unsaved-status-badge" role="status" aria-live="polite">
            Unsaved changes
          </span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="showTitle" className="form-label">
          Show Title
        </label>
        <input
          type="text"
          id="showTitle"
          className={`form-input ${errors.showTitle ? 'input-error' : ''}`}
          value={draft.showTitle}
          onChange={(e) => handleChange('showTitle', e.target.value)}
          aria-describedby={errors.showTitle ? 'showTitle-error' : undefined}
          aria-invalid={!!errors.showTitle}
        />
        {errors.showTitle && (
          <span className="error-text" id="showTitle-error" role="alert">
            {errors.showTitle}
          </span>
        )}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="seasonNumber" className="form-label">
            Season Number
          </label>
          <input
            type="text"
            id="seasonNumber"
            className={`form-input ${errors.seasonNumber ? 'input-error' : ''}`}
            value={draft.seasonNumber}
            onChange={(e) => handleChange('seasonNumber', e.target.value)}
            aria-describedby={errors.seasonNumber ? 'seasonNumber-error' : undefined}
            aria-invalid={!!errors.seasonNumber}
          />
          {errors.seasonNumber && (
            <span className="error-text" id="seasonNumber-error" role="alert">
              {errors.seasonNumber}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="episodeNumber" className="form-label">
            Episode Number
          </label>
          <input
            type="text"
            id="episodeNumber"
            className={`form-input ${errors.episodeNumber ? 'input-error' : ''}`}
            value={draft.episodeNumber}
            onChange={(e) => handleChange('episodeNumber', e.target.value)}
            aria-describedby={errors.episodeNumber ? 'episodeNumber-error' : undefined}
            aria-invalid={!!errors.episodeNumber}
          />
          {errors.episodeNumber && (
            <span className="error-text" id="episodeNumber-error" role="alert">
              {errors.episodeNumber}
            </span>
          )}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="rawNotes" className="form-label">
          Notes
        </label>
        <textarea
          id="rawNotes"
          className={`form-textarea ${errors.rawNotes ? 'input-error' : ''}`}
          rows={6}
          value={draft.rawNotes}
          onChange={(e) => handleChange('rawNotes', e.target.value)}
          aria-describedby={errors.rawNotes ? 'rawNotes-error' : undefined}
          aria-invalid={!!errors.rawNotes}
        />
        {errors.rawNotes && (
          <span className="error-text" id="rawNotes-error" role="alert">
            {errors.rawNotes}
          </span>
        )}
      </div>

      <div className="form-actions-row">
        <button type="submit" className="btn-primary">
          {isEditing ? 'Update episode note' : 'Save episode note'}
        </button>

        {(isEditing || isDirty) && (
          <button type="button" className="btn-secondary" onClick={onNewNote}>
            New note
          </button>
        )}
      </div>

      {saveStatus === 'success' && (
        <div className="status-message status-success" role="status">
          Note saved successfully.
        </div>
      )}

      {saveStatus === 'error' && (
        <div className="status-message status-error" role="alert">
          Failed to save note. Please check localStorage availability.
        </div>
      )}
    </form>
  );
}
