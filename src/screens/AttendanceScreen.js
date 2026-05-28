import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  FlatList, Alert, Animated, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useFocusEffect } from '@react-navigation/native';
import {
  getWorkers, markAttendance, hasTodayAttendance,
} from '../storage/storage';
import { COLORS, SPACING, RADIUS } from '../assets/theme';

const { width: SW } = Dimensions.get('window');
const OVAL_W = SW * 0.55;
const OVAL_H = OVAL_W * 1.25;

export default function AttendanceScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [workers, setWorkers] = useState([]);
  const [mode, setMode] = useState('camera'); // 'camera' | 'manual'
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null); // null | 'success' | 'already'
  const [selectedWorker, setSelectedWorker] = useState(null);
  const cameraRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const resultAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(useCallback(() => {
    loadWorkers();
  }, []));

  useEffect(() => {
    if (!permission?.granted) requestPermission();
  }, []);

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  const loadWorkers = async () => {
    const all = await getWorkers();
    const registered = all.filter(w => w.faceRegistered);
    setWorkers(registered);
  };

  // ── This is where AI model will plug in ──
  // Currently: simulates scan and shows worker picker
  const handleScan = async () => {
    if (scanning) return;
    setScanning(true);

    // Simulate AI processing (replace with real TFLite inference)
    await new Promise(r => setTimeout(r, 1500));

    setScanning(false);
    // Switch to manual selection — replace this with AI recognition result
    setMode('manual');
  };

  const confirmAttendance = async (worker) => {
    const alreadyMarked = await hasTodayAttendance(worker.id);
    if (alreadyMarked) {
      setScanResult('already');
      setSelectedWorker(worker);
      showResult();
      return;
    }

    const record = {
      id: `ATT_${worker.id}_${Date.now()}`,
      workerId: worker.id,
      workerName: worker.name,
      employeeId: worker.employeeId,
      shift: worker.shift,
      timestamp: new Date().toISOString(),
      synced: false,
      markedBy: 'face_recognition',
    };

    await markAttendance(record);
    setScanResult('success');
    setSelectedWorker(worker);
    showResult();
  };

  const showResult = () => {
    Animated.sequence([
      Animated.timing(resultAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.delay(2500),
      Animated.timing(resultAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => {
      setScanResult(null);
      setSelectedWorker(null);
      setMode('camera');
    });
  };

  if (!permission?.granted) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: SPACING.xl }]}>
        <Text style={{ fontSize: 50, marginBottom: 16 }}>📷</Text>
        <Text style={[styles.headerTitle, { textAlign: 'center', marginBottom: 8 }]}>Camera Required</Text>
        <TouchableOpacity style={styles.scanBtn} onPress={requestPermission}>
          <Text style={styles.scanBtnText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {mode === 'camera' ? (
        <>
          <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="front" />
          <View style={[styles.camOverlay, { paddingTop: insets.top + 12 }]}>
            {/* Header */}
            <View style={styles.topBar}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                <Text style={styles.backText}>‹ Back</Text>
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Mark Attendance</Text>
              <TouchableOpacity onPress={() => setMode('manual')} style={styles.manualBtn}>
                <Text style={styles.manualBtnText}>Manual</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.scanHint}>Position face inside the oval</Text>

            {/* Oval guide */}
            <View style={styles.ovalArea}>
              <Animated.View
                style={[
                  styles.ovalGuide,
                  { transform: [{ scale: pulseAnim }] },
                  scanning && styles.ovalScanning,
                ]}
              />
              {scanning && (
                <View style={styles.scanningBadge}>
                  <Text style={styles.scanningText}>🔍 Recognizing...</Text>
                </View>
              )}
            </View>

            {/* AI note */}
            <View style={styles.aiBadge}>
              <Text style={styles.aiBadgeText}>🤖 AI Recognition — Tap to scan</Text>
            </View>

            {/* Scan button */}
            <TouchableOpacity
              style={[styles.scanBtn, scanning && styles.scanBtnDisabled]}
              onPress={handleScan}
              disabled={scanning}
            >
              <Text style={styles.scanBtnText}>
                {scanning ? 'Scanning...' : '📸 Scan Face'}
              </Text>
            </TouchableOpacity>

            {/* Result overlay */}
            {scanResult && (
              <Animated.View
                style={[
                  styles.resultOverlay,
                  { opacity: resultAnim },
                  scanResult === 'success' ? styles.resultSuccess : styles.resultWarning,
                ]}
              >
                <Text style={styles.resultIcon}>
                  {scanResult === 'success' ? '✅' : '⚠️'}
                </Text>
                <Text style={styles.resultName}>{selectedWorker?.name}</Text>
                <Text style={styles.resultMsg}>
                  {scanResult === 'success' ? 'Attendance Marked!' : 'Already Marked Today'}
                </Text>
              </Animated.View>
            )}
          </View>
        </>
      ) : (
        /* Manual / AI-result selection */
        <View style={styles.container}>
          <View style={[styles.manualHeader, { paddingTop: insets.top + 12 }]}>
            <TouchableOpacity onPress={() => setMode('camera')} style={styles.backBtn}>
              <Text style={styles.backText}>‹ Camera</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Select Worker</Text>
            <View style={{ width: 70 }} />
          </View>

          <Text style={styles.manualHint}>
            {workers.length === 0
              ? 'No registered workers found'
              : 'Tap worker to mark attendance'}
          </Text>

          <FlatList
            data={workers}
            keyExtractor={item => item.id}
            contentContainerStyle={{ padding: SPACING.lg }}
            renderItem={({ item }) => <WorkerAttendanceCard worker={item} onPress={() => confirmAttendance(item)} />}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Text style={styles.emptyIcon}>👤</Text>
                <Text style={styles.emptyText}>No workers with face registration found.</Text>
                <TouchableOpacity onPress={() => navigation.navigate('RegisterWorker')}>
                  <Text style={styles.emptyLink}>Register a worker →</Text>
                </TouchableOpacity>
              </View>
            }
          />
        </View>
      )}
    </View>
  );
}

