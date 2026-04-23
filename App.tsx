import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, StatusBar, SafeAreaView,
} from 'react-native';
import {
  useFonts,
  SpaceGrotesk_300Light,
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
import { useLibrary } from './src/hooks/useLibrary';
import { usePlayer } from './src/hooks/usePlayer';
import { useNotificationControls } from './src/hooks/useNotificationControls';
import { NowPlayingScreen } from './src/screens/NowPlayingScreen';
import { LibraryScreen } from './src/screens/LibraryScreen';
import { QueueScreen } from './src/screens/QueueScreen';
import { PlaylistsScreen } from './src/screens/PlaylistsScreen';
import { MiniPlayer } from './src/components/MiniPlayer';
import { COLORS } from './src/utils/theme';
import { Song } from './src/utils/types';

type Tab = 'player' | 'library' | 'queue' | 'playlists';

const TABS: { id: Tab; label: string }[] = [
  { id: 'player', label: 'Now playing' },
  { id: 'library', label: 'Library' },
  { id: 'queue', label: 'Queue' },
  { id: 'playlists', label: 'Playlists' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('library');

  const [fontsLoaded] = useFonts({
    SpaceGrotesk_300Light,
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
  });

  const { songs, loading, reload, incrementPlayCount } = useLibrary();

  const player = usePlayer(songs, (id) => {
    incrementPlayCount(id);
    setActiveTab('player');
  });

  useNotificationControls({
    song: player.currentSong,
    isPlaying: player.isPlaying,
    onPrev: player.playPrev,
    onPlayPause: player.togglePlay,
    onNext: player.playNext,
  });

  if (!fontsLoaded) return null;

  const progress = player.durationMs > 0 ? player.positionMs / player.durationMs : 0;

  function handlePlayPlaylist(playlistSongs: Song[]) {
    const firstIdx = songs.findIndex(s => s.id === playlistSongs[0]?.id);
    if (firstIdx >= 0) {
      player.playSongAt(firstIdx);
      setActiveTab('player');
    }
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <SafeAreaView style={styles.safeTop}>
        <View style={styles.header}>
          <Text style={styles.appName}>VibePlayer</Text>
          <View style={styles.tabs}>
            {TABS.map(tab => (
              <TouchableOpacity
                key={tab.id}
                style={[styles.tab, activeTab === tab.id && styles.tabActive]}
                onPress={() => setActiveTab(tab.id)}
              >
                <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </SafeAreaView>

      <View style={styles.content}>
        {activeTab === 'player' && <NowPlayingScreen player={player} />}
        {activeTab === 'library' && (
          <LibraryScreen
            songs={songs}
            loading={loading}
            currentSong={player.currentSong}
            isPlaying={player.isPlaying}
            onPlay={player.playSongAt}
            onReload={reload}
          />
        )}
        {activeTab === 'queue' && (
          <QueueScreen
            currentSong={player.currentSong}
            upNextSongs={player.upNextSongs}
            onPlay={(idx) => { player.playSongAt(idx); setActiveTab('player'); }}
            allSongs={songs}
          />
        )}
        {activeTab === 'playlists' && (
          <PlaylistsScreen
            allSongs={songs}
            onPlayPlaylist={handlePlayPlaylist}
          />
        )}
      </View>

      {player.currentSong && activeTab !== 'player' && (
        <MiniPlayer
          song={player.currentSong}
          isPlaying={player.isPlaying}
          onTogglePlay={player.togglePlay}
          onNext={player.playNext}
          onPress={() => setActiveTab('player')}
          progress={progress}
        />
      )}
      <SafeAreaView style={styles.safeBottom} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  safeTop: { backgroundColor: COLORS.bg },
  safeBottom: { backgroundColor: COLORS.bg },
  header: { paddingTop: 8 },
  appName: {
    fontSize: 13, fontFamily: 'SpaceGrotesk_700Bold', color: COLORS.accent,
    textAlign: 'center', letterSpacing: 3, textTransform: 'uppercase', paddingBottom: 8,
  },
  tabs: { flexDirection: 'row', borderBottomWidth: 0.5, borderBottomColor: COLORS.border },
  tab: { flex: 1, paddingVertical: 9, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.accent },
  tabText: { fontSize: 11, fontFamily: 'SpaceGrotesk_400Regular', color: COLORS.textMuted },
  tabTextActive: { color: COLORS.accent, fontFamily: 'SpaceGrotesk_500Medium' },
  content: { flex: 1 },
});
