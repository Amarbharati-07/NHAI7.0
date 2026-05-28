import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getWorkerAttendance, deleteWorker } from '../storage/storage';
import { COLORS, SPACING, RADIUS, FACE_ANGLES } from '../assets/theme';

export default function WorkerDetailScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { worker } = route.params;
  const [attendance, setAttendance] = useState([]);

  useEffect(() => {
    getWorkerAttendance(worker.id).then(setAttendance);
  }, []);

  const handleDelete = () => {
    Alert.alert('Delete Worker', `Remove ${worker.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await deleteWorker(worker.id);
          navigation.goBack();
        },
      },
    ]);
  };

  const InfoRow = ({ label, value }) => (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={2}>{value || '—'}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Fixed header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Worker Profile</Text>
        <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
      </View>

      {/* Scrollable content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 120 }]}
      >
        <View style={styles.profileCard}>
          <View style={styles.bigAvatar}>
            <Text style={styles.bigAvatarText}>{worker.name.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.profileName}>{worker.name}</Text>
          <Text style={styles.profileId}>{worker.employeeId}</Text>
          <View style={[styles.faceBadge, worker.faceRegistered ? styles.faceOk : styles.facePending]}>
            <Text style={styles.faceText}>
              {worker.faceRegistered
                ? `✅ Face Registered (${worker.faceImages?.length || 0} angles)`
                : '⚠️ Face Not Registered'}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Details</Text>
          <InfoRow label="Designation" value={worker.designation} />
          <InfoRow label="Shift" value={worker.shift} />
          <InfoRow label="Phone" value={worker.phone || 'Not provided'} />
          <InfoRow
            label="Registered"
            value={worker.registeredAt
              ? new Date(worker.registeredAt).toLocaleDateString('en-IN')
              : '—'}
          />
        </View>

        {worker.faceRegistered && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Face Capture Status</Text>
            <View style={styles.anglesGrid}>
              {FACE_ANGLES.map((angle, i) => {
                const captured = worker.faceImages?.some(img => img.angleId === angle.id);
                return (
                  <View key={i} style={[styles.angleChip, captured ? styles.angleOk : styles.angleMissing]}>
                    <Text style={styles.angleEmoji}>{angle.emoji}</Text>
                    <Text style={styles.angleLabel}>{angle.label}</Text>
                    <Text style={styles.angleTick}>{captured ? '✓' : '✗'}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        <TouchableOpacity
          style={styles.reregBtn}
          onPress={() => navigation.navigate('FaceCapture', { worker, mode: 'register' })}
          activeOpacity={0.8}
        >
          <Text style={styles.reregBtnText}>
            {worker.faceRegistered ? '🔄 Re-register Face' : '📷 Register Face'}
          </Text>
        </TouchableOpacity>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Attendance ({attendance.length} records)</Text>
          {attendance.length === 0 ? (
            <Text style={styles.noAtt}>No attendance records yet</Text>
          ) : (
            attendance.slice(0, 15).map((r, i) => (
              <View key={i} style={styles.attRow}>
                <View style={styles.attDot} />
                <View style={styles.attInfo}>
                  <Text style={styles.attDate}>
                    {new Date(r.timestamp).toLocaleDateString('en-IN', {
                      weekday: 'short', day: '2-digit', month: 'short',
                    })}
                  </Text>
                  <Text style={styles.attTime}>
                    {new Date(r.timestamp).toLocaleTimeString('en-IN', {
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </Text>
                </View>
                <View style={[styles.syncBadge, r.synced ? styles.syncOk : styles.syncPending]}>
                  <Text style={styles.syncText}>{r.synced ? '☁️ Synced' : '📱 Local'}</Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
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
  deleteBtn: { padding: 4 },
  deleteText: { fontSize: 14, color: COLORS.error },
  scrollContent: { paddingHorizontal: 0 },
  profileCard: {
    alignItems: 'center', padding: SPACING.xl,
    backgroundColor: COLORS.bgCard, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  bigAvatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: COLORS.primaryGlow, borderWidth: 2, borderColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.md,
  },
  bigAvatarText: { fontSize: 32, fontWeight: '800', color: COLORS.primary },
  profileName: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  profileId: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4, marginBottom: SPACING.md },
  faceBadge: { borderRadius: RADIUS.full, paddingHorizontal: 14, paddingVertical: 6 },
  faceOk: { backgroundColor: COLORS.accentGlow },
  facePending: { backgroundColor: 'rgba(255,68,102,0.15)' },
  faceText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  card: {
    backgroundColor: COLORS.bgCard, margin: SPACING.lg, marginBottom: 0,
    borderRadius: RADIUS.lg, padding: SPACING.lg,
    borderWidth: 1, borderColor: COLORS.border,
  },
  cardTitle: {
    fontSize: 13, fontWeight: '700', color: COLORS.textSecondary,
    marginBottom: SPACING.md, textTransform: 'uppercase', letterSpacing: 1,
  },
  infoRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  infoLabel: { fontSize: 14, color: COLORS.textSecondary, flexShrink: 0, marginRight: 8 },
  infoValue: { fontSize: 14, color: COLORS.text, fontWeight: '600', flex: 1, textAlign: 'right' },
  anglesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  angleChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: RADIUS.md, borderWidth: 1,
  },
  angleOk: { backgroundColor: COLORS.accentGlow, borderColor: COLORS.accent + '44' },
  angleMissing: { backgroundColor: 'rgba(255,68,102,0.1)', borderColor: 'rgba(255,68,102,0.3)' },
  angleEmoji: { fontSize: 12 },
  angleLabel: { fontSize: 11, color: COLORS.text },
  angleTick: { fontSize: 11, fontWeight: '700', color: COLORS.text },
  reregBtn: {
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
    margin: SPACING.lg, marginBottom: 0, padding: SPACING.md,
    alignItems: 'center', borderWidth: 1, borderColor: COLORS.primary + '44',
  },
  reregBtnText: { fontSize: 15, color: COLORS.primary, fontWeight: '600' },
  noAtt: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', paddingVertical: SPACING.lg },
  attRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  attDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: COLORS.accent, marginRight: SPACING.md,
  },
  attInfo: { flex: 1 },
  attDate: { fontSize: 14, color: COLORS.text, fontWeight: '600' },
  attTime: { fontSize: 12, color: COLORS.textSecondary },
  syncBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full },
  syncOk: { backgroundColor: COLORS.accentGlow },
  syncPending: { backgroundColor: COLORS.primaryGlow },
  syncText: { fontSize: 11, color: COLORS.text },
});
