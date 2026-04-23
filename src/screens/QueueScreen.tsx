import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { COLORS } from '../utils/theme';
import { ArtworkView } from '../components/ArtworkView';
import { Song } from '../utils/types';

interface Props {
  currentSong: Song | null;
  upNextSongs: Song[];
  onPlay: (globalIdx: number) => void;
  allSongs: Song[];
}

function fmt(ms: number) {
  if (!ms) return '--:--';
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
}

export function QueueScreen({ currentSong, upNextSongs, onPlay, allSongs }: Props) {
  return (
    <View style={styles.container}>
      {currentSong && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Now playing</Text>
          <View style={styles.currentRow}>
            <ArtworkView song={currentSong} size={52} borderRadius={10} />
            <View style={styles.info}>
              <Text style={styles.currentTitle} numberOfLines={1}>{currentSong.title}</Text>
              <Text style={styles.currentArtist} numberOfLines={1}>{currentSong.artist}</Text>
            </View>
            <View style={styles.playingIndicator}>
              <View style={[styles.bar, styles.bar1]} />
              <View style={[styles.bar, styles.bar2]} />
              <View style={[styles.bar, styles.bar3]} />
            </View>
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Up next · smart queue</Text>
        {upNextSongs.length === 0 ? (
          <Text style={styles.emptyText}>Queue is empty</Text>
        ) : (
          upNextSongs.map((song, i) => {
            const globalIdx = allSongs.indexOf(song);
            return (
              <TouchableOpacity
                key={song.id + i}
                style={styles.queueRow}
                onPress={() => onPlay(globalIdx)}
                activeOpacity={0.7}
              >
                <Text style={styles.num}>{i + 1}</Text>
                <ArtworkView song={song} size={40} borderRadius={8} />
                <View style={styles.info}>
                  <Text style={styles.qTitle} numberOfLines={1}>{song.title}</Text>
                  <Text style={styles.qArtist} numberOfLines={1}>{song.artist}</Text>
                </View>
                <Text style={styles.dur}>{fmt(song.duration)}</Text>
              </TouchableOpacity>
            );
          })
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, paddingHorizontal: 16, paddingTop: 8 },
  section: { marginBottom: 24 },
  sectionLabel: { fontSize: 11, color: COLORS.textMuted, fontFamily: 'SpaceGrotesk_500Medium', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 10 },
  currentRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.bgCard, borderRadius: 14, padding: 12, borderWidth: 0.5, borderColor: COLORS.border },
  info: { flex: 1, minWidth: 0 },
  currentTitle: { fontSize: 16, fontFamily: 'SpaceGrotesk_600SemiBold', color: COLORS.textPrimary },
  currentArtist: { fontSize: 13, fontFamily: 'SpaceGrotesk_400Regular', color: COLORS.accent, marginTop: 2 },
  playingIndicator: { flexDirection: 'row', gap: 2, alignItems: 'flex-end', height: 20 },
  bar: { width: 3, backgroundColor: COLORS.accent, borderRadius: 1.5 },
  bar1: { height: 12 },
  bar2: { height: 20 },
  bar3: { height: 8 },
  queueRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  num: { fontSize: 12, color: COLORS.textMuted, width: 18, textAlign: 'center', fontFamily: 'SpaceGrotesk_400Regular' },
  qTitle: { fontSize: 14, fontFamily: 'SpaceGrotesk_500Medium', color: COLORS.textSecondary },
  qArtist: { fontSize: 12, fontFamily: 'SpaceGrotesk_400Regular', color: COLORS.textMuted, marginTop: 2 },
  dur: { fontSize: 12, color: COLORS.textMuted, fontFamily: 'SpaceGrotesk_400Regular' },
  emptyText: { color: COLORS.textMuted, fontFamily: 'SpaceGrotesk_400Regular', fontSize: 14 },
});
