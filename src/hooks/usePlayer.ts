import { useState, useEffect, useRef, useCallback } from 'react';
import { Audio } from 'expo-av';
import { Song } from '../utils/types';
import { buildSmartQueue, pickNext } from '../utils/smartShuffle';

export type RepeatMode = 'off' | 'all' | 'one';

export function usePlayer(songs: Song[], onPlay?: (id: string) => void) {
  const soundRef = useRef<Audio.Sound | null>(null);
  const stateRef = useRef({
    currentIdx: -1,
    shuffleOn: true,
    repeatMode: 'off' as RepeatMode,
    queue: [] as number[],
    recentHistory: [] as number[],
  });

  const [currentIdx, setCurrentIdx] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [positionMs, setPositionMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [shuffleOn, setShuffleOn] = useState(true);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const [volume, setVolume] = useState(1.0);
  const [queue, setQueue] = useState<number[]>([]);
  const [recentHistory, setRecentHistory] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Keep ref in sync so callbacks always have fresh state
  useEffect(() => { stateRef.current.currentIdx = currentIdx; }, [currentIdx]);
  useEffect(() => { stateRef.current.shuffleOn = shuffleOn; }, [shuffleOn]);
  useEffect(() => { stateRef.current.repeatMode = repeatMode; }, [repeatMode]);
  useEffect(() => { stateRef.current.queue = queue; }, [queue]);
  useEffect(() => { stateRef.current.recentHistory = recentHistory; }, [recentHistory]);

  useEffect(() => {
    Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: false,
      playThroughEarpieceAndroid: false,
    });
    return () => { unloadSound(); };
  }, []);

  const unloadSound = async () => {
    if (soundRef.current) {
      await soundRef.current.unloadAsync().catch(() => {});
      soundRef.current = null;
    }
  };

  // Use ref for playNext so the sound status callback is never stale
  const playNextRef = useRef<() => void>(() => {});

  const loadAndPlay = useCallback(async (idx: number, autoPlay = true) => {
    if (idx < 0 || idx >= songs.length) return;
    setIsLoading(true);
    await unloadSound();
    try {
      const song = songs[idx];
      const { sound } = await Audio.Sound.createAsync(
        { uri: song.uri },
        { shouldPlay: autoPlay, volume },
        (status) => {
          if (!status.isLoaded) return;
          setPositionMs(status.positionMillis ?? 0);
          setDurationMs(status.durationMillis ?? 0);
          setIsPlaying(status.isPlaying ?? false);
          if (status.didJustFinish) {
            const rm = stateRef.current.repeatMode;
            if (rm === 'one') {
              soundRef.current?.replayAsync().catch(() => {});
            } else {
              playNextRef.current();
            }
          }
        }
      );
      soundRef.current = sound;
      setCurrentIdx(idx);
      stateRef.current.currentIdx = idx;
      setPositionMs(0);
      if (autoPlay && onPlay) onPlay(song.id);
    } catch (e) {
      console.error('Load error:', e);
    } finally {
      setIsLoading(false);
    }
  }, [songs, volume, onPlay]);

  const playNext = useCallback(() => {
    if (songs.length === 0) return;
    const { currentIdx: ci, shuffleOn: so, queue: q, recentHistory: rh, repeatMode: rm } = stateRef.current;
    const allIndices = songs.map((_, i) => i);

    if (so) {
      const { next, remainingQueue } = pickNext(q, allIndices, ci, rh);
      const newHistory = [...rh, ci].slice(-Math.floor(songs.length * 0.5));
      const newQueue = remainingQueue.length < 3
        ? buildSmartQueue(allIndices, next, newHistory)
        : remainingQueue;
      setRecentHistory(newHistory);
      setQueue(newQueue);
      stateRef.current.recentHistory = newHistory;
      stateRef.current.queue = newQueue;
      loadAndPlay(next);
    } else {
      const next = (ci + 1) % songs.length;
      if (rm === 'off' && next === 0) return;
      loadAndPlay(next);
    }
  }, [songs, loadAndPlay]);

  // Keep ref updated
  useEffect(() => { playNextRef.current = playNext; }, [playNext]);

  const playPrev = useCallback(async () => {
    const { currentIdx: ci } = stateRef.current;
    if (positionMs > 3000) {
      await soundRef.current?.setPositionAsync(0);
      return;
    }
    const prev = ci <= 0 ? songs.length - 1 : ci - 1;
    loadAndPlay(prev);
  }, [songs, positionMs, loadAndPlay]);

  const togglePlay = useCallback(async () => {
    if (!soundRef.current) {
      const { currentIdx: ci } = stateRef.current;
      if (songs.length > 0) loadAndPlay(ci === -1 ? 0 : ci);
      return;
    }
    if (isPlaying) {
      await soundRef.current.pauseAsync();
    } else {
      await soundRef.current.playAsync();
    }
  }, [isPlaying, songs, loadAndPlay]);

  const seekTo = useCallback(async (ms: number) => {
    await soundRef.current?.setPositionAsync(ms);
  }, []);

  const setVolumeLevel = useCallback(async (v: number) => {
    setVolume(v);
    await soundRef.current?.setVolumeAsync(v);
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffleOn(prev => {
      const next = !prev;
      if (next) {
        const allIndices = songs.map((_, i) => i);
        const newQ = buildSmartQueue(allIndices, stateRef.current.currentIdx, stateRef.current.recentHistory);
        setQueue(newQ);
        stateRef.current.queue = newQ;
      }
      return next;
    });
  }, [songs]);

  const cycleRepeat = useCallback(() => {
    setRepeatMode(prev => prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off');
  }, []);

  const playSongAt = useCallback((idx: number) => {
    const { currentIdx: ci, recentHistory: rh } = stateRef.current;
    const allIndices = songs.map((_, i) => i);
    const newHistory = ci >= 0 ? [...rh, ci].slice(-20) : rh;
    const newQueue = buildSmartQueue(allIndices, idx, newHistory);
    setRecentHistory(newHistory);
    setQueue(newQueue);
    stateRef.current.recentHistory = newHistory;
    stateRef.current.queue = newQueue;
    loadAndPlay(idx);
  }, [songs, loadAndPlay]);

  // Initialize queue when library loads
  useEffect(() => {
    if (songs.length > 0 && stateRef.current.queue.length === 0) {
      const allIndices = songs.map((_, i) => i);
      const q = buildSmartQueue(allIndices, -1, []);
      setQueue(q);
      stateRef.current.queue = q;
    }
  }, [songs]);

  const currentSong = currentIdx >= 0 && currentIdx < songs.length ? songs[currentIdx] : null;
  const upNextSongs = queue.slice(0, 10).map(i => songs[i]).filter(Boolean);

  return {
    currentSong, currentIdx, isPlaying, positionMs, durationMs,
    shuffleOn, repeatMode, volume, isLoading,
    upNextSongs, queue,
    togglePlay, playNext, playPrev, playSongAt,
    seekTo, setVolumeLevel, toggleShuffle, cycleRepeat,
  };
}
