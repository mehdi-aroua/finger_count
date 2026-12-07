# Finger Counting (`finger_count`)

Real-time AI-powered hand gesture and finger-counting project with two applications:

1. **Web App (root)** — **GestureAI**, a Next.js application using TensorFlow.js HandPose to detect and count raised fingers (`0–5`) from a webcam feed with real-time French voice synthesis.
2. **Mobile App (`mobile/`)** — **Magic Fingers** (`doigts-magiques`), an Expo / React Native app for children (ages 3–7) using MediaPipe hand tracking to count `0–10` fingers with Play and Challenge modes in 5 languages. See [mobile/README.md](./mobile/README.md) for full mobile documentation.

---

## Tech Stack

### Web App
- **Framework:** Next.js `15.2.4` (App Router), React `19`, TypeScript `^5`
- **Styling & UI:** Tailwind CSS `^3.4.17`, shadcn/ui (`components/ui/`), Lucide icons
- **AI / Computer Vision:** `@tensorflow/tfjs@4.10.0` + `@tensorflow-models/handpose@0.0.7` (loaded via CDN in `app/page.tsx`)
- **Voice Output:** Browser Web Speech API (`window.speechSynthesis`, `fr-FR`)

### Mobile App (`mobile/`)
- **Framework:** Expo `~58.1.1`, Expo Router `~58.0.34`, React Native `0.88.1`, React `19.3.0`
- **Hand Detection:** MediaPipe running inside a shared WebView (`mobile/src/detector/DetectorProvider.tsx`)
- **Audio & Feedback:** `expo-speech`, `expo-audio`, `expo-haptics`
- **Languages:** English (default), Français, Español, Deutsch, العربية (`mobile/src/i18n/strings.ts`)

---

## Project Structure

```text
finger_count/
├── app/                     # Next.js App Router (layout.tsx, page.tsx, globals.css)
├── components/ui/           # shadcn/ui components
├── hooks/                   # Custom React hooks (use-mobile.tsx, use-toast.ts)
├── lib/                     # Utility helpers (utils.ts)
├── public/                  # Static placeholder assets
├── styles/                  # Additional styles
├── mobile/                  # Expo / React Native mobile app ("Magic Fingers")
│   ├── assets/              # App icons, splash screen, and sound assets
│   ├── scripts/             # Counting tests & sound generation scripts
│   └── src/
│       ├── app/             # Expo Router screens (index, play, challenge, level, settings)
│       ├── components/      # Shared UI & HandCamera components
│       ├── detector/        # Shared WebView MediaPipe detector & counting rules
│       ├── i18n/            # Multilingual strings (en, fr, es, de, ar)
│       └── lib/             # Levels, progress, settings, and voice helpers
├── components.json          # shadcn/ui configuration
├── next.config.mjs          # Next.js configuration
├── package.json             # Web app dependencies and scripts
└── tailwind.config.ts       # Tailwind CSS configuration
```

---

## Web App (`GestureAI`)

### How It Works
1. Loads TensorFlow.js (`4.10.0`) and the HandPose (`0.0.7`) model in the browser.
2. Requests webcam access via `navigator.mediaDevices.getUserMedia` (`640×480`, front-facing camera).
3. Draws video frames and the 21 hand landmarks onto a `<canvas>` in real time.
4. Counts raised fingers (`0–5`) from landmark coordinates (horizontal thumb offset relative to the wrist, and vertical tip-vs-PIP joint positions for the other four fingers).
5. Announces each new detected count in French via `window.speechSynthesis`.

### Running the Web App

#### Prerequisites
- Node.js and `npm` (or Yarn)
- A webcam and a browser with camera + Web Speech API support
- Internet access on page load (for loading TensorFlow.js and HandPose from jsDelivr CDN)

#### Installation
```bash
npm install --legacy-peer-deps
```
> `--legacy-peer-deps` is required when using `npm` because `package.json` includes `date-fns@4.1.0` alongside `react-day-picker@8.10.1` (which specifies `date-fns@^2.28.0 || ^3.0.0`) and `react@^19`.

#### Development & Build Scripts
```bash
npm run dev      # Start the Next.js development server (http://localhost:3000)
npm run build    # Create a production build
npm run start    # Start the production server
npm run lint     # Run Next.js lint checks
```

---

## Mobile App (`mobile/`)

```bash
cd mobile
npm install
npx expo start
```

- Scan the QR code with **Expo Go** (Android or iOS). Internet is required on first launch to download and cache the MediaPipe hand-detection model (~8 MB).
- Run `npx expo start --web` for a web preview with simulated `0–10` finger buttons.

### Mobile Scripts (`mobile/package.json`)
```bash
npm run typecheck       # Run TypeScript type checking (tsc --noEmit)
npm run test:counting   # Test finger-counting rules against sample hand images
npm run gen:sounds      # Regenerate app sound effects
```
