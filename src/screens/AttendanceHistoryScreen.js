import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  FlatList, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import {
  getAttendanceRecords, getUnsyncedRecords, markRecordsSynced,
} from '../storage/storage';
import { COLORS, SPACING, RADIUS } from '../assets/theme';

export default function AttendanceHistoryScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [records, setRecords] = useState([]);
  const [unsyncedCount, setUnsyncedCount] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all' | 'today' | 'unsynced'

  useFocusEffect(useCallback(() => { loadRecords(); }, []));

  const loadRecords = async () => {
    const all = await getAttendanceRecords();
    const unsynced = await getUnsyncedRecords();
    setRecords(all);
    setUnsyncedCount(unsynced.length);
  };

  const filteredRecords = records.filter(r => {
    if (filter === 'today') return new Date(r.timestamp).toDateString() === new Date().toDateString();
    if (filter === 'unsynced') return !r.synced;
    return true;
  });

  // Simulated sync — replace with real AWS API call
  const handleSync = async () => {
    const unsynced = await getUnsyncedRecords();
    if (unsynced.length === 0) {
      Alert.alert('All Synced', 'No pending records to sync.');
      return;
    }
    setSyncing(true);
    // TODO: Replace with real AWS API call
    // await fetch('https://your-aws-api.com/sync', { method: 'POST', body: JSON.stringify(unsynced) });
    await new Promise(r => setTimeout(r, 1500)); // Simulate network
    await markRecordsSynced(unsynced.map(r => r.id));
    setSyncing(false);
    loadRecords();
    Alert.alert('✅ Sync Complete', `${unsynced.length} records uploaded to server.`);
  };

  const FilterTab = ({ label, value }) => (
    <TouchableOpacity
      style={[styles.filterTab, filter === value && styles.filterTabActive]}
      onPress={() => setFilter(value)}
    >
      <Text style={[styles.filterTabText, filter === value && styles.filterTabTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Attendance History</Text>
        <TouchableOpacity
          style={[styles.syncBtn, syncing && styles.syncBtnDisabled]}
          onPress={handleSync}
          disabled={syncing}
        >
          <Text style={styles.syncBtnText}>{syncing ? '⏳' : '☁️'} Sync</Text>
        </TouchableOpacity>
      </View>

      {/* Sync banner */}
      {unsyncedCount > 0 && (
        <TouchableOpacity style={styles.syncBanner} onPress={handleSync}>
          <Text style={styles.syncBannerText}>
            📱 {unsyncedCount} records not synced — Tap to upload
          </Text>
        </TouchableOpacity>
      )}

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        <FilterTab label={`All (${records.length})`} value="all" />
        <FilterTab label="Today" value="today" />
        <FilterTab label={`Unsynced (${unsyncedCount})`} value="unsynced" />
      </View>

      <FlatList
        data={filteredRecords}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: SPACING.lg, paddingTop: SPACING.sm }}
        renderItem={({ item }) => (
          <View style={styles.record}>
            <View style={styles.dateCol}>
              <Text style={styles.dateDay}>
                {new Date(item.timestamp).toLocaleDateString('en-IN', { day: '2-digit' })}
              </Text>
              <Text style={styles.dateMon}>
                {new Date(item.timestamp).toLocaleDateString('en-IN', { month: 'short' })}
              </Text>
            </View>
            <View style={styles.recordInfo}>
              <Text style={styles.recordName}>{item.workerName}</Text>
              <Text style={styles.recordId}>{item.employeeId} • {item.shift}</Text>
              <Text style={styles.recordTime}>
                {new Date(item.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
            <View style={[styles.syncPill, item.synced ? styles.pillSynced : styles.pillLocal]}>
              <Text style={styles.pillText}>{item.synced ? '☁️ Synced' : '📱 Local'}</Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>
              {filter === 'unsynced' ? 'All records are synced!' : 'No attendance records yet.'}
            </Text>
          </View>
        }
      />
    </View>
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
  syncBtn: {
    backgroundColor: COLORS.accentGlow, borderRadius: RADIUS.md,
    paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: COLORS.accent + '44',
  },
  syncBtnDisabled: { opacity: 0.5 },
  syncBtnText: { fontSize: 13, color: COLORS.accent, fontWeight: '700' },
  syncBanner: {
    backgroundColor: 'rgba(255,184,0,0.15)', padding: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,184,0,0.3)',
    alignItems: 'center',
  },
  syncBannerText: { fontSize: 13, color: COLORS.warning, fontWeight: '600' },
  filterRow: {
    flexDirection: 'row', padding: SPACING.lg, paddingBottom: 0, gap: SPACING.sm,
  },
  filterTab: {
    flex: 1, paddingVertical: SPACING.sm, borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgCard, alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  filterTabActive: { backgroundColor: COLORS.primaryGlow, borderColor: COLORS.primary + '66' },
  filterTabText: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  filterTabTextActive: { color: COLORS.primary },
  record: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  dateCol: {
    width: 44, alignItems: 'center',
    backgroundColor: COLORS.primaryGlow, borderRadius: RADIUS.md,
    paddingVertical: 6, marginRight: SPACING.md,
    borderWidth: 1, borderColor: COLORS.primary + '33',
  },
  dateDay: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  dateMon: { fontSize: 10, color: COLORS.primary, fontWeight: '600' },
  recordInfo: { flex: 1 },
  recordName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  recordId: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  recordTime: { fontSize: 12, color: COLORS.textMuted, marginTop: 1 },
  syncPill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: RADIUS.full },
  pillSynced: { backgroundColor: COLORS.accentGlow },
  pillLocal: { backgroundColor: 'rgba(255,184,0,0.15)' },
  pillText: { fontSize: 11, color: COLORS.text, fontWeight: '600' },
  emptyBox: { alignItems: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: SPACING.md },
  emptyText: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center' },
});
