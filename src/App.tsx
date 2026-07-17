import { useState } from 'react';
import { EpisodeEditor } from './EpisodeEditor';
import { SavedNotesList } from './SavedNotesList';
import { loadNotes, saveNotes } from './storage';
import type { EpisodeNote, EpisodeNoteDraft } from './types';

function App() {
  // Initialize notes state from localStorage once when the app starts
  const [notes, setNotes] = useState<EpisodeNote[]>(() => loadNotes());

  // Form draft state
  const [draft, setDraft] = useState<EpisodeNoteDraft>({
    showTitle: '',
    seasonNumber: '',
    episodeNumber: '',
    rawNotes: '',
  });

  // Validation error state
  const [errors, setErrors] = useState<Partial<Record<keyof EpisodeNoteDraft, string>>>({});

  // Save operation status state
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleDraftChange = (updatedDraft: EpisodeNoteDraft) => {
    setDraft(updatedDraft);
    // Clear save status when user starts modifying fields
    if (saveStatus !== 'idle') {
      setSaveStatus('idle');
    }
    // Also clear individual field errors if user has typed something
    setErrors((prev) => {
      const next = { ...prev };
      if (updatedDraft.showTitle.trim() && next.showTitle) delete next.showTitle;
      if (updatedDraft.seasonNumber.trim() && next.seasonNumber) delete next.seasonNumber;
      if (updatedDraft.episodeNumber.trim() && next.episodeNumber) delete next.episodeNumber;
      if (updatedDraft.rawNotes.trim() && next.rawNotes) delete next.rawNotes;
      return next;
    });
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();

    const nextErrors: Partial<Record<keyof EpisodeNoteDraft, string>> = {};

    const trimmedTitle = draft.showTitle.trim();
    const trimmedNotes = draft.rawNotes.trim();

    if (!trimmedTitle) {
      nextErrors.showTitle = 'Show title is required.';
    }

    const season = parseInt(draft.seasonNumber, 10);
    if (!draft.seasonNumber.trim()) {
      nextErrors.seasonNumber = 'Season number is required.';
    } else if (isNaN(season) || season <= 0 || !/^\d+$/.test(draft.seasonNumber.trim())) {
      nextErrors.seasonNumber = 'Season must be a positive integer.';
    }

    const episode = parseInt(draft.episodeNumber, 10);
    if (!draft.episodeNumber.trim()) {
      nextErrors.episodeNumber = 'Episode number is required.';
    } else if (isNaN(episode) || episode <= 0 || !/^\d+$/.test(draft.episodeNumber.trim())) {
      nextErrors.episodeNumber = 'Episode must be a positive integer.';
    }

    if (!trimmedNotes) {
      nextErrors.rawNotes = 'Notes cannot be empty.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setSaveStatus('idle');
      return;
    }

    // Input is valid: clear validation errors
    setErrors({});

    const timestamp = new Date().toISOString();
    const newNote: EpisodeNote = {
      id: crypto.randomUUID(),
      showTitle: trimmedTitle,
      seasonNumber: season,
      episodeNumber: episode,
      rawNotes: trimmedNotes,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    const nextNotes = [newNote, ...notes];
    const isSaved = saveNotes(nextNotes);

    if (isSaved) {
      setNotes(nextNotes);
      // Clear form
      setDraft({
        showTitle: '',
        seasonNumber: '',
        episodeNumber: '',
        rawNotes: '',
      });
      setSaveStatus('success');
    } else {
      // Keep draft and report error
      setSaveStatus('error');
    }
  };

  return (
    <main className="container">
      <header>
        <h1>Viewing Journal</h1>
        <p className="intro">
          A private place for episode notes and personal summaries.
        </p>
      </header>

      <section aria-labelledby="episode-note-heading">
        <h2 id="episode-note-heading">Episode note</h2>
        <EpisodeEditor
          draft={draft}
          errors={errors}
          saveStatus={saveStatus}
          onChange={handleDraftChange}
          onSubmit={handleSaveNote}
        />
      </section>

      <section aria-labelledby="saved-episodes-heading">
        <h2 id="saved-episodes-heading">Saved episodes</h2>
        <SavedNotesList notes={notes} />
      </section>
    </main>
  );
}

export default App;
