import { useState } from 'react';
import { EpisodeEditor } from './EpisodeEditor';
import { SavedNotesList } from './SavedNotesList';
import { loadNotes, saveNotes } from './storage';
import type { EpisodeNote, EpisodeNoteDraft } from './types';

function App() {
  // Initialize notes state from localStorage once when the app starts
  const [notes, setNotes] = useState<EpisodeNote[]>(() => loadNotes());

  // Tracks the ID of the selected note, or null if creating a new note
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);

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

  // Derive whether we are in editing mode
  const isEditing = selectedNoteId !== null;

  // Get the baseline clean state to compare against draft and identify if dirty
  const getBaseline = (): EpisodeNoteDraft => {
    if (selectedNoteId) {
      const selectedNote = notes.find((n) => n.id === selectedNoteId);
      if (selectedNote) {
        return {
          showTitle: selectedNote.showTitle,
          seasonNumber: selectedNote.seasonNumber.toString(),
          episodeNumber: selectedNote.episodeNumber.toString(),
          rawNotes: selectedNote.rawNotes,
        };
      }
    }
    return {
      showTitle: '',
      seasonNumber: '',
      episodeNumber: '',
      rawNotes: '',
    };
  };

  const baseline = getBaseline();

  // Dynamically derive if the draft contains unsaved modifications relative to the current baseline
  const isDirty =
    draft.showTitle !== baseline.showTitle ||
    draft.seasonNumber !== baseline.seasonNumber ||
    draft.episodeNumber !== baseline.episodeNumber ||
    draft.rawNotes !== baseline.rawNotes;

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

  // Triggers selection loading with confirmation checks if there are unsaved edits
  const handleSelectNote = (id: string) => {
    if (id === selectedNoteId) return; // Selecting the already selected note does not clear or reload

    if (isDirty) {
      const confirmDiscard = window.confirm('You have unsaved changes in the editor. Discard them?');
      if (!confirmDiscard) return;
    }

    setSelectedNoteId(id);
    const note = notes.find((n) => n.id === id);
    if (note) {
      setDraft({
        showTitle: note.showTitle,
        seasonNumber: note.seasonNumber.toString(),
        episodeNumber: note.episodeNumber.toString(),
        rawNotes: note.rawNotes,
      });
    }
    setErrors({});
    setSaveStatus('idle');
  };

  // Resets the editor to a blank state, prompting with confirmation if there are unsaved changes
  const handleNewNote = () => {
    if (isDirty) {
      const confirmDiscard = window.confirm('You have unsaved changes in the editor. Discard them?');
      if (!confirmDiscard) return;
    }

    setSelectedNoteId(null);
    setDraft({
      showTitle: '',
      seasonNumber: '',
      episodeNumber: '',
      rawNotes: '',
    });
    setErrors({});
    setSaveStatus('idle');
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
    let nextNotes: EpisodeNote[];

    if (selectedNoteId) {
      // Editing an existing note: preserve id, createdAt, generatedSummary
      const existingNote = notes.find((n) => n.id === selectedNoteId);
      if (!existingNote) {
        setSaveStatus('error');
        return;
      }
      const updatedNote: EpisodeNote = {
        ...existingNote,
        showTitle: trimmedTitle,
        seasonNumber: season,
        episodeNumber: episode,
        rawNotes: trimmedNotes,
        updatedAt: timestamp,
      };
      nextNotes = notes.map((n) => (n.id === selectedNoteId ? updatedNote : n));
    } else {
      // Creating a new note
      const newNote: EpisodeNote = {
        id: crypto.randomUUID(),
        showTitle: trimmedTitle,
        seasonNumber: season,
        episodeNumber: episode,
        rawNotes: trimmedNotes,
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      nextNotes = [newNote, ...notes];
    }

    const isSaved = saveNotes(nextNotes);

    if (isSaved) {
      setNotes(nextNotes);
      if (!selectedNoteId) {
        // Successful creation clears the form
        setDraft({
          showTitle: '',
          seasonNumber: '',
          episodeNumber: '',
          rawNotes: '',
        });
      }
      setSaveStatus('success');
    } else {
      // Failed persistence retains the draft in the editor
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
          isEditing={isEditing}
          isDirty={isDirty}
          onChange={handleDraftChange}
          onSubmit={handleSaveNote}
          onNewNote={handleNewNote}
        />
      </section>

      <section aria-labelledby="saved-episodes-heading">
        <h2 id="saved-episodes-heading">Saved episodes</h2>
        <SavedNotesList
          notes={notes}
          selectedNoteId={selectedNoteId}
          onSelect={handleSelectNote}
        />
      </section>
    </main>
  );
}

export default App;
