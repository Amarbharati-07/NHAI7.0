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
      {/* ── Fixed Header ── */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Register Worker</Text>
        <View style={{ width: 50 }} />
      </View>

      {/* ── Scrollable Form ── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ padding: SPACING.md, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        bounces={true}
      >
        {/* Worker Info */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>WORKER INFORMATION</Text>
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
          />
        </View>

        {/* Shift */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>SHIFT *</Text>
          {SHIFTS.map((s, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.optionRow, selectedShift === i && styles.optionRowSel]}
              onPress={() => setSelectedShift(i)}
              activeOpacity={0.7}
            >
              <View style={[styles.radio, selectedShift === i && styles.radioSel]} />
              <Text style={[styles.optionText, selectedShift === i && styles.optionTextSel]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Designation */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>DESIGNATION *</Text>
          <View style={styles.chips}>
            {DESIGNATIONS.map((d, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.chip, selectedDesig === i && styles.chipSel]}
                onPress={() => setSelectedDesig(i)}
                activeOpacity={0.7}
              >
                <Text style={[styles.chipTxt, selectedDesig === i && styles.chipTxtSel]}>{d}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Hint */}
        <View style={styles.hint}>
          <Text style={styles.hintTxt}>📷  Next step: Capture 8 face angles for recognition</Text>
        </View>
      </ScrollView>

      {/* ── Fixed Bottom Button — ALWAYS VISIBLE ── */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity style={styles.nextBtn} onPress={handleNext} activeOpacity={0.85}>
          <Text style={styles.nextBtnTxt}>Continue to Face Capture →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, paddingBottom: 10,
    backgroundColor: COLORS.bgCard, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backText: { fontSize: 17, color: COLORS.primary, fontWeight: '500' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text },

  scroll: { flex: 1 },

  card: {
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  cardTitle: {
    fontSize: 11, fontWeight: '800', color: COLORS.primary,
    marginBottom: SPACING.sm, letterSpacing: 1.2,
  },
  label: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600', marginTop: 6, marginBottom: 5 },
  input: {
    backgroundColor: COLORS.bgElevated, borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md, paddingVertical: 11,
    color: COLORS.text, fontSize: 14,
    borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.sm,
  },

  optionRow: {
    flexDirection: 'row', alignItems: 'center',
    padding: 10, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border,
    marginBottom: 6, backgroundColor: COLORS.bgElevated,
  },
  optionRowSel: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryGlow },
  radio: {
    width: 16, height: 16, borderRadius: 8,
    borderWidth: 2, borderColor: COLORS.textMuted, marginRight: SPACING.sm,
  },
  radioSel: { borderColor: COLORS.primary, backgroundColor: COLORS.primary },
  optionText: { fontSize: 13, color: COLORS.textSecondary },
  optionTextSel: { color: COLORS.primary, fontWeight: '600' },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: RADIUS.full, borderWidth: 1,
    borderColor: COLORS.border, backgroundColor: COLORS.bgElevated,
  },
  chipSel: { borderColor: COLORS.accent, backgroundColor: COLORS.accentGlow },
  chipTxt: { fontSize: 12, color: COLORS.textSecondary },
  chipTxtSel: { color: COLORS.accent, fontWeight: '700' },

  hint: {
    backgroundColor: COLORS.primaryGlow, borderRadius: RADIUS.md,
    padding: SPACING.sm, borderWidth: 1, borderColor: COLORS.primary + '33',
  },
  hintTxt: { fontSize: 12, color: COLORS.primary, lineHeight: 18 },

  /* Fixed footer */
  footer: {
    backgroundColor: COLORS.bgCard,
    paddingTop: 12, paddingHorizontal: SPACING.lg,
    borderTopWidth: 1, borderTopColor: COLORS.border,
    elevation: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06, shadowRadius: 4,
  },
  nextBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    paddingVertical: 14, alignItems: 'center',
  },
  nextBtnTxt: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
