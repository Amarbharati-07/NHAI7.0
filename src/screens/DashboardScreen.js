import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, Alert,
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

  useFocusEffect(
    useCallback(() => {
      loadData();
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
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout', style: 'destructive',
        onPress: async () => {
          await clearSupervisorSession();
          navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
        },
      },
    ]);
  };

  const StatCard = ({ value, label, color, icon }) => (
    <View style={[styles.statCard, { borderColor: color + '33' }]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  const MenuButton = ({ icon, title, subtitle, color, onPress }) => (
    <TouchableOpacity style={styles.menuBtn} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.menuIcon, { backgroundColor: color + '22', borderColor: color + '44' }]}>
        <Text style={styles.menuIconText}>{icon}</Text>
      </View>
      <View style={styles.menuText}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuSub}>{subtitle}</Text>
      </View>
      <Text style={styles.menuArrow}>›</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View>
          <Text style={styles.greeting}>Welcome back 👋</Text>
          <Text style={styles.name}>{supervisor?.name || 'Supervisor'}</Text>
          <View style={styles.tollBadge}>
            <Text style={styles.tollBadgeText}>🛣️ {supervisor?.toll}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard value={stats.total} label="Total Workers" color={COLORS.primary} icon="👷" />
          <StatCard value={stats.registered} label="Face Registered" color={COLORS.accent} icon="✅" />
          <StatCard value={stats.todayPresent} label="Present Today" color={COLORS.warning} icon="📅" />
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>

        <MenuButton
          icon="📷"
          title="Mark Attendance"
          subtitle="Scan face to mark present"
          color={COLORS.primary}
          onPress={() => navigation.navigate('Attendance')}
        />
        <MenuButton
          icon="👤"
          title="Register New Worker"
          subtitle="Add worker with face scan"
          color={COLORS.accent}
          onPress={() => navigation.navigate('RegisterWorker')}
        />
        <MenuButton
          icon="👥"
          title="Worker List"
          subtitle={`${stats.total} workers registered`}
          color={COLORS.warning}
          onPress={() => navigation.navigate('WorkerList')}
        />
        <MenuButton
          icon="📋"
          title="Attendance History"
          subtitle="View all attendance records"
          color="#AA88FF"
          onPress={() => navigation.navigate('AttendanceHistory')}
        />

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    padding: SPACING.lg,
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  greeting: { fontSize: 13, color: COLORS.textSecondary },
  name: { fontSize: 22, fontWeight: '800', color: COLORS.text, marginTop: 2 },
  tollBadge: {
    marginTop: 6, backgroundColor: COLORS.primaryGlow,
    borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4,
    borderWidth: 1, borderColor: COLORS.primary + '44', alignSelf: 'flex-start',
  },
  tollBadgeText: { fontSize: 11, color: COLORS.primary, fontWeight: '600' },
  logoutBtn: {
    padding: SPACING.sm, backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border,
  },
  logoutText: { fontSize: 13, color: COLORS.textSecondary },
  scroll: { flex: 1, padding: SPACING.lg },
  statsRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.xl },
  statCard: {
    flex: 1, backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
    padding: SPACING.md, alignItems: 'center', borderWidth: 1,
  },
  statIcon: { fontSize: 20, marginBottom: 4 },
  statValue: { fontSize: 24, fontWeight: '800' },
  statLabel: { fontSize: 10, color: COLORS.textSecondary, textAlign: 'center', marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md },
  menuBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  menuIcon: {
    width: 48, height: 48, borderRadius: RADIUS.md,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, marginRight: SPACING.md,
  },
  menuIconText: { fontSize: 22 },
  menuText: { flex: 1 },
  menuTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  menuSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  menuArrow: { fontSize: 24, color: COLORS.textMuted },
});
