import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Alert, Animated, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { saveWorker } from '../storage/storage';
import { COLORS, SPACING, RADIUS, FACE_ANGLES } from '../assets/theme';

const { width: SW } = Dimensions.get('window');
const OVAL_W = SW * 0.6;
const OVAL_H = OVAL_W * 1.25;

export default function FaceCaptureScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { worker, mode } = route.params;
  const [permission, requestPermission] = useCameraPermissions();
  const [currentStep, setCurrentStep] = useState(0);
  const [capturedImages, setCapturedImages] = useState([]);
  const [capturing, setCapturing] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const cameraRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const successAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!permission?.granted) requestPermission();
  }, []);

  // Pulse animation for oval guide
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.04, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [currentStep]);

  const startCapture = async () => {
    if (capturing || !cameraRef.current) return;
    setCapturing(true);

    // Countdown 3..2..1
    for (let i = 3; i >= 1; i--) {
      setCountdown(i);
      await new Promise(r => setTimeout(r, 700));
    }
    setCountdown(null);

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.7,
        base64: true,
        skipProcessing: false,
      });

      // Success flash
      Animated.sequence([
        Animated.timing(successAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
        Animated.timing(successAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start();

      const newImages = [...capturedImages, {
        angleId: FACE_ANGLES[currentStep].id,
        angleLabel: FACE_ANGLES[currentStep].label,
        uri: photo.uri,
        base64: photo.base64,
        capturedAt: new Date().toISOString(),
      }];
      setCapturedImages(newImages);

      await new Promise(r => setTimeout(r, 500));

      if (currentStep < FACE_ANGLES.length - 1) {
        setCurrentStep(s => s + 1);
      } else {
        // All 8 angles captured — save worker
        await finishRegistration(newImages);
      }
    } catch (e) {
      Alert.alert('Error', 'Could not capture photo. Please try again.');
    }
    setCapturing(false);
  };

  const finishRegistration = async (images) => {
    const finalWorker = {
      ...worker,
      faceRegistered: true,
      faceImages: images,
      faceRegisteredAt: new Date().toISOString(),
    };
    await saveWorker(finalWorker);
    Alert.alert(
      '✅ Registration Complete',
      `${worker.name} has been successfully registered with 8-angle face data.`,
      [{ text: 'Done', onPress: () => navigation.navigate('Dashboard') }]
    );
  };

  if (!permission) return <View style={styles.container} />;
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <View style={styles.permBox}>
          <Text style={styles.permIcon}>📷</Text>
          <Text style={styles.permTitle}>Camera Permission Required</Text>
          <Text style={styles.permSub}>We need camera access for face registration</Text>
          <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
            <Text style={styles.permBtnText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const angle = FACE_ANGLES[currentStep];
  const progress = currentStep / FACE_ANGLES.length;

  return (
    <View style={styles.container}>
      {/* Camera */}
      <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="front" />

      {/* Success Flash */}
      <Animated.View style={[styles.flashOverlay, { opacity: successAnim }]} />

      {/* Dark overlay with oval cutout effect */}
      <View style={[styles.overlay, { paddingTop: insets.top + 12 }]}>
        {/* Top section */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.cancelBtn}>
            <Text style={styles.cancelText}>✕ Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.topTitle}>Face Registration</Text>
          <Text style={styles.topStep}>{currentStep + 1}/{FACE_ANGLES.length}</Text>
        </View>

        {/* Worker name */}
        <View style={styles.workerBadge}>
          <Text style={styles.workerName}>👤 {worker.name}</Text>
          <Text style={styles.workerEmp}>{worker.employeeId}</Text>
        </View>

        {/* Progress dots */}
        <View style={styles.dotsRow}>
          {FACE_ANGLES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i < currentStep && styles.dotDone,
                i === currentStep && styles.dotActive,
              ]}
            />
          ))}
        </View>

        {/* Oval face guide */}
        <View style={styles.ovalArea}>
          <Animated.View
            style={[
              styles.ovalGuide,
              { transform: [{ scale: pulseAnim }] },
              capturing && styles.ovalCapturing,
            ]}
          />
          {countdown && (
            <View style={styles.countdownBubble}>
              <Text style={styles.countdownText}>{countdown}</Text>
            </View>
          )}
        </View>

        {/* Instruction */}
        <View style={styles.instructionCard}>
          <Text style={styles.instrEmoji}>{angle.emoji}</Text>
          <View style={styles.instrTextBox}>
            <Text style={styles.instrLabel}>{angle.label}</Text>
            <Text style={styles.instrSub}>{angle.instruction}</Text>
          </View>
        </View>

        {/* Captured thumbnails row */}
        <View style={styles.thumbRow}>
          {FACE_ANGLES.map((a, i) => (
            <View
              key={i}
              style={[
                styles.thumb,
                i < currentStep && styles.thumbDone,
                i === currentStep && styles.thumbActive,
              ]}
            >
              {i < currentStep
                ? <Text style={styles.thumbTick}>✓</Text>
                : <Text style={styles.thumbNum}>{i + 1}</Text>
              }
            </View>
          ))}
        </View>

        {/* Capture button */}
        <TouchableOpacity
          style={[styles.captureBtn, capturing && styles.captureBtnDisabled]}
          onPress={startCapture}
          disabled={capturing}
          activeOpacity={0.8}
        >
          <View style={styles.captureBtnInner}>
            {capturing
              ? <Text style={styles.captureBtnText}>Capturing...</Text>
              : <Text style={styles.captureBtnText}>📸 Capture</Text>
            }
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  flashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#fff',
    zIndex: 100,
    pointerEvents: 'none',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    paddingBottom: 40,
  },
  topBar: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', width: '100%',
    paddingHorizontal: SPACING.lg, marginBottom: SPACING.sm,
  },
  cancelBtn: { padding: 6 },
  cancelText: { fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  topTitle: { fontSize: 16, fontWeight: '700', color: '#fff' },
  topStep: { fontSize: 14, color: COLORS.primary, fontWeight: '700' },
  workerBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(255,107,53,0.2)', borderRadius: RADIUS.full,
    paddingHorizontal: 14, paddingVertical: 6, marginBottom: SPACING.sm,
    borderWidth: 1, borderColor: 'rgba(255,107,53,0.5)',
  },
  workerName: { fontSize: 13, fontWeight: '700', color: '#fff' },
  workerEmp: { fontSize: 12, color: 'rgba(255,107,53,0.9)' },
  dotsRow: {
    flexDirection: 'row', gap: 5, marginBottom: SPACING.md,
  },
  dot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  dotDone: { backgroundColor: COLORS.accent },
  dotActive: { backgroundColor: COLORS.primary, width: 20 },
  ovalArea: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    maxHeight: OVAL_H + 40,
  },
  ovalGuide: {
    width: OVAL_W, height: OVAL_H,
    borderRadius: OVAL_W / 1.5,
    borderWidth: 3, borderColor: COLORS.primary,
    borderStyle: 'dashed',
  },
  ovalCapturing: { borderColor: COLORS.accent, borderStyle: 'solid' },
  countdownBubble: {
    position: 'absolute',
    width: 70, height: 70, borderRadius: 35,
    backgroundColor: 'rgba(255,107,53,0.9)',
    justifyContent: 'center', alignItems: 'center',
  },
  countdownText: { fontSize: 36, fontWeight: '900', color: '#fff' },
  instructionCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    marginBottom: SPACING.md, width: SW - 48,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  instrEmoji: { fontSize: 32, marginRight: SPACING.md },
  instrTextBox: { flex: 1 },
  instrLabel: { fontSize: 18, fontWeight: '800', color: '#fff' },
  instrSub: { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  thumbRow: {
    flexDirection: 'row', gap: 6, marginBottom: SPACING.lg,
  },
  thumb: {
    width: 34, height: 34, borderRadius: RADIUS.sm,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
  },
  thumbDone: { backgroundColor: COLORS.accent + '33', borderColor: COLORS.accent },
  thumbActive: { backgroundColor: COLORS.primaryGlow, borderColor: COLORS.primary },
  thumbTick: { fontSize: 14, color: COLORS.accent, fontWeight: '700' },
  thumbNum: { fontSize: 12, color: 'rgba(255,255,255,0.4)' },
  captureBtn: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center',
    borderWidth: 4, borderColor: COLORS.primary,
  },
  captureBtnDisabled: { opacity: 0.5 },
  captureBtnInner: { alignItems: 'center' },
  captureBtnText: { fontSize: 11, color: '#333', fontWeight: '700', marginTop: 2 },
  permBox: {
    flex: 1, justifyContent: 'center', alignItems: 'center', padding: SPACING.xl,
  },
  permIcon: { fontSize: 60, marginBottom: SPACING.lg },
  permTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
  permSub: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginTop: 8, marginBottom: SPACING.xl },
  permBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md,
  },
  permBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