function WorkerAttendanceCard({ worker, onPress }) {
  const [markedToday, setMarkedToday] = useState(false);
  useEffect(() => {
    hasTodayAttendance(worker.id).then(setMarkedToday);
  }, []);

  return (
    <TouchableOpacity
      style={[styles.workerCard, markedToday && styles.workerCardDone]}
      onPress={onPress}
      disabled={markedToday}
      activeOpacity={0.7}
    >
      <View style={styles.avatarCircle}>
        <Text style={styles.avatarText}>{worker.name.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.workerInfo}>
        <Text style={styles.workerName}>{worker.name}</Text>
        <Text style={styles.workerId}>{worker.employeeId} • {worker.shift}</Text>
        <Text style={styles.workerDesig}>{worker.designation}</Text>
      </View>
      <View style={[styles.statusBadge, markedToday ? styles.badgeDone : styles.badgePending]}>
        <Text style={styles.badgeText}>{markedToday ? '✅ Done' : 'Mark'}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  camOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center', paddingBottom: 40,
  },
  topBar: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', width: '100%',
    paddingHorizontal: SPACING.lg, marginBottom: SPACING.sm,
  },
  backBtn: { padding: 6 },
  backText: { fontSize: 16, color: COLORS.primary },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  manualBtn: {
    padding: 6, backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: RADIUS.md, paddingHorizontal: 12,
  },
  manualBtnText: { fontSize: 13, color: '#fff' },
  scanHint: { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginBottom: SPACING.md },
  ovalArea: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    maxHeight: OVAL_H + 40,
  },
  ovalGuide: {
    width: OVAL_W, height: OVAL_H,
    borderRadius: OVAL_W / 1.5,
    borderWidth: 2.5, borderColor: COLORS.primary,
  },
  ovalScanning: { borderColor: COLORS.accent },
  scanningBadge: {
    position: 'absolute',
    backgroundColor: 'rgba(0,212,170,0.2)',
    borderRadius: RADIUS.full,
    paddingHorizontal: 16, paddingVertical: 8,
    borderWidth: 1, borderColor: COLORS.accent,
  },
  scanningText: { fontSize: 14, color: COLORS.accent, fontWeight: '600' },
  aiBadge: {
    backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: RADIUS.full,
    paddingHorizontal: 14, paddingVertical: 6,
    marginBottom: SPACING.lg,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  aiBadgeText: { fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  scanBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.xxl, paddingVertical: SPACING.md + 2,
  },
  scanBtnDisabled: { opacity: 0.5 },
  scanBtnText: { fontSize: 17, fontWeight: '700', color: '#fff' },
  resultOverlay: {
    position: 'absolute', bottom: 120,
    borderRadius: RADIUS.xl, paddingHorizontal: 32, paddingVertical: 20,
    alignItems: 'center',
  },
  resultSuccess: { backgroundColor: 'rgba(0,212,170,0.9)' },
  resultWarning: { backgroundColor: 'rgba(255,184,0,0.9)' },
  resultIcon: { fontSize: 36, marginBottom: 4 },
  resultName: { fontSize: 18, fontWeight: '800', color: '#fff' },
  resultMsg: { fontSize: 14, color: 'rgba(255,255,255,0.9)', marginTop: 2 },
  manualHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md,
    backgroundColor: COLORS.bgCard, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  manualHint: {
    fontSize: 13, color: COLORS.textSecondary,
    paddingHorizontal: SPACING.lg, paddingTop: SPACING.md,
  },
  workerCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  workerCardDone: { opacity: 0.5 },
  avatarCircle: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.primaryGlow, borderWidth: 1, borderColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center', marginRight: SPACING.md,
  },
  avatarText: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  workerInfo: { flex: 1 },
  workerName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  workerId: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  workerDesig: { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },
  statusBadge: {
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  badgeDone: { backgroundColor: COLORS.accentGlow },
  badgePending: { backgroundColor: COLORS.primaryGlow },
  badgeText: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  emptyBox: { alignItems: 'center', paddingTop: 60 },
  emptyIcon: { fontSize: 48, marginBottom: SPACING.md },
  emptyText: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center' },
  emptyLink: { fontSize: 14, color: COLORS.primary, marginTop: SPACING.md, fontWeight: '600' },
});
