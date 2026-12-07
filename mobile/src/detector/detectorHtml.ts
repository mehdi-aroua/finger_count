// HTML page loaded inside ONE long-lived WebView (see DetectorProvider).
// The MediaPipe model is loaded once at app start; the camera is switched
// on/off on demand so opening a game screen is almost instant.
//
// Messages sent to RN (JSON):
//   { type: 'model', status: 'loading' | 'ready' }
//   { type: 'camera', status: 'starting' | 'live' | 'off' }
//   { type: 'count', count: number | null, hands: number }
//   { type: 'error', code: 'camera' | 'model', message: string }
// Commands from RN (window.__fc): start(facing), stop(), pause(), resume(), retryModel()

const MP_VERSION = '1.3.0';
const MP_BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VERSION}`;
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

export const DETECTOR_BASE_URL = 'https://localhost/';

// Finger counting on MediaPipe 3D world landmarks (metres, rotation invariant).
// Kept as a plain JS string so the exact same code runs in the WebView and in
// the regression test (scripts/test-counting.mjs).
export const COUNTING_JS = `
  const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  function angle(a, b, c) {
    const v1 = { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
    const v2 = { x: c.x - b.x, y: c.y - b.y, z: c.z - b.z };
    const n = Math.hypot(v1.x, v1.y, v1.z) * Math.hypot(v2.x, v2.y, v2.z) || 1;
    const dot = v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
    return (Math.acos(Math.max(-1, Math.min(1, dot / n))) * 180) / Math.PI;
  }
  const FINGERS = [[6, 8], [10, 12], [14, 16], [18, 20]]; // pip, tip
  // Thresholds tuned on real photos (scripts/test-counting.mjs): extended fingers
  // give a tip/pip ratio >= 1.33, folded ones <= 0.83; an open thumb gives
  // r(4,17) >= 1.34 and r(4,9) >= 0.79, a folded one <= 0.87 and <= 0.53.
  function extendedFingers(w) {
    const out = [];
    const thumbOpen =
      d(w[4], w[17]) > d(w[2], w[17]) * 1.12 && // thumb tip far from the pinky side
      d(w[4], w[9]) > d(w[0], w[9]) * 0.65 && // and away from the palm centre
      angle(w[2], w[3], w[4]) > 125; // not hooked
    out.push(thumbOpen);
    for (const [pip, tip] of FINGERS) {
      out.push(d(w[0], w[tip]) > d(w[0], w[pip]) * 1.1);
    }
    return out;
  }
`;

export function buildDetectorHtml(): string {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin />
<link rel="preconnect" href="https://storage.googleapis.com" crossorigin />
<style>
  html, body { margin: 0; height: 100%; overflow: hidden; background: #2A1B5C; }
  video, canvas { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .mirror { transform: scaleX(-1); }
  video { opacity: 0; transition: opacity 250ms ease-out; }
  video.on { opacity: 1; }
</style>
</head>
<body>
<video id="v" class="mirror" autoplay playsinline muted></video>
<canvas id="c" class="mirror"></canvas>
<script type="module">
  const post = (msg) => window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(msg));
  const video = document.getElementById('v');
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');

  let landmarker = null;
  let modelPromise = null;
  let stream = null;
  let wantCamera = false;
  let facing = 'user';
  let paused = false;
  let lastVideoTime = -1;
  let looping = false;
  let startToken = 0;

  // ---- stability filter: a count must be seen on a few frames in a row ----
  const STABLE_FRAMES = 3;
  const EMPTY_FRAMES = 7;
  let candidate = null, candidateRun = 0, emitted = undefined, emptyRun = 0;
  function resetFilter() { candidate = null; candidateRun = 0; emitted = undefined; emptyRun = 0; }

  function pushCount(count, hands) {
    if (count === null) {
      emptyRun++;
      candidate = null; candidateRun = 0;
      if (emptyRun >= EMPTY_FRAMES && emitted !== null) { emitted = null; post({ type: 'count', count: null, hands: 0 }); }
      return;
    }
    emptyRun = 0;
    if (count === candidate) candidateRun++; else { candidate = count; candidateRun = 1; }
    if (candidateRun >= STABLE_FRAMES && emitted !== count) { emitted = count; post({ type: 'count', count, hands }); }
  }

  ${COUNTING_JS}

  // ---- playful overlay ----
  const BONES = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
  const TIP_COLORS = ['#FF4F9A', '#FFB020', '#22C993', '#3BA3FF', '#A78BFA'];
  const TIPS = [4, 8, 12, 16, 20];

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(hands, flags) {
    resizeCanvas();
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    ctx.clearRect(0, 0, cw, ch);
    const vw = video.videoWidth || 1, vh = video.videoHeight || 1;
    const scale = Math.max(cw / vw, ch / vh);
    const ox = (cw - vw * scale) / 2, oy = (ch - vh * scale) / 2;
    const P = (p) => [p.x * vw * scale + ox, p.y * vh * scale + oy];
    const t = performance.now() / 1000;

    hands.forEach((lm, hi) => {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      for (const [a, b] of BONES) { const [x1, y1] = P(lm[a]); const [x2, y2] = P(lm[b]); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }
      ctx.stroke();
      for (let i = 0; i < 21; i++) {
        if (TIPS.includes(i)) continue;
        const [x, y] = P(lm[i]);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
      }
      TIPS.forEach((tip, fi) => {
        const [x, y] = P(lm[tip]);
        const on = flags[hi] && flags[hi][fi];
        const r = on ? 15 + Math.sin(t * 6 + fi) * 2.5 : 7;
        ctx.fillStyle = on ? TIP_COLORS[fi] : 'rgba(255,255,255,0.55)';
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        if (on) {
          ctx.lineWidth = 4; ctx.strokeStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
        }
      });
    });
  }

  // ---- main loop (runs only while the camera is live) ----
  function loop() {
    if (!stream) { looping = false; return; }
    if (!paused && landmarker && video.readyState >= 2 && video.currentTime !== lastVideoTime) {
      lastVideoTime = video.currentTime;
      try {
        const res = landmarker.detectForVideo(video, performance.now());
        const hands = res.landmarks || [];
        const world = res.worldLandmarks || [];
        if (hands.length === 0) { draw([], []); pushCount(null, 0); }
        else {
          const flags = world.map(extendedFingers);
          const count = flags.reduce((s, f) => s + f.filter(Boolean).length, 0);
          draw(hands, flags);
          pushCount(count, hands.length);
        }
      } catch (e) { /* skip this frame */ }
    }
    if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(loop); else requestAnimationFrame(loop);
  }
  function ensureLoop() { if (!looping && stream && landmarker) { looping = true; loop(); } }

  function stopTracks() {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null;
    video.srcObject = null;
    video.classList.remove('on');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  async function startCamera() {
    const token = ++startToken;
    post({ type: 'camera', status: 'starting' });
    stopTracks();
    let s;
    try {
      s = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: facing, width: { ideal: 480 }, height: { ideal: 360 }, frameRate: { ideal: 30 } },
      });
    } catch (e) {
      post({ type: 'error', code: 'camera', message: String(e && e.message || e) });
      return;
    }
    if (token !== startToken || !wantCamera) { s.getTracks().forEach((t) => t.stop()); return; }
    stream = s;
    resetFilter();
    video.srcObject = s;
    canvas.classList.toggle('mirror', facing === 'user');
    video.classList.toggle('mirror', facing === 'user');
    await new Promise((r) => (video.readyState >= 2 ? r() : (video.onloadeddata = r)));
    await video.play().catch(() => {});
    video.classList.add('on');
    post({ type: 'camera', status: 'live' });
    ensureLoop();
  }

  async function createLandmarker(vision, delegate) {
    const files = await vision.FilesetResolver.forVisionTasks('${MP_BASE}/wasm');
    return vision.HandLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: '${MODEL_URL}', delegate },
      runningMode: 'VIDEO',
      numHands: 2,
      minHandDetectionConfidence: 0.55,
      minHandPresenceConfidence: 0.55,
      minTrackingConfidence: 0.5,
    });
  }

  function loadModel() {
    if (modelPromise) return modelPromise;
    post({ type: 'model', status: 'loading' });
    modelPromise = (async () => {
      try {
        const vision = await import('${MP_BASE}/vision_bundle.mjs');
        try { landmarker = await createLandmarker(vision, 'GPU'); }
        catch (e) { landmarker = await createLandmarker(vision, 'CPU'); }
        post({ type: 'model', status: 'ready' });
        ensureLoop();
      } catch (e) {
        modelPromise = null;
        post({ type: 'error', code: 'model', message: String(e && e.message || e) });
      }
    })();
    return modelPromise;
  }

  window.__fc = {
    start(f) {
      const sameFacing = !f || f === facing;
      wantCamera = true; paused = false; if (f) facing = f;
      // Camera already running with the right lens: just wake it up (instant).
      if (stream && sameFacing) { resetFilter(); post({ type: 'camera', status: 'live' }); ensureLoop(); return; }
      startCamera();
    },
    stop() { wantCamera = false; startToken++; stopTracks(); post({ type: 'camera', status: 'off' }); },
    setFacing(f) { if (f === facing) return; facing = f; if (wantCamera) startCamera(); },
    pause() { paused = true; },
    resume() { paused = false; resetFilter(); },
    retryModel() { loadModel(); },
  };

  loadModel();
</script>
</body>
</html>`;
}
