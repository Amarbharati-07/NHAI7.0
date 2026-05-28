import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { saveWorker } from '../storage/storage';
import { COLORS, SPACING, RADIUS } from '../assets/theme';

const SHIFTS = ['Morning (6AM-2PM)', 'Afternoon (2PM-10PM)', 'Night (10PM-6AM)'];
const DESIGNATIONS = ['Toll Collector', 'Helper', 'Supervisor Assistant', 'Security Guard', 'Maintenance'];

export default function RegisterWorkerScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [form, setForm] = useState({
    name: '', employeeId: '', phone: '', shift: '', designation: '',
  });
  const [selectedShift, setSelectedShift] = useState(null);
  const [selectedDesig, setSelectedDesig] = useState(null);

  const update = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleNext = () => {
    if (!form.name.trim()) return Alert.alert('Error', 'Worker name is required');
    if (!form.employeeId.trim()) return Alert.alert('Error', 'Employee ID is required');
    if (selectedShift === null) return Alert.alert('Error', 'Please select a shift');
    if (selectedDesig === null) return Alert.alert('Error', 'Please select a designation');

    const worker = {
      id: `W_${form.employeeId.trim().toUpperCase()}_${Date.now()}`,
      employeeId: form.employeeId.trim().toUpperCase(),
      name: form.name.trim(),
      phone: form.phone.trim(),
      shift: SHIFTS[selectedShift],
      designation: DESIGNATIONS[selectedDesig],
      faceRegistered: false,
      faceImages: [],
      registeredAt: new Date().toISOString(),
    };

    navigation.navigate('FaceCapture', { worker, mode: 'register' });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Register Worker</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingBottom: insets.bottom + SPACING.xxl }}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Worker Information</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter worker's full name"
              placeholderTextColor={COLORS.textMuted}
              value={form.name}
              onChangeText={v => update('name', v)}
              returnKeyType="next"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Employee ID *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. EMP001"
              placeholderTextColor={COLORS.textMuted}
              value={form.employeeId}
              onChangeText={v => update('employeeId', v)}
              autoCapitalize="characters"
              returnKeyType="next"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder="10-digit mobile number"
              placeholderTextColor={COLORS.textMuted}
              value={form.phone}
              onChangeText={v => update('phone', v)}
              keyboardType="phone-pad"
              maxLength={10}
              returnKeyType="done"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shift *</Text>
          {SHIFTS.map((s, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.optionBtn, selectedShift === i && styles.optionBtnSelected]}
              onPress={() => setSelectedShift(i)}
            >
              <View style={[styles.radio, selectedShift === i && styles.radioSelected]} />
              <Text style={[styles.optionText, selectedShift === i && styles.optionTextSelected]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Designation *</Text>
          <View style={styles.chipRow}>
            {DESIGNATIONS.map((d, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.chip, selectedDesig === i && styles.chipSelected]}
                onPress={() => setSelectedDesig(i)}
              >
                <Text style={[styles.chipText, selectedDesig === i && styles.chipTextSelected]}>{d}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoIcon}>📷</Text>
          <Text style={styles.infoText}>
            Next step: Capture 8 face angles for registration. This enables offline facial recognition.
          </Text>
        </View>

        <TouchableOpacity style={styles.nextBtn} onPress={handleNext} activeOpacity={0.85}>
          <Text style={styles.nextBtnText}>Continue to Face Capture →</Text>
        </TouchableOpacity>
      </ScrollView>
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
  scroll: { flex: 1, padding: SPACING.lg },
  section: {
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
    padding: SPACING.lg, marginBottom: SPACING.md,
    borderWidth: 1, borderColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 14, fontWeight: '700', color: COLORS.textSecondary,
    marginBottom: SPACING.md, textTransform: 'uppercase', letterSpacing: 1,
  },
  inputGroup: { marginBottom: SPACING.md },
  label: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 8, fontWeight: '600' },
  input: {
    backgroundColor: COLORS.bgElevated, borderRadius: RADIUS.md,
    padding: SPACING.md, color: COLORS.text, fontSize: 16,
    borderWidth: 1, borderColor: COLORS.border,
    minHeight: 50,
  },
  optionBtn: {
    flexDirection: 'row', alignItems: 'center',
    padding: SPACING.md, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border,
    marginBottom: SPACING.sm, backgroundColor: COLORS.bgElevated,
  },
  optionBtnSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryGlow },
  radio: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: COLORS.textMuted,
    marginRight: SPACING.md,
  },
  radioSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primary },
  optionText: { fontSize: 14, color: COLORS.textSecondary },
  optionTextSelected: { color: COLORS.primary, fontWeight: '600' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  chip: {
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full, borderWidth: 1,
    borderColor: COLORS.border, backgroundColor: COLORS.bgElevated,
  },
  chipSelected: { borderColor: COLORS.accent, backgroundColor: COLORS.accentGlow },
  chipText: { fontSize: 13, color: COLORS.textSecondary },
  chipTextSelected: { color: COLORS.accent, fontWeight: '600' },
  infoBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.primaryGlow, borderRadius: RADIUS.md,
    padding: SPACING.md, marginBottom: SPACING.lg,
    borderWidth: 1, borderColor: COLORS.primary + '33',
  },
  infoIcon: { fontSize: 20, marginRight: SPACING.sm },
  infoText: { flex: 1, fontSize: 13, color: COLORS.primary, lineHeight: 20 },
  nextBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    paddingVertical: SPACING.md + 4, alignItems: 'center',
  },
  nextBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
