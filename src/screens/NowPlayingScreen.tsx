import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView,
} from 'react-native';
import { COLORS } from '../utils/theme';
import { ArtworkView } from '../components/ArtworkView';
import { SwipeableArtwork } from '../components/SwipeableArtwork';
import { ProgressBar } from '../components/ProgressBar';
import { usePlayer } from '../hooks/usePlayer';
import { Song } from '../utils/types';
import Slider from '@react-native-community/slider';

// Icons as simple SVG-inspired text/unicode fallbacks
const ICON = {
  shuffle: '⇌',
  prev: '⏮',
  play: '▶',
  pause: '⏸',
  next: '⏭',
  repeatOff: '↺',
  repeatAll: '↺',
  repeatOne: '↻',
  volLow: '🔈',
  volHigh: '🔊',
};

interface Props {
  player: ReturnType<typeof usePlayer>;
}

export function NowPlayingScreen({ player }: Props) {
  const {
    currentSong, isPlaying, positionMs, durationMs,
    shuffleOn, repeatMode, volume,
    togglePlay, playNext, playPrev, seekTo, setVolumeLevel,
    toggleShuffle, cycleRepeat,
  } = player;

  if (!currentSong) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyIcon}>🎵</Text>
        <Text style={styles.emptyTitle}>No song selected</Text>
        <Text style={styles.emptySub}>Go to Library and pick a song to play</Text>
      </View>
    );
  }

  const repeatColor = repeatMode !== 'off' ? COLORS.accent : COLORS.textMuted;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        {/* Artwork */}
        <View style={styles.artworkWrap}>
          <SwipeableArtwork
            song={currentSong}
            size={240}
            onSwipeLeft={player.playNext}
            onSwipeRight={player.playPrev}
          />
          <View style={styles.swipeHints}>
            <Text style={styles.swipeHint}>← prev</Text>
            <Text style={styles.swipeHint}>swipe</Text>
            <Text style={styles.swipeHint}>next →</Text>
          </View>
        </View>

        {/* Song info */}
        <View style={styles.infoWrap}>
          <Text style={styles.title} numberOfLines={1}>{currentSong.title}</Text>
          <Text style={styles.artist} numberOfLines={1}>{currentSong.artist}</Text>
          {currentSong.album !== 'Unknown Album' && (
            <Text style={styles.album} numberOfLines={1}>{currentSong.album}</Text>
          )}
        </View>

        {/* Progress */}
        <ProgressBar
          positionMs={positionMs}
          durationMs={durationMs}
          onSeek={seekTo}
        />

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity onPress={toggleShuffle} style={styles.sideBtn} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
            <Text style={[styles.sideBtnText, { color: shuffleOn ? COLORS.accent : COLORS.textMuted }]}>
              {ICON.shuffle}
            </Text>
            {shuffleOn && <View style={styles.activeDot} />}
          </TouchableOpacity>

          <TouchableOpacity onPress={playPrev} style={styles.ctrlBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={styles.ctrlIcon}>{ICON.prev}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={togglePlay} style={styles.playBtn} activeOpacity={0.85}>
            <Text style={styles.playIcon}>{isPlaying ? ICON.pause : ICON.play}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={playNext} style={styles.ctrlBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={styles.ctrlIcon}>{ICON.next}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={cycleRepeat} style={styles.sideBtn} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
            <Text style={[styles.sideBtnText, { color: repeatColor }]}>
              {repeatMode === 'one' ? ICON.repeatOne : ICON.repeatAll}
            </Text>
            {repeatMode !== 'off' && (
              <Text style={[styles.repeatLabel, { color: COLORS.accent }]}>
                {repeatMode === 'one' ? '1' : ''}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Volume */}
        <View style={styles.volumeRow}>
          <Text style={styles.volIcon}>{ICON.volLow}</Text>
          <Slider
            style={styles.volSlider}
            minimumValue={0}
            maximumValue={1}
            value={volume}
            onValueChange={setVolumeLevel}
            minimumTrackTintColor={COLORS.accent}
            maximumTrackTintColor={COLORS.bgElevated}
            thumbTintColor={COLORS.accent}
          />
          <Text style={styles.volIcon}>{ICON.volHigh}</Text>
        </View>

        {/* Smart badge */}
        {shuffleOn && (
          <View style={styles.smartBadge}>
            <Text style={styles.smartBadgeText}>Smart shuffle: no recent repeats</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  inner: { flex: 1, paddingHorizontal: 28, paddingTop: 16, paddingBottom: 8, alignItems: 'center', justifyContent: 'space-between' },
  artworkWrap: {
    alignItems: 'center',
  },
  swipeHints: { flexDirection: 'row', justifyContent: 'space-between', width: 240, marginTop: 6 },
  swipeHint: { fontSize: 10, color: COLORS.textMuted, fontFamily: 'SpaceGrotesk_400Regular' },
  infoWrap: { alignItems: 'center', width: '100%', marginTop: 8 },
  title: { fontSize: 22, fontFamily: 'SpaceGrotesk_600SemiBold', color: COLORS.textPrimary, textAlign: 'center' },
  artist: { fontSize: 16, fontFamily: 'SpaceGrotesk_400Regular', color: COLORS.accent, marginTop: 4, textAlign: 'center' },
  album: { fontSize: 13, fontFamily: 'SpaceGrotesk_400Regular', color: COLORS.textMuted, marginTop: 2, textAlign: 'center' },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', paddingHorizontal: 4 },
  ctrlBtn: { padding: 8 },
  ctrlIcon: { fontSize: 28, color: COLORS.textSecondary },
  playBtn: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: COLORS.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  playIcon: { fontSize: 26, color: COLORS.white },
  sideBtn: { padding: 8, alignItems: 'center' },
  sideBtnText: { fontSize: 22 },
  activeDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: COLORS.accent, marginTop: 2 },
  repeatLabel: { fontSize: 10, fontFamily: 'SpaceGrotesk_700Bold', marginTop: -4 },
  volumeRow: { flexDirection: 'row', alignItems: 'center', width: '100%', gap: 8 },
  volSlider: { flex: 1, height: 40 },
  volIcon: { fontSize: 16 },
  smartBadge: {
    backgroundColor: COLORS.accentDim,
    borderWidth: 0.5,
    borderColor: COLORS.accentBorder,
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 14,
  },
  smartBadgeText: { fontSize: 11, color: COLORS.accent, fontFamily: 'SpaceGrotesk_400Regular' },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 40 },
  emptyIcon: { fontSize: 56 },
  emptyTitle: { fontSize: 20, color: COLORS.textPrimary, fontFamily: 'SpaceGrotesk_600SemiBold', textAlign: 'center' },
  emptySub: { fontSize: 14, color: COLORS.textMuted, fontFamily: 'SpaceGrotesk_400Regular', textAlign: 'center' },
});
