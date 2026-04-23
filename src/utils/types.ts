export interface Song {
  id: string;
  uri: string;
  filename: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // milliseconds
  artworkUri?: string; // embedded artwork extracted via expo-av
  playCount: number;
}

export interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  positionMs: number;
  durationMs: number;
  shuffleOn: boolean;
  repeatMode: 'off' | 'all' | 'one';
  queue: number[]; // indices into library
  recentHistory: number[];
  volume: number; // 0-1
}
