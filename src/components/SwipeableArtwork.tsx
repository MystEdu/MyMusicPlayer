import React, { useRef } from 'react';
import {
  Animated, PanResponder, View, StyleSheet, Dimensions,
} from 'react-native';
import { ArtworkView } from './ArtworkView';
import { Song } from '../utils/types';

const { width: SCREEN_W } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_W * 0.3;
const SWIPE_UP_THRESHOLD = 80;

interface Props {
  song: Song | null;
  size?: number;
  onSwipeLeft: () => void;   // next
  onSwipeRight: () => void;  // prev
  onSwipeUp?: () => void;    // open queue
}

export function SwipeableArtwork({ song, size = 240, onSwipeLeft, onSwipeRight, onSwipeUp }: Props) {
  const pan = useRef(new Animated.ValueXY()).current;
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 6 || Math.abs(g.dy) > 6,
      onPanResponderGrant: () => {
        Animated.spring(scale, { toValue: 0.95, useNativeDriver: true, tension: 100 }).start();
      },
      onPanResponderMove: Animated.event(
        [null, { dx: pan.x, dy: pan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (_, g) => {
        const isHorizontal = Math.abs(g.dx) > Math.abs(g.dy);

        if (isHorizontal && Math.abs(g.dx) > SWIPE_THRESHOLD) {
          const direction = g.dx > 0 ? 1 : -1;
          Animated.parallel([
            Animated.timing(pan.x, { toValue: direction * SCREEN_W, duration: 200, useNativeDriver: false }),
            Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: false }),
          ]).start(() => {
            pan.setValue({ x: 0, y: 0 });
            opacity.setValue(1);
            scale.setValue(1);
            if (direction < 0) onSwipeLeft();
            else onSwipeRight();
          });
        } else if (!isHorizontal && g.dy < -SWIPE_UP_THRESHOLD) {
          Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
          Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();
          onSwipeUp?.();
        } else {
          // Snap back
          Animated.parallel([
            Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false, tension: 100 }),
            Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
          ]).start();
        }
      },
    })
  ).current;

  const rotate = pan.x.interpolate({
    inputRange: [-SCREEN_W / 2, 0, SCREEN_W / 2],
    outputRange: ['-8deg', '0deg', '8deg'],
    extrapolate: 'clamp',
  });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Animated.View
        style={[
          styles.card,
          {
            transform: [
              { translateX: pan.x },
              { translateY: pan.y },
              { rotate },
              { scale },
            ],
            opacity,
          },
        ]}
        {...panResponder.panHandlers}
      >
        <ArtworkView song={song} size={size} borderRadius={22} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.5,
    shadowRadius: 30,
    elevation: 20,
  },
});
