import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'vibeplayer_playlists';

export interface Playlist {
  id: string;
  name: string;
  songIds: string[]; // Song.id values
  createdAt: number;
  updatedAt: number;
}

function makeId() {
  return 'pl_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export function usePlaylists() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);

  useEffect(() => { load(); }, []);

  async function load() {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) setPlaylists(JSON.parse(raw));
  }

  async function save(updated: Playlist[]) {
    setPlaylists(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  const createPlaylist = useCallback(async (name: string): Promise<Playlist> => {
    const pl: Playlist = { id: makeId(), name: name.trim(), songIds: [], createdAt: Date.now(), updatedAt: Date.now() };
    const updated = [...playlists, pl];
    await save(updated);
    return pl;
  }, [playlists]);

  const deletePlaylist = useCallback(async (id: string) => {
    await save(playlists.filter(p => p.id !== id));
  }, [playlists]);

  const renamePlaylist = useCallback(async (id: string, name: string) => {
    await save(playlists.map(p => p.id === id ? { ...p, name: name.trim(), updatedAt: Date.now() } : p));
  }, [playlists]);

  const addSongToPlaylist = useCallback(async (playlistId: string, songId: string) => {
    await save(playlists.map(p => {
      if (p.id !== playlistId) return p;
      if (p.songIds.includes(songId)) return p;
      return { ...p, songIds: [...p.songIds, songId], updatedAt: Date.now() };
    }));
  }, [playlists]);

  const removeSongFromPlaylist = useCallback(async (playlistId: string, songId: string) => {
    await save(playlists.map(p =>
      p.id !== playlistId ? p : { ...p, songIds: p.songIds.filter(id => id !== songId), updatedAt: Date.now() }
    ));
  }, [playlists]);

  const reorderPlaylist = useCallback(async (playlistId: string, fromIdx: number, toIdx: number) => {
    await save(playlists.map(p => {
      if (p.id !== playlistId) return p;
      const ids = [...p.songIds];
      const [moved] = ids.splice(fromIdx, 1);
      ids.splice(toIdx, 0, moved);
      return { ...p, songIds: ids, updatedAt: Date.now() };
    }));
  }, [playlists]);

  return {
    playlists,
    createPlaylist,
    deletePlaylist,
    renamePlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist,
    reorderPlaylist,
  };
}
