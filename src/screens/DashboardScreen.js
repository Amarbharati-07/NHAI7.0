import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, Animated, Dimensions, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import {
  getSupervisorSession, getWorkers,
  getTodayAttendance, clearSupervisorSession,
} from '../storage/storage';
import { COLORS, SPACING, RADIUS } from '../assets/theme';

const { width } = Dimensions.get('window');

export default function DashboardScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [supervisor, setSupervisor] = useState(null);
  const [stats, setStats] = useState({ total: 0, todayPresent: 0, registered: 0 });
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useFocusEffect(
    useCallback(() => {
      loadData();
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: false }),
        Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: false }),
      ]).start();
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

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await clearSupervisorSession();
            navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
          },
        },
      ],
      { cancelable: true }
    );
  };

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long',
  });

  const attendanceRate = stats.registered > 0
    ? Math.round((stats.todayPresent / stats.registered) * 100)
    : 0;

  return (
    <View style={styles.container}>
      {/* ── Hero Header (splash-screen style) ── */}
      <View style={[styles.hero, { paddingTop: insets.top + 20 }]}>
        {/* Top row */}
        <View style={styles.heroTop}>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>🛣️ {supervisor?.toll || 'Toll Plaza'}</Text>
          </View>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
            <Text style={styles.logoutIcon}>⏻</Text>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Greeting */}
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          <Text style={styles.heroGreeting}>Welcome back 👋</Text>
          <Text style={styles.heroName}>{supervisor?.name || 'Supervisor'}</Text>
          <Text style={styles.heroDate}>{today}</Text>
        </Animated.View>

        {/* Attendance rate pill */}
        <Animated.View style={[styles.ratePill, { opacity: fadeAnim }]}>
          <View style={styles.rateBarBg}>
            <View style={[styles.rateBarFill, { width: `${attendanceRate}%` }]} />
          </View>
          <Text style={styles.rateText}>
            Today's Attendance: <Text style={styles.rateNum}>{attendanceRate}%</Text>
          </Text>
        </Animated.View>

        {/* Stat cards inside hero */}
        <View style={styles.statsRow}>
          <StatCard value={stats.total} label="Workers" icon="👷" light />
          <StatCard value={stats.registered} label="Face ID" icon="🤖" light />
          <StatCard value={stats.todayPresent} label="Present" icon="✅" light />
        </View>
      </View>

      {/* ── Scrollable Actions ── */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: insets.bottom + SPACING.xl }}
      >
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
    </View>
  );
}

function StatCard({ value, label, icon, light }) {
  return (
    <View style={[styles.statCard, light && styles.statCardLight]}>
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
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionSub}>{subtitle}</Text>
      </View>
      <View style={[styles.actionArrowWrap, { backgroundColor: color + '18' }]}>
        <Text style={[styles.actionArrow, { color }]}>›</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },

  /* ── Hero ── */
  hero: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  heroTop: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: SPACING.md,
  },
  heroBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: RADIUS.full, paddingHorizontal: 12, paddingVertical: 5,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
  },
  heroBadgeText: { fontSize: 12, color: '#fff', fontWeight: '600' },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 7,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
  },
  logoutIcon: { fontSize: 13, color: '#fff' },
  logoutText: { fontSize: 13, color: '#fff', fontWeight: '700' },
  heroGreeting: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginBottom: 2 },
  heroName: { fontSize: 28, fontWeight: '900', color: '#fff', letterSpacing: 0.3 },
  heroDate: { fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 3, marginBottom: SPACING.md },

  ratePill: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: RADIUS.md, padding: SPACING.sm,
    marginBottom: SPACING.md,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  rateBarBg: {
    height: 5, backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: RADIUS.full, marginBottom: 6, overflow: 'hidden',
  },
  rateBarFill: {
    height: 5, backgroundColor: '#fff', borderRadius: RADIUS.full,
  },
  rateText: { fontSize: 11, color: 'rgba(255,255,255,0.75)', textAlign: 'center' },
  rateNum: { fontWeight: '800', color: '#fff' },

  statsRow: {
    flexDirection: 'row', gap: SPACING.sm,
  },
  statCard: {
    flex: 1, alignItems: 'center', padding: SPACING.sm,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  statCardLight: {
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  statIcon: { fontSize: 18, marginBottom: 2 },
  statValue: { fontSize: 22, fontWeight: '900', color: '#fff' },
  statLabel: { fontSize: 10, color: 'rgba(255,255,255,0.75)', marginTop: 1, fontWeight: '600' },

  /* ── Scroll / Actions ── */
  scroll: { flex: 1, paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg },
  sectionTitle: {
    fontSize: 15, fontWeight: '800', color: COLORS.text,
    marginBottom: SPACING.md, letterSpacing: 0.3,
  },
  actionCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  actionIconWrap: {
    width: 52, height: 52, borderRadius: RADIUS.md,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, marginRight: SPACING.md,
  },
  actionIcon: { fontSize: 24 },
  actionText: { flex: 1 },
  actionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  actionSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  actionArrowWrap: {
    width: 32, height: 32, borderRadius: RADIUS.md,
    alignItems: 'center', justifyContent: 'center',
  },
  actionArrow: { fontSize: 22, fontWeight: '700', lineHeight: 28 },
});
