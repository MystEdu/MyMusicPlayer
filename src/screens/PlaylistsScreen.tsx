import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, FlatList,
  TextInput, Alert, Modal, ScrollView,
} from 'react-native';
import { COLORS } from '../utils/theme';
import { ArtworkView } from '../components/ArtworkView';
import { usePlaylists, Playlist } from '../hooks/usePlaylists';
import { Song } from '../utils/types';

interface Props {
  allSongs: Song[];
  onPlayPlaylist: (songs: Song[]) => void;
}

export function PlaylistsScreen({ allSongs, onPlayPlaylist }: Props) {
  const { playlists, createPlaylist, deletePlaylist, renamePlaylist, addSongToPlaylist, removeSongFromPlaylist } = usePlaylists();
  const [view, setView] = useState<'list' | 'detail' | 'addSongs'>('list');
  const [selectedPl, setSelectedPl] = useState<Playlist | null>(null);
  const [newName, setNewName] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [searchAdd, setSearchAdd] = useState('');

  const currentPl = playlists.find(p => p.id === selectedPl?.id) ?? null;
  const plSongs = currentPl ? currentPl.songIds.map(id => allSongs.find(s => s.id === id)).filter(Boolean) as Song[] : [];

  function handleCreate() {
    if (!newName.trim()) return;
    createPlaylist(newName);
    setNewName('');
    setShowCreate(false);
  }

  function handleDeletePl(pl: Playlist) {
    Alert.alert('Delete playlist', `Delete "${pl.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { deletePlaylist(pl.id); setView('list'); } },
    ]);
  }

  const songsToAdd = allSongs.filter(s => {
    if (!currentPl) return false;
    const q = searchAdd.toLowerCase();
    const notIn = !currentPl.songIds.includes(s.id);
    if (!q) return notIn;
    return notIn && (s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q));
  });

  // ---- LIST VIEW ----
  if (view === 'list') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{playlists.length} playlist{playlists.length !== 1 ? 's' : ''}</Text>
          <TouchableOpacity style={styles.createBtn} onPress={() => setShowCreate(true)}>
            <Text style={styles.createBtnText}>+ New playlist</Text>
          </TouchableOpacity>
        </View>

        {playlists.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🎶</Text>
            <Text style={styles.emptyTitle}>No playlists yet</Text>
            <Text style={styles.emptySub}>Create one to organize your music</Text>
          </View>
        ) : (
          <FlatList
            data={playlists}
            keyExtractor={p => p.id}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => {
              const first = allSongs.find(s => s.id === item.songIds[0]) ?? null;
              return (
                <TouchableOpacity style={styles.plRow} onPress={() => { setSelectedPl(item); setView('detail'); }} activeOpacity={0.7}>
                  <ArtworkView song={first} size={52} borderRadius={10} />
                  <View style={styles.plInfo}>
                    <Text style={styles.plName}>{item.name}</Text>
                    <Text style={styles.plCount}>{item.songIds.length} song{item.songIds.length !== 1 ? 's' : ''}</Text>
                  </View>
                  <TouchableOpacity onPress={() => handleDeletePl(item)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Text style={styles.deleteIcon}>✕</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              );
            }}
            ItemSeparatorComponent={() => <View style={{ height: 0.5, backgroundColor: COLORS.border }} />}
          />
        )}

        {/* Create modal */}
        <Modal visible={showCreate} transparent animationType="fade">
          <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowCreate(false)}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>New playlist</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Playlist name…"
                placeholderTextColor={COLORS.textMuted}
                value={newName}
                onChangeText={setNewName}
                autoFocus
                onSubmitEditing={handleCreate}
              />
              <TouchableOpacity style={styles.modalBtn} onPress={handleCreate}>
                <Text style={styles.modalBtnText}>Create</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>
      </View>
    );
  }

  // ---- DETAIL VIEW ----
  if (view === 'detail' && currentPl) {
    return (
      <View style={styles.container}>
        <View style={styles.detailHeader}>
          <TouchableOpacity onPress={() => setView('list')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Text style={styles.backBtn}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.plDetailName} numberOfLines={1}>{currentPl.name}</Text>
          <View style={{ width: 50 }} />
        </View>

        {plSongs.length > 0 && (
          <TouchableOpacity style={styles.playAllBtn} onPress={() => onPlayPlaylist(plSongs)}>
            <Text style={styles.playAllText}>▶  Play all ({plSongs.length})</Text>
          </TouchableOpacity>
        )}

        <FlatList
          data={plSongs}
          keyExtractor={s => s.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptySub}>No songs yet. Add some below!</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.plRow}>
              <ArtworkView song={item} size={40} borderRadius={8} />
              <View style={styles.plInfo}>
                <Text style={styles.rowTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.rowArtist}>{item.artist}</Text>
              </View>
              <TouchableOpacity onPress={() => removeSongFromPlaylist(currentPl.id, item.id)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Text style={styles.deleteIcon}>✕</Text>
              </TouchableOpacity>
            </View>
          )}
          ItemSeparatorComponent={() => <View style={{ height: 0.5, backgroundColor: COLORS.border }} />}
          ListFooterComponent={
            <TouchableOpacity style={styles.addSongsBtn} onPress={() => setView('addSongs')}>
              <Text style={styles.addSongsText}>+ Add songs</Text>
            </TouchableOpacity>
          }
        />
      </View>
    );
  }

  // ---- ADD SONGS VIEW ----
  if (view === 'addSongs' && currentPl) {
    return (
      <View style={styles.container}>
        <View style={styles.detailHeader}>
          <TouchableOpacity onPress={() => setView('detail')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Text style={styles.backBtn}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.plDetailName}>Add songs</Text>
          <View style={{ width: 50 }} />
        </View>
        <View style={styles.searchWrap}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search…"
            placeholderTextColor={COLORS.textMuted}
            value={searchAdd}
            onChangeText={setSearchAdd}
          />
        </View>
        <FlatList
          data={songsToAdd}
          keyExtractor={s => s.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.plRow} onPress={() => addSongToPlaylist(currentPl.id, item.id)} activeOpacity={0.7}>
              <ArtworkView song={item} size={40} borderRadius={8} />
              <View style={styles.plInfo}>
                <Text style={styles.rowTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.rowArtist}>{item.artist}</Text>
              </View>
              <Text style={styles.addIcon}>+</Text>
            </TouchableOpacity>
          )}
          ItemSeparatorComponent={() => <View style={{ height: 0.5, backgroundColor: COLORS.border }} />}
        />
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  headerTitle: { fontSize: 13, color: COLORS.textMuted, fontFamily: 'SpaceGrotesk_400Regular' },
  createBtn: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 16, borderWidth: 0.5, borderColor: COLORS.accentBorder, backgroundColor: COLORS.accentDim },
  createBtnText: { fontSize: 13, color: COLORS.accent, fontFamily: 'SpaceGrotesk_500Medium' },
  list: { paddingHorizontal: 16, paddingBottom: 120 },
  plRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 4 },
  plInfo: { flex: 1, minWidth: 0 },
  plName: { fontSize: 15, fontFamily: 'SpaceGrotesk_500Medium', color: COLORS.textPrimary },
  plCount: { fontSize: 12, fontFamily: 'SpaceGrotesk_400Regular', color: COLORS.textMuted, marginTop: 2 },
  deleteIcon: { fontSize: 14, color: COLORS.textMuted, padding: 4 },
  addIcon: { fontSize: 20, color: COLORS.accent, padding: 4 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, gap: 10 },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { fontSize: 18, color: COLORS.textPrimary, fontFamily: 'SpaceGrotesk_600SemiBold' },
  emptySub: { fontSize: 14, color: COLORS.textMuted, fontFamily: 'SpaceGrotesk_400Regular', textAlign: 'center' },
  detailHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  backBtn: { fontSize: 14, color: COLORS.accent, fontFamily: 'SpaceGrotesk_500Medium', width: 50 },
  plDetailName: { fontSize: 15, color: COLORS.textPrimary, fontFamily: 'SpaceGrotesk_600SemiBold', flex: 1, textAlign: 'center' },
  playAllBtn: { marginHorizontal: 16, marginBottom: 12, paddingVertical: 10, borderRadius: 12, backgroundColor: COLORS.accentDim, borderWidth: 0.5, borderColor: COLORS.accentBorder, alignItems: 'center' },
  playAllText: { color: COLORS.accent, fontFamily: 'SpaceGrotesk_600SemiBold', fontSize: 14 },
  rowTitle: { fontSize: 14, fontFamily: 'SpaceGrotesk_500Medium', color: COLORS.textPrimary },
  rowArtist: { fontSize: 12, fontFamily: 'SpaceGrotesk_400Regular', color: COLORS.textMuted, marginTop: 2 },
  addSongsBtn: { marginTop: 16, paddingVertical: 12, borderRadius: 12, borderWidth: 0.5, borderColor: COLORS.border, alignItems: 'center' },
  addSongsText: { color: COLORS.textSecondary, fontFamily: 'SpaceGrotesk_500Medium', fontSize: 14 },
  searchWrap: { paddingHorizontal: 16, paddingBottom: 8 },
  searchInput: { backgroundColor: COLORS.bgCard, color: COLORS.textPrimary, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15, fontFamily: 'SpaceGrotesk_400Regular', borderWidth: 0.5, borderColor: COLORS.border },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center' },
  modalCard: { backgroundColor: COLORS.bgElevated, borderRadius: 20, padding: 24, width: '82%', gap: 16, borderWidth: 0.5, borderColor: COLORS.border },
  modalTitle: { fontSize: 18, color: COLORS.textPrimary, fontFamily: 'SpaceGrotesk_600SemiBold', textAlign: 'center' },
  modalInput: { backgroundColor: COLORS.bgCard, color: COLORS.textPrimary, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15, fontFamily: 'SpaceGrotesk_400Regular', borderWidth: 0.5, borderColor: COLORS.border },
  modalBtn: { backgroundColor: COLORS.accent, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  modalBtnText: { color: COLORS.white, fontFamily: 'SpaceGrotesk_600SemiBold', fontSize: 15 },
});
