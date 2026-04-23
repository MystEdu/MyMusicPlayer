import React from 'react';
import { View, Image, StyleSheet, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getGradientForSong } from '../utils/theme';
import { Song } from '../utils/types';

interface Props {
  song: Song | null;
  size?: number;
  borderRadius?: number;
}

export function ArtworkView({ song, size = 240, borderRadius = 20 }: Props) {
  const gradient = getGradientForSong(song?.filename ?? 'default');
  const style = { width: size, height: size, borderRadius };

  if (song?.artworkUri) {
    return (
      <Image
        source={{ uri: song.artworkUri }}
        style={[style, styles.image]}
        resizeMode="cover"
      />
    );
  }

  // Fallback: gradient with musical note icon
  const initials = song
    ? (song.title[0] ?? '?').toUpperCase()
    : '♪';

  return (
    <LinearGradient
      colors={gradient}
      style={[style, styles.gradient]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <Text style={[styles.letter, { fontSize: size * 0.35 }]}>{initials}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: '#1a1a2e',
  },
  gradient: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  letter: {
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '700',
    includeFontPadding: false,
  },
});
