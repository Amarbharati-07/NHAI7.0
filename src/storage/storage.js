import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  SUPERVISOR: 'supervisor_session',
  WORKERS: 'workers_list',
  ATTENDANCE: 'attendance_records',
  TOLL_INFO: 'toll_info',
};

// ─── SUPERVISOR ───────────────────────────────────────────────
export const saveSupervisorSession = async (data) => {
  await AsyncStorage.setItem(KEYS.SUPERVISOR, JSON.stringify(data));
};

export const getSupervisorSession = async () => {
  const val = await AsyncStorage.getItem(KEYS.SUPERVISOR);
  return val ? JSON.parse(val) : null;
};

export const clearSupervisorSession = async () => {
  await AsyncStorage.removeItem(KEYS.SUPERVISOR);
};

// ─── WORKERS ──────────────────────────────────────────────────
export const saveWorker = async (worker) => {
  const existing = await getWorkers();
  const updated = [...existing.filter(w => w.id !== worker.id), worker];
  await AsyncStorage.setItem(KEYS.WORKERS, JSON.stringify(updated));
};

export const getWorkers = async () => {
  const val = await AsyncStorage.getItem(KEYS.WORKERS);
  return val ? JSON.parse(val) : [];
};

export const getWorkerById = async (id) => {
  const workers = await getWorkers();
  return workers.find(w => w.id === id) || null;
};

export const deleteWorker = async (id) => {
  const existing = await getWorkers();
  const updated = existing.filter(w => w.id !== id);
  await AsyncStorage.setItem(KEYS.WORKERS, JSON.stringify(updated));
};

// ─── ATTENDANCE ───────────────────────────────────────────────
export const markAttendance = async (record) => {
  const existing = await getAttendanceRecords();
  const updated = [record, ...existing];
  await AsyncStorage.setItem(KEYS.ATTENDANCE, JSON.stringify(updated));
};

export const getAttendanceRecords = async () => {
  const val = await AsyncStorage.getItem(KEYS.ATTENDANCE);
  return val ? JSON.parse(val) : [];
};

export const getWorkerAttendance = async (workerId) => {
  const all = await getAttendanceRecords();
  return all.filter(r => r.workerId === workerId);
};

export const getTodayAttendance = async () => {
  const all = await getAttendanceRecords();
  const today = new Date().toDateString();
  return all.filter(r => new Date(r.timestamp).toDateString() === today);
};

export const hasTodayAttendance = async (workerId) => {
  const todayRecords = await getTodayAttendance();
  return todayRecords.some(r => r.workerId === workerId);
};

// ─── SYNC STATUS ──────────────────────────────────────────────
export const getUnsyncedRecords = async () => {
  const all = await getAttendanceRecords();
  return all.filter(r => !r.synced);
};

export const markRecordsSynced = async (ids) => {
  const all = await getAttendanceRecords();
  const updated = all.map(r => ids.includes(r.id) ? { ...r, synced: true } : r);
  await AsyncStorage.setItem(KEYS.ATTENDANCE, JSON.stringify(updated));
};

// ─── TOLL INFO ────────────────────────────────────────────────
export const saveTollInfo = async (info) => {
  await AsyncStorage.setItem(KEYS.TOLL_INFO, JSON.stringify(info));
};

export const getTollInfo = async () => {
  const val = await AsyncStorage.getItem(KEYS.TOLL_INFO);
  return val ? JSON.parse(val) : null;
};
