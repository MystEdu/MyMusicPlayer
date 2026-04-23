import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../utils/theme';
import { ArtworkView } from '../components/ArtworkView';
import { Song } from '../utils/types';

interface Props {
  song: Song;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPress: () => void;
  progress: number; // 0-1
}

export function MiniPlayer({ song, isPlaying, onTogglePlay, onNext, onPress, progress }: Props) {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.9}>
      {/* Progress bar at top */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` as any }]} />
      </View>

      <View style={styles.inner}>
        <ArtworkView song={song} size={40} borderRadius={8} />
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>{song.title}</Text>
          <Text style={styles.artist} numberOfLines={1}>{song.artist}</Text>
        </View>
        <TouchableOpacity onPress={onTogglePlay} style={styles.playBtn} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={styles.playIcon}>{isPlaying ? '⏸' : '▶'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onNext} style={styles.nextBtn} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={styles.playIcon}>⏭</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.bgElevated,
    borderTopWidth: 0.5,
    borderTopColor: COLORS.border,
    overflow: 'hidden',
  },
  progressTrack: { height: 2, backgroundColor: COLORS.bgCard },
  progressFill: { height: 2, backgroundColor: COLORS.accent },
  inner: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, gap: 12 },
  info: { flex: 1, minWidth: 0 },
  title: { fontSize: 14, fontFamily: 'SpaceGrotesk_500Medium', color: COLORS.textPrimary },
  artist: { fontSize: 12, fontFamily: 'SpaceGrotesk_400Regular', color: COLORS.textMuted, marginTop: 1 },
  playBtn: { padding: 4 },
  nextBtn: { padding: 4 },
  playIcon: { fontSize: 20, color: COLORS.textSecondary },
});
