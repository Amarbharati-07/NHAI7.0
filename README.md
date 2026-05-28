# Toll Attendance App 🛣️

Offline facial recognition attendance system for toll plaza workers.

## Features
- ✅ Supervisor login (offline)
- ✅ Worker registration with details
- ✅ **8-angle face capture** for AI model training
- ✅ Attendance marking (manual + AI placeholder)
- ✅ Attendance history with sync status
- ✅ Offline-first (AsyncStorage)
- ✅ AWS sync ready (plug in your API URL)

## Setup

### Step 1 — Install dependencies
```bash
npm install
```

### Step 2 — Start the app
```bash
npx expo start
```

### Step 3 — Open on phone
- Install **Expo Go** from Play Store / App Store
- Scan the QR code shown in terminal

## Demo Login
| Supervisor ID | PIN  | Toll Plaza           |
|---------------|------|----------------------|
| SUP001        | 1234 | NH-44 Nagpur         |
| SUP002        | 5678 | NH-48 Pune           |
| SUP003        | 9999 | NH-19 Agra           |

## Project Structure
```
TollAttendance/
├── App.js                          ← Main entry, navigation setup
├── src/
│   ├── screens/
│   │   ├── LoginScreen.js          ← Supervisor login
│   │   ├── DashboardScreen.js      ← Home with stats
│   │   ├── RegisterWorkerScreen.js ← Worker info form
│   │   ├── FaceCaptureScreen.js    ← 8-angle face registration 📷
│   │   ├── AttendanceScreen.js     ← Mark attendance (AI placeholder)
│   │   ├── WorkerListScreen.js     ← All workers
│   │   ├── WorkerDetailScreen.js   ← Worker profile + history
│   │   └── AttendanceHistoryScreen.js ← All attendance records
│   ├── storage/
│   │   └── storage.js              ← All AsyncStorage functions
│   └── assets/
│       └── theme.js                ← Colors, FACE_ANGLES config
```

## AI Model Integration (Next Step)

In `AttendanceScreen.js`, find the comment:
```js
// ── This is where AI model will plug in ──
```

Replace the `handleScan` function with real TFLite inference:
```js
const handleScan = async () => {
  const photo = await cameraRef.current.takePictureAsync({ base64: true });
  const embedding = await runTFLiteModel(photo.base64); // Your model here
  const matched = findClosestWorker(embedding, registeredWorkers);
  if (matched.confidence > 0.95) confirmAttendance(matched.worker);
};
```

## AWS Sync Integration

In `AttendanceHistoryScreen.js`, find:
```js
// TODO: Replace with real AWS API call
// await fetch('https://your-aws-api.com/sync', { ... });
```

Replace with your actual AWS API Gateway URL.

## Face Angles Captured
1. Seedha (front)
2. Thoda left
3. Thoda right  
4. Upar dekho
5. Neeche dekho
6. Left rotate
7. Right rotate
8. Smile karo (liveness)
