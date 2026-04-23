import React, { useState, useMemo } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, FlatList, ActivityIndicator,
} from 'react-native';
import { COLORS } from '../utils/theme';
import { ArtworkView } from '../components/ArtworkView';
import { Song } from '../utils/types';
import { usePlayer } from '../hooks/usePlayer';

interface Props {
  songs: Song[];
  loading: boolean;
  currentSong: Song | null;
  isPlaying: boolean;
  onPlay: (idx: number) => void;
  onReload: () => void;
}

function fmt(ms: number): string {
  if (!ms) return '--:--';
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
}

export function LibraryScreen({ songs, loading, currentSong, isPlaying, onPlay, onReload }: Props) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'title' | 'artist' | 'plays'>('title');

  const filtered = useMemo(() => {
    let list = [...songs];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(s =>
        s.title.toLowerCase().includes(q) ||
        s.artist.toLowerCase().includes(q) ||
        s.album.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'artist') return a.artist.localeCompare(b.artist);
      return b.playCount - a.playCount;
    });
    return list;
  }, [songs, search, sortBy]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={COLORS.accent} size="large" />
        <Text style={styles.loadingText}>Scanning your music…</Text>
      </View>
    );
  }

  if (songs.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyIcon}>🎧</Text>
        <Text style={styles.emptyTitle}>No music found</Text>
        <Text style={styles.emptySub}>Make sure your audio files are in your Downloads or Music folder</Text>
        <TouchableOpacity style={styles.reloadBtn} onPress={onReload}>
          <Text style={styles.reloadText}>Scan again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderItem = ({ item, index }: { item: Song; index: number }) => {
    const isActive = item.id === currentSong?.id;
    const songIndex = songs.indexOf(item);
    return (
      <TouchableOpacity
        style={[styles.row, isActive && styles.rowActive]}
        onPress={() => onPlay(songIndex)}
        activeOpacity={0.7}
      >
        <ArtworkView song={item} size={44} borderRadius={8} />
        <View style={styles.rowInfo}>
          <Text style={[styles.rowTitle, isActive && styles.rowTitleActive]} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.rowArtist} numberOfLines={1}>{item.artist}</Text>
        </View>
        <View style={styles.rowRight}>
          {isActive && isPlaying && <View style={styles.playingDot} />}
          <Text style={styles.dur}>{fmt(item.duration)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Search */}
      <View style={styles.searchWrap}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search songs, artists…"
          placeholderTextColor={COLORS.textMuted}
          value={search}
          onChangeText={setSearch}
          clearButtonMode="while-editing"
        />
      </View>

      {/* Sort */}
      <View style={styles.sortRow}>
        <Text style={styles.count}>{filtered.length} songs</Text>
        <View style={styles.sortBtns}>
          {(['title', 'artist', 'plays'] as const).map(s => (
            <TouchableOpacity key={s} onPress={() => setSortBy(s)} style={[styles.sortBtn, sortBy === s && styles.sortBtnActive]}>
              <Text style={[styles.sortBtnText, sortBy === s && styles.sortBtnTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, gap: 12 },
  loadingText: { color: COLORS.textSecondary, fontFamily: 'SpaceGrotesk_400Regular', fontSize: 15, marginTop: 12 },
  emptyIcon: { fontSize: 56 },
  emptyTitle: { fontSize: 20, color: COLORS.textPrimary, fontFamily: 'SpaceGrotesk_600SemiBold', textAlign: 'center' },
  emptySub: { fontSize: 14, color: COLORS.textMuted, fontFamily: 'SpaceGrotesk_400Regular', textAlign: 'center', lineHeight: 20 },
  reloadBtn: { marginTop: 8, paddingVertical: 10, paddingHorizontal: 24, borderRadius: 20, borderWidth: 1, borderColor: COLORS.accentBorder },
  reloadText: { color: COLORS.accent, fontFamily: 'SpaceGrotesk_500Medium', fontSize: 14 },
  searchWrap: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  searchInput: {
    backgroundColor: COLORS.bgCard,
    color: COLORS.textPrimary,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: 'SpaceGrotesk_400Regular',
    borderWidth: 0.5,
    borderColor: COLORS.border,
  },
  sortRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 8 },
  count: { fontSize: 12, color: COLORS.textMuted, fontFamily: 'SpaceGrotesk_400Regular' },
  sortBtns: { flexDirection: 'row', gap: 6 },
  sortBtn: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, borderWidth: 0.5, borderColor: COLORS.border },
  sortBtnActive: { borderColor: COLORS.accentBorder, backgroundColor: COLORS.accentDim },
  sortBtnText: { fontSize: 12, color: COLORS.textMuted, fontFamily: 'SpaceGrotesk_400Regular' },
  sortBtnTextActive: { color: COLORS.accent },
  list: { paddingHorizontal: 16, paddingBottom: 120 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderRadius: 10, paddingHorizontal: 4 },
  rowActive: { backgroundColor: COLORS.accentDim },
  rowInfo: { flex: 1, minWidth: 0 },
  rowTitle: { fontSize: 15, fontFamily: 'SpaceGrotesk_500Medium', color: COLORS.textPrimary },
  rowTitleActive: { color: COLORS.accent },
  rowArtist: { fontSize: 12, fontFamily: 'SpaceGrotesk_400Regular', color: COLORS.textMuted, marginTop: 2 },
  rowRight: { alignItems: 'flex-end', gap: 4 },
  playingDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.accent },
  dur: { fontSize: 12, color: COLORS.textMuted, fontFamily: 'SpaceGrotesk_400Regular' },
  separator: { height: 0.5, backgroundColor: COLORS.border },
});
