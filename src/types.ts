export type EpisodeNote = {
  id: string
  showTitle: string
  seasonNumber: number
  episodeNumber: number
  rawNotes: string
  generatedSummary?: string
  createdAt: string
  updatedAt: string
}

export type EpisodeNoteDraft = {
  showTitle: string
  seasonNumber: string
  episodeNumber: string
  rawNotes: string
}
