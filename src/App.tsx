import { useState } from 'react';
import { loadNotes } from './storage';
import type { EpisodeNote } from './types';

function App() {
  // Initialize the saved notes state by calling the loading utility once when the app starts
  const [notes] = useState<EpisodeNote[]>(() => loadNotes());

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
        <div className="card-placeholder">
          <p className="card-placeholder-title">Note Editor</p>
          <p className="card-placeholder-text">
            The episode note form and editor will be available here in the next phase.
          </p>
        </div>
      </section>

      <section aria-labelledby="saved-episodes-heading">
        <h2 id="saved-episodes-heading">Saved episodes</h2>
        <div className="card-placeholder">
          <p className="card-placeholder-title">Saved Notes List</p>
          <p className="card-placeholder-text">
            Your saved episode notes will be listed here.
          </p>
          <div className="badge">
            {notes.length} saved {notes.length === 1 ? 'episode' : 'episodes'}
          </div>
        </div>
      </section>
    </main>
  );
}

export default App;
