import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
  Alert, ActivityIndicator, ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { saveSupervisorSession, saveTollInfo } from '../storage/storage';
import { COLORS, SPACING, RADIUS } from '../assets/theme';

const DEMO_ACCOUNTS = [
  { id: 'SUP001', name: 'Rajesh Kumar', pin: '1234', toll: 'NH-44 Nagpur Toll Plaza', state: 'Maharashtra', tollId: 'MH_NH44_001' },
  { id: 'SUP002', name: 'Suresh Sharma', pin: '5678', toll: 'NH-48 Pune Toll Plaza', state: 'Maharashtra', tollId: 'MH_NH48_002' },
  { id: 'SUP003', name: 'Amit Singh', pin: '9999', toll: 'NH-19 Agra Toll Plaza', state: 'Uttar Pradesh', tollId: 'UP_NH19_003' },
];

export default function LoginScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [supervisorId, setSupervisorId] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!supervisorId.trim() || !pin.trim()) {
      Alert.alert('Error', 'Please enter Supervisor ID and PIN');
      return;
    }
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    const account = DEMO_ACCOUNTS.find(
      a => a.id === supervisorId.trim().toUpperCase() && a.pin === pin.trim()
    );
    if (!account) {
      setLoading(false);
      Alert.alert('Login Failed', 'Invalid Supervisor ID or PIN');
      return;
    }
    await saveSupervisorSession(account);
    await saveTollInfo({ tollId: account.tollId, toll: account.toll, state: account.state });
    setLoading(false);
    navigation.replace('Dashboard');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 120 },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>🛣️</Text>
          </View>
          <Text style={styles.title}>Toll Attendance</Text>
          <Text style={styles.subtitle}>Supervisor Login</Text>
        </View>

        {/* Sign In Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Sign In</Text>
          <Text style={styles.cardSub}>Enter your credentials to continue</Text>

          <Text style={styles.label}>Supervisor ID</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. SUP001"
            placeholderTextColor={COLORS.textMuted}
            value={supervisorId}
            onChangeText={setSupervisorId}
            autoCapitalize="characters"
            returnKeyType="next"
          />

          <Text style={styles.label}>PIN</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter 4-digit PIN"
            placeholderTextColor={COLORS.textMuted}
            value={pin}
            onChangeText={setPin}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={6}
            returnKeyType="done"
            onSubmitEditing={handleLogin}
          />

          <TouchableOpacity
            style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.loginBtnText}>Login →</Text>
            }
          </TouchableOpacity>
        </View>

        {/* Demo Credentials */}
        <View style={styles.demoBox}>
          <Text style={styles.demoTitle}>Demo Credentials</Text>
          <Text style={styles.demoText}>ID: SUP001  •  PIN: 1234</Text>
          <Text style={styles.demoText}>ID: SUP002  •  PIN: 5678</Text>
          <Text style={styles.demoText}>ID: SUP003  •  PIN: 9999</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
  },
  header: { alignItems: 'center', marginBottom: SPACING.xl },
  logoBox: {
    width: 80, height: 80, borderRadius: RADIUS.xl,
    backgroundColor: COLORS.primaryGlow,
    borderWidth: 1, borderColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: SPACING.md,
  },
  logoText: { fontSize: 36 },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.text, letterSpacing: 0.5 },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },

  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.lg,
  },
  cardTitle: { fontSize: 22, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  cardSub: { fontSize: 13, color: COLORS.textSecondary, marginBottom: SPACING.lg },
  label: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 8, fontWeight: '600' },
  input: {
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    color: COLORS.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  loginBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  loginBtnDisabled: { opacity: 0.6 },
  loginBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },

  demoBox: {
    padding: SPACING.md,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  demoTitle: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 8, fontWeight: '700' },
  demoText: { fontSize: 12, color: COLORS.textMuted, marginBottom: 3 },
});
