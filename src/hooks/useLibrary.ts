import { useState, useEffect, useCallback } from 'react';
import * as MediaLibrary from 'expo-media-library';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Song } from '../utils/types';

const PLAY_COUNTS_KEY = 'vibeplayer_play_counts';

function parseMeta(asset: MediaLibrary.Asset): Song {
  const filename = asset.filename || 'Unknown';
  // Try to parse "Artist - Title" pattern from filename
  const noExt = filename.replace(/\.[^.]+$/, '');
  const dashIdx = noExt.indexOf(' - ');
  let title = noExt;
  let artist = 'Unknown Artist';
  if (dashIdx > 0) {
    artist = noExt.substring(0, dashIdx).trim();
    title = noExt.substring(dashIdx + 3).trim();
  }

  return {
    id: asset.id,
    uri: asset.uri,
    filename,
    title,
    artist,
    album: asset.albumId || 'Unknown Album',
    duration: asset.duration * 1000,
    playCount: 0,
  };
}

export function useLibrary() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [permissionStatus, setPermissionStatus] = useState<'undetermined' | 'granted' | 'denied'>('undetermined');

  const loadSongs = useCallback(async () => {
    setLoading(true);
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      setPermissionStatus(status === 'granted' ? 'granted' : 'denied');
      if (status !== 'granted') { setLoading(false); return; }

      // Load stored play counts
      const storedCounts = await AsyncStorage.getItem(PLAY_COUNTS_KEY);
      const counts: Record<string, number> = storedCounts ? JSON.parse(storedCounts) : {};

      let allAudio: MediaLibrary.Asset[] = [];
      let hasNext = true;
      let after: string | undefined;

      while (hasNext) {
        const page = await MediaLibrary.getAssetsAsync({
          mediaType: MediaLibrary.MediaType.audio,
          first: 200,
          after,
          sortBy: [MediaLibrary.SortBy.default],
        });
        allAudio = [...allAudio, ...page.assets];
        hasNext = page.hasNextPage;
        after = page.endCursor;
      }

      const parsed = allAudio.map(a => ({
        ...parseMeta(a),
        playCount: counts[a.id] ?? 0,
      }));

      setSongs(parsed.sort((a, b) => a.title.localeCompare(b.title)));
    } catch (e) {
      console.error('Library load error:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadSongs(); }, [loadSongs]);

  const incrementPlayCount = useCallback(async (songId: string) => {
    setSongs(prev => prev.map(s => s.id === songId ? { ...s, playCount: s.playCount + 1 } : s));
    const storedCounts = await AsyncStorage.getItem(PLAY_COUNTS_KEY);
    const counts: Record<string, number> = storedCounts ? JSON.parse(storedCounts) : {};
    counts[songId] = (counts[songId] ?? 0) + 1;
    await AsyncStorage.setItem(PLAY_COUNTS_KEY, JSON.stringify(counts));
  }, []);

  return { songs, loading, permissionStatus, reload: loadSongs, incrementPlayCount };
}
