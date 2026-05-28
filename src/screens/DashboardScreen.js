import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import {
  getSupervisorSession, getWorkers,
  getTodayAttendance, clearSupervisorSession,
} from '../storage/storage';
import { COLORS, SPACING, RADIUS } from '../assets/theme';

export default function DashboardScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [supervisor, setSupervisor] = useState(null);
  const [stats, setStats] = useState({ total: 0, todayPresent: 0, registered: 0 });
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(
    useCallback(() => {
      loadData();
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: false }).start();
    }, [])
  );

  const loadData = async () => {
    const sup = await getSupervisorSession();
    const workers = await getWorkers();
    const todayAtt = await getTodayAttendance();
    const uniqueToday = [...new Set(todayAtt.map(r => r.workerId))];
    setSupervisor(sup);
    setStats({
      total: workers.length,
      todayPresent: uniqueToday.length,
      registered: workers.filter(w => w.faceRegistered).length,
    });
  };

  const handleLogout = async () => {
    await clearSupervisorSession();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long',
  });

  const attendanceRate = stats.registered > 0
    ? Math.round((stats.todayPresent / stats.registered) * 100)
    : 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 120 }]}
      showsVerticalScrollIndicator={false}
      scrollEventThrottle={16}
    >
      {/* ── Hero ── */}
      <View style={styles.hero}>
        {/* Top row */}
        <View style={styles.heroTop}>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText} numberOfLines={1}>🛣️ {supervisor?.toll || 'Toll Plaza'}</Text>
          </View>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
            <Text style={styles.logoutText}>⏻ Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Greeting */}
        <Animated.View style={{ opacity: fadeAnim }}>
          <Text style={styles.heroGreeting}>Welcome back 👋</Text>
          <Text style={styles.heroName} numberOfLines={1}>{supervisor?.name || 'Supervisor'}</Text>
          <Text style={styles.heroDate}>{today}</Text>
        </Animated.View>

        {/* Attendance rate */}
        <View style={styles.ratePill}>
          <View style={styles.rateBarBg}>
            <View style={[styles.rateBarFill, { width: `${attendanceRate}%` }]} />
          </View>
          <Text style={styles.rateText}>
            Today's Attendance: <Text style={styles.rateNum}>{attendanceRate}%</Text>
          </Text>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatCard value={stats.total} label="Workers" icon="👷" />
          <StatCard value={stats.registered} label="Face ID" icon="🤖" />
          <StatCard value={stats.todayPresent} label="Present" icon="✅" />
        </View>
      </View>

      {/* ── Actions ── */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>

      <ActionCard
        icon="📷"
        title="Mark Attendance"
        subtitle="Scan face to mark present"
        color={COLORS.primary}
        onPress={() => navigation.navigate('Attendance')}
      />
      <ActionCard
        icon="👤"
        title="Register New Worker"
        subtitle="Add worker with face scan"
        color={COLORS.accent}
        onPress={() => navigation.navigate('RegisterWorker')}
      />
      <ActionCard
        icon="👥"
        title="Worker List"
        subtitle={`${stats.total} worker${stats.total !== 1 ? 's' : ''} registered`}
        color={COLORS.warning}
        onPress={() => navigation.navigate('WorkerList')}
      />
      <ActionCard
        icon="📋"
        title="Attendance History"
        subtitle="View & sync all records"
        color="#8B5CF6"
        onPress={() => navigation.navigate('AttendanceHistory')}
      />
    </ScrollView>
  );
}

function StatCard({ value, label, icon }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ActionCard({ icon, title, subtitle, color, onPress }) {
  return (
    <TouchableOpacity style={styles.actionCard} onPress={onPress} activeOpacity={0.75}>
      <View style={[styles.actionIconWrap, { backgroundColor: color + '18', borderColor: color + '33' }]}>
        <Text style={styles.actionIcon}>{icon}</Text>
      </View>
      <View style={styles.actionText}>
        <Text style={styles.actionTitle} numberOfLines={1}>{title}</Text>
        <Text style={styles.actionSub} numberOfLines={1}>{subtitle}</Text>
      </View>
      <View style={[styles.actionArrowWrap, { backgroundColor: color + '18' }]}>
        <Text style={[styles.actionArrow, { color }]}>›</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingHorizontal: SPACING.lg },

  /* Hero */
  hero: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  heroTop: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: SPACING.sm,
  },
  heroBadge: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
    marginRight: SPACING.sm,
  },
  heroBadgeText: { fontSize: 11, color: '#fff', fontWeight: '600' },
  logoutBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
  },
  logoutText: { fontSize: 13, color: '#fff', fontWeight: '700' },
  heroGreeting: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginBottom: 1 },
  heroName: { fontSize: 24, fontWeight: '900', color: '#fff' },
  heroDate: { fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 2, marginBottom: SPACING.sm },

  ratePill: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: RADIUS.md, padding: SPACING.sm,
    marginBottom: SPACING.sm,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  rateBarBg: {
    height: 4, backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: RADIUS.full, marginBottom: 5, overflow: 'hidden',
  },
  rateBarFill: { height: 4, backgroundColor: '#fff', borderRadius: RADIUS.full },
  rateText: { fontSize: 11, color: 'rgba(255,255,255,0.75)', textAlign: 'center' },
  rateNum: { fontWeight: '800', color: '#fff' },

  statsRow: { flexDirection: 'row', gap: SPACING.sm },
  statCard: {
    flex: 1, alignItems: 'center', paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  statIcon: { fontSize: 16, marginBottom: 1 },
  statValue: { fontSize: 20, fontWeight: '900', color: '#fff' },
  statLabel: { fontSize: 10, color: 'rgba(255,255,255,0.75)', fontWeight: '600' },

  /* Actions */
  sectionTitle: {
    fontSize: 15, fontWeight: '800', color: COLORS.text,
    marginBottom: SPACING.sm, letterSpacing: 0.3,
  },
  actionCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.border,
    elevation: 1,
  },
  actionIconWrap: {
    width: 46, height: 46, borderRadius: RADIUS.md,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, marginRight: SPACING.md, flexShrink: 0,
  },
  actionIcon: { fontSize: 22 },
  actionText: { flex: 1, marginRight: SPACING.sm },
  actionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  actionSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  actionArrowWrap: {
    width: 30, height: 30, borderRadius: RADIUS.md,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  actionArrow: { fontSize: 22, fontWeight: '700', lineHeight: 28 },
});
