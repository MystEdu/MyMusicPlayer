import React, { useState } from 'react';
import { View, Text, StyleSheet, PanResponder, Animated } from 'react-native';
import { COLORS } from '../utils/theme';

interface Props {
  positionMs: number;
  durationMs: number;
  onSeek: (ms: number) => void;
}

function fmt(ms: number): string {
  if (!ms || ms <= 0) return '0:00';
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

export function ProgressBar({ positionMs, durationMs, onSeek }: Props) {
  const [dragging, setDragging] = useState(false);
  const [dragProgress, setDragProgress] = useState(0);
  const [barWidth, setBarWidth] = useState(1);

  const progress = dragging
    ? dragProgress
    : durationMs > 0 ? positionMs / durationMs : 0;

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (e) => {
      setDragging(true);
      const p = Math.max(0, Math.min(1, e.nativeEvent.locationX / barWidth));
      setDragProgress(p);
    },
    onPanResponderMove: (e) => {
      const p = Math.max(0, Math.min(1, e.nativeEvent.locationX / barWidth));
      setDragProgress(p);
    },
    onPanResponderRelease: (e) => {
      const p = Math.max(0, Math.min(1, e.nativeEvent.locationX / barWidth));
      setDragging(false);
      onSeek(p * durationMs);
    },
  });

  return (
    <View style={styles.container}>
      <View
        style={styles.track}
        onLayout={e => setBarWidth(e.nativeEvent.layout.width)}
        {...panResponder.panHandlers}
      >
        <View style={[styles.fill, { width: `${progress * 100}%` }]} />
        <View style={[styles.thumb, { left: `${progress * 100}%` as any }]} />
      </View>
      <View style={styles.times}>
        <Text style={styles.timeText}>{fmt(positionMs)}</Text>
        <Text style={styles.timeText}>{fmt(durationMs)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', paddingHorizontal: 4 },
  track: {
    height: 36,
    justifyContent: 'center',
    position: 'relative',
  },
  fill: {
    height: 3,
    backgroundColor: COLORS.accent,
    borderRadius: 2,
  },
  thumb: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.white,
    top: '50%',
    marginTop: -7,
    marginLeft: -7,
  },
  times: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -8,
  },
  timeText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontFamily: 'SpaceGrotesk_400Regular',
  },
});
