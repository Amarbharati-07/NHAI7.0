import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS } from '../assets/theme';

const SHIFTS = ['Morning (6AM-2PM)', 'Afternoon (2PM-10PM)', 'Night (10PM-6AM)'];
const DESIGNATIONS = ['Toll Collector', 'Helper', 'Supervisor Asst.', 'Security Guard', 'Maintenance'];

export default function RegisterWorkerScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [form, setForm] = useState({ name: '', employeeId: '', phone: '' });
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
    <View style={styles.container}>
      {/* Fixed header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Register Worker</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Fully scrollable body — no KeyboardAvoidingView so height is not shrunk */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {/* ── Worker Info ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Worker Information</Text>

          <Text style={styles.label}>Full Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter worker's full name"
            placeholderTextColor={COLORS.textMuted}
            value={form.name}
            onChangeText={v => update('name', v)}
            returnKeyType="next"
          />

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

          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            style={[styles.input, { marginBottom: 0 }]}
            placeholder="10-digit mobile number"
            placeholderTextColor={COLORS.textMuted}
            value={form.phone}
            onChangeText={v => update('phone', v)}
            keyboardType="phone-pad"
            maxLength={10}
            returnKeyType="done"
          />
        </View>

        {/* ── Shift ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shift *</Text>
          {SHIFTS.map((s, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.optionRow, selectedShift === i && styles.optionRowSelected]}
              onPress={() => setSelectedShift(i)}
              activeOpacity={0.7}
            >
              <View style={[styles.radio, selectedShift === i && styles.radioSelected]} />
              <Text style={[styles.optionText, selectedShift === i && styles.optionTextSel]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Designation ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Designation *</Text>
          <View style={styles.chipWrap}>
            {DESIGNATIONS.map((d, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.chip, selectedDesig === i && styles.chipSelected]}
                onPress={() => setSelectedDesig(i)}
                activeOpacity={0.7}
              >
                <Text style={[styles.chipText, selectedDesig === i && styles.chipTextSelected]}>{d}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Info hint ── */}
        <View style={styles.infoBox}>
          <Text style={styles.infoIcon}>📷</Text>
          <Text style={styles.infoText}>
            Next: Capture 8 face angles for offline face recognition.
          </Text>
        </View>

        {/* ── Continue button ── */}
        <TouchableOpacity style={styles.nextBtn} onPress={handleNext} activeOpacity={0.85}>
          <Text style={styles.nextBtnText}>Continue to Face Capture →</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, paddingBottom: 10,
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { padding: 4 },
  backText: { fontSize: 17, color: COLORS.primary },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text },

  scroll: { flex: 1 },
  scrollContent: { padding: SPACING.md },

  section: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 11, fontWeight: '800', color: COLORS.primary,
    marginBottom: SPACING.sm, textTransform: 'uppercase', letterSpacing: 1.2,
  },
  label: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 5, fontWeight: '600', marginTop: 6 },
  input: {
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 11,
    color: COLORS.text, fontSize: 14,
    borderWidth: 1, borderColor: COLORS.border,
    marginBottom: SPACING.sm,
  },

  optionRow: {
    flexDirection: 'row', alignItems: 'center',
    padding: 10, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border,
    marginBottom: 6, backgroundColor: COLORS.bgElevated,
  },
  optionRowSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryGlow },
  radio: {
    width: 16, height: 16, borderRadius: 8,
    borderWidth: 2, borderColor: COLORS.textMuted,
    marginRight: SPACING.sm,
  },
  radioSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primary },
  optionText: { fontSize: 13, color: COLORS.textSecondary },
  optionTextSel: { color: COLORS.primary, fontWeight: '600' },

  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: RADIUS.full, borderWidth: 1,
    borderColor: COLORS.border, backgroundColor: COLORS.bgElevated,
  },
  chipSelected: { borderColor: COLORS.accent, backgroundColor: COLORS.accentGlow },
  chipText: { fontSize: 12, color: COLORS.textSecondary },
  chipTextSelected: { color: COLORS.accent, fontWeight: '700' },

  infoBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.primaryGlow,
    borderRadius: RADIUS.md, padding: SPACING.sm,
    marginBottom: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.primary + '33',
  },
  infoIcon: { fontSize: 16, marginRight: SPACING.sm },
  infoText: { flex: 1, fontSize: 12, color: COLORS.primary, lineHeight: 18 },

  nextBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  nextBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
