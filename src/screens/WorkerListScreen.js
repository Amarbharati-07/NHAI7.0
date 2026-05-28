import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  FlatList, TextInput, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { getWorkers, deleteWorker } from '../storage/storage';
import { COLORS, SPACING, RADIUS } from '../assets/theme';

export default function WorkerListScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [workers, setWorkers] = useState([]);
  const [search, setSearch] = useState('');

  useFocusEffect(useCallback(() => { loadWorkers(); }, []));

  const loadWorkers = async () => {
    const all = await getWorkers();
    setWorkers(all.sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt)));
  };

  const filtered = workers.filter(w =>
    w.name.toLowerCase().includes(search.toLowerCase()) ||
    w.employeeId.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (worker) => {
    Alert.alert(
      'Delete Worker',
      `Remove ${worker.name} from the system? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: async () => {
            await deleteWorker(worker.id);
            loadWorkers();
          },
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Workers ({workers.length})</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('RegisterWorker')}
        >
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or employee ID..."
          placeholderTextColor={COLORS.textMuted}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')} style={styles.clearBtn}>
            <Text style={styles.clearText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + SPACING.xl },
        ]}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.workerCard}
            onPress={() => navigation.navigate('WorkerDetail', { worker: item })}
            onLongPress={() => handleDelete(item)}
            activeOpacity={0.7}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.sub}>{item.employeeId} • {item.designation}</Text>
              <Text style={styles.shift}>{item.shift}</Text>
            </View>
            <View style={styles.rightCol}>
              <View style={[styles.faceBadge, item.faceRegistered ? styles.faceOk : styles.facePending]}>
                <Text style={styles.faceText}>
                  {item.faceRegistered ? '✅ Face' : '⚠️ No Face'}
                </Text>
              </View>
              <Text style={styles.holdHint}>Hold to delete</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>{search ? '🔍' : '👷'}</Text>
            <Text style={styles.emptyText}>
              {search ? 'No workers found' : 'No workers registered yet'}
            </Text>
            {!search && (
              <TouchableOpacity onPress={() => navigation.navigate('RegisterWorker')}>
                <Text style={styles.emptyLink}>Register first worker →</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md,
    backgroundColor: COLORS.bgCard, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { padding: 4 },
  backText: { fontSize: 17, color: COLORS.primary },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  addBtn: {
    backgroundColor: COLORS.primaryGlow, borderRadius: RADIUS.md,
    paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: COLORS.primary + '44',
  },
  addBtnText: { fontSize: 14, color: COLORS.primary, fontWeight: '700' },
  searchBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.bgCard, margin: SPACING.lg,
    marginBottom: SPACING.sm, borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md, borderWidth: 1, borderColor: COLORS.border,
  },
  searchIcon: { fontSize: 16, marginRight: SPACING.sm },
  searchInput: { flex: 1, paddingVertical: SPACING.md, color: COLORS.text, fontSize: 14 },
  clearBtn: { padding: 4 },
  clearText: { fontSize: 14, color: COLORS.textMuted },
  listContent: { padding: SPACING.lg, paddingTop: SPACING.sm },
  workerCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  avatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: COLORS.primaryGlow,
    borderWidth: 1, borderColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
    marginRight: SPACING.md,
  },
  avatarText: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  sub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  shift: { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },
  rightCol: { alignItems: 'flex-end', gap: 4 },
  faceBadge: { borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 3 },
  faceOk: { backgroundColor: COLORS.accentGlow },
  facePending: { backgroundColor: 'rgba(255,68,102,0.15)' },
  faceText: { fontSize: 11, fontWeight: '600', color: COLORS.text },
  holdHint: { fontSize: 10, color: COLORS.textMuted },
  emptyBox: { alignItems: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: SPACING.md },
  emptyText: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center' },
  emptyLink: { fontSize: 14, color: COLORS.primary, marginTop: SPACING.md, fontWeight: '600' },
});
