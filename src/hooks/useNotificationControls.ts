import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Song } from '../utils/types';

const CHANNEL_ID = 'vibeplayer_playback';
const NOTIF_ID = 'now_playing';
const ACTION_PREV = 'ACTION_PREV';
const ACTION_PLAY_PAUSE = 'ACTION_PLAY_PAUSE';
const ACTION_NEXT = 'ACTION_NEXT';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: false,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

interface Options {
  song: Song | null;
  isPlaying: boolean;
  onPrev: () => void;
  onPlayPause: () => void;
  onNext: () => void;
}

export function useNotificationControls({ song, isPlaying, onPrev, onPlayPause, onNext }: Options) {
  const listenerRef = useRef<Notifications.Subscription | null>(null);
  const setupDone = useRef(false);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    async function setup() {
      try {
        const { status } = await Notifications.requestPermissionsAsync();
        if (status !== 'granted') return;

        await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
          name: 'Now Playing',
          importance: Notifications.AndroidImportance.LOW,
          lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
          showBadge: false,
        });

        await Notifications.setNotificationCategoryAsync('playback', [
          { identifier: ACTION_PREV, buttonTitle: '⏮', options: { opensAppToForeground: false } },
          { identifier: ACTION_PLAY_PAUSE, buttonTitle: '⏯', options: { opensAppToForeground: false } },
          { identifier: ACTION_NEXT, buttonTitle: '⏭', options: { opensAppToForeground: false } },
        ]);

        setupDone.current = true;
      } catch (e) {
        // expo-notifications not fully configured — silently skip
        console.warn('Notification setup skipped:', e);
      }
    }

    setup();

    return () => {
      Notifications.dismissNotificationAsync(NOTIF_ID).catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'android' || !song || !setupDone.current) return;

    Notifications.scheduleNotificationAsync({
      identifier: NOTIF_ID,
      content: {
        title: song.title,
        body: `${song.artist}${song.album !== 'Unknown Album' ? ' · ' + song.album : ''}`,
        categoryIdentifier: 'playback',
        sticky: true,
        data: {},
        color: '#a78bfa',
      },
      trigger: null,
    }).catch(() => {});
  }, [song?.id, isPlaying]);

  useEffect(() => {
    listenerRef.current = Notifications.addNotificationResponseReceivedListener((response) => {
      const id = response.actionIdentifier;
      if (id === ACTION_PREV) onPrev();
      else if (id === ACTION_PLAY_PAUSE) onPlayPause();
      else if (id === ACTION_NEXT) onNext();
    });
    return () => { listenerRef.current?.remove(); };
  }, [onPrev, onPlayPause, onNext]);
}
