// One long-lived hand-detector WebView for the whole app.
//
// Loading MediaPipe takes a few seconds, so we do it ONCE when the app starts
// (while the child is still on the home screen). Game screens only "borrow"
// the detector through a <HandCamera> slot: the WebView is moved on top of the
// slot's position and the camera is switched on. Leaving a screen pauses the
// camera; it is fully released after a short idle time.
import { useCameraPermissions } from 'expo-camera';
import { createContext, type ComponentRef, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { ClayButton } from '../components/ClayButton';
import { Mascot } from '../components/Mascot';
import { useT } from '../lib/settings';
import { colors, fonts, radius, space } from '../theme';
import { buildDetectorHtml, DETECTOR_BASE_URL } from './detectorHtml';

export type Facing = 'user' | 'environment';
export type Rect = { x: number; y: number; width: number; height: number };

export type SlotConfig = {
  rect: Rect | null;
  facing: Facing;
  overlay?: ReactNode;
  radius: number;
  onCount: (count: number | null, hands: number) => void;
};

type Api = {
  attach: (id: string, cfg: SlotConfig) => void;
  update: (id: string, cfg: Partial<SlotConfig>) => void;
  detach: (id: string) => void;
};

const Ctx = createContext<Api | null>(null);

export function useDetector() {
  const api = useContext(Ctx);
  if (!api) throw new Error('HandCamera must be used inside <DetectorProvider>');
  return api;
}

const STOP_AFTER_IDLE_MS = 15000;
const BORDER = 5;

type ModelState = 'loading' | 'ready' | 'error';
type CameraState = 'off' | 'starting' | 'live' | 'error';

export function DetectorProvider({ children }: { children: ReactNode }) {
  const t = useT();
  const [permission, requestPermission] = useCameraPermissions();
  const granted = permission?.granted ?? false;

  const html = useMemo(buildDetectorHtml, []);
  const webRef = useRef<WebView<{}>>(null);
  const [webKey, setWebKey] = useState(0);
  const [pageReady, setPageReady] = useState(false);
  const [model, setModel] = useState<ModelState>('loading');
  const [camera, setCamera] = useState<CameraState>('off');

  const [activeId, setActiveId] = useState<string | null>(null);
  const [slot, setSlot] = useState<SlotConfig | null>(null);
  const slotRef = useRef<SlotConfig | null>(null);
  slotRef.current = slot;
  const activeIdRef = useRef<string | null>(null);
  activeIdRef.current = activeId;
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  const stopTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const run = useCallback((js: string) => webRef.current?.injectJavaScript(`try{${js}}catch(e){};true;`), []);

  // ---- slot registry (stable API so screens never re-render because of it) ----
  const api = useMemo<Api>(
    () => ({
      attach(id, cfg) {
        setActiveId(id);
        setSlot(cfg);
      },
      update(id, cfg) {
        if (activeIdRef.current !== id) return;
        setSlot((s) => (s ? { ...s, ...cfg } : s));
      },
      detach(id) {
        if (activeIdRef.current !== id) return;
        setActiveId(null);
        setSlot(null);
      },
    }),
    [],
  );

  // Ask for the camera the first time a game screen needs it.
  const wantsCamera = !!activeId;
  useEffect(() => {
    if (wantsCamera && permission && !permission.granted && permission.canAskAgain) requestPermission();
  }, [wantsCamera, permission, requestPermission]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setAppActive(s === 'active'));
    return () => sub.remove();
  }, []);

  // ---- camera on/off ----
  const facing = slot?.facing ?? 'user';
  useEffect(() => {
    if (!pageReady) return;
    if (stopTimer.current) {
      clearTimeout(stopTimer.current);
      stopTimer.current = null;
    }
    if (!appActive) {
      run('window.__fc.stop()');
      return;
    }
    if (wantsCamera && granted) {
      run(`window.__fc.start(${JSON.stringify(facing)})`);
    } else {
      run('window.__fc.pause()');
      stopTimer.current = setTimeout(() => run('window.__fc.stop()'), STOP_AFTER_IDLE_MS);
    }
  }, [pageReady, wantsCamera, granted, facing, appActive, run]);

  useEffect(() => () => {
    if (stopTimer.current) clearTimeout(stopTimer.current);
  }, []);

  const onMessage = useCallback((e: WebViewMessageEvent) => {
    let msg: any;
    try {
      msg = JSON.parse(e.nativeEvent.data);
    } catch {
      return;
    }
    setPageReady(true);
    switch (msg.type) {
      case 'count':
        if (activeIdRef.current) slotRef.current?.onCount(msg.count, msg.hands);
        break;
      case 'model':
        setModel(msg.status === 'ready' ? 'ready' : 'loading');
        break;
      case 'camera':
        setCamera(msg.status);
        break;
      case 'error':
        if (msg.code === 'model') setModel('error');
        else setCamera('error');
        break;
    }
  }, []);

  const reload = useCallback(() => {
    setPageReady(false);
    setModel('loading');
    setCamera('off');
    setWebKey((k) => k + 1);
  }, []);

  const retry = () => {
    if (!granted) return requestPermission();
    if (model === 'error') run('window.__fc.retryModel()');
    if (camera === 'error') run(`window.__fc.start(${JSON.stringify(facing)})`);
    if (model === 'error') setModel('loading');
    if (camera === 'error') setCamera('starting');
  };

  // ---- layout ----
  const rect = activeId && slot?.rect ? slot.rect : null;

  // Slots report window coordinates; convert them to this layer's coordinates
  // (on Android, measureInWindow may or may not include the status bar).
  const layerRef = useRef<ComponentRef<typeof View>>(null);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const measureLayer = useCallback(() => {
    layerRef.current?.measureInWindow((x, y) => setOrigin((o) => (o.x === x && o.y === y ? o : { x, y })));
  }, []);
  useEffect(() => {
    if (rect) measureLayer();
  }, [rect, measureLayer]);
  const frameRadius = slot?.radius ?? radius.xl;
  const blocked = !!permission && !granted && !permission.canAskAgain;
  const needsAsk = !!permission && !granted && permission.canAskAgain;
  const failed = model === 'error' || camera === 'error' || blocked;
  const live = granted && camera === 'live';

  return (
    <Ctx.Provider value={api}>
      {children}
      <View ref={layerRef} onLayout={measureLayer} collapsable={false} pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        <View
          pointerEvents="box-none"
          style={
            rect
              ? { position: 'absolute', left: rect.x - origin.x, top: rect.y - origin.y, width: rect.width, height: rect.height }
              : styles.parked
          }
        >
          <View style={[styles.frame, { borderRadius: frameRadius }, !rect && styles.parkedFrame]}>
            {/* The WebView stays mounted for the whole app life so the model stays loaded. */}
            <WebView
              key={webKey}
              ref={webRef}
              source={{ html, baseUrl: DETECTOR_BASE_URL }}
              originWhitelist={['*']}
              onMessage={onMessage}
              javaScriptEnabled
              allowsInlineMediaPlayback
              mediaPlaybackRequiresUserAction={false}
              mediaCapturePermissionGrantType="grant"
              androidLayerType="hardware"
              cacheEnabled
              cacheMode="LOAD_CACHE_ELSE_NETWORK"
              scrollEnabled={false}
              bounces={false}
              overScrollMode="never"
              setSupportMultipleWindows={false}
              onContentProcessDidTerminate={reload}
              onRenderProcessGone={reload}
              style={styles.web}
              containerStyle={styles.web}
            />

            {rect && !live && (
              <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(260)} style={styles.cover}>
                {failed ? (
                  <>
                    <Mascot size={96} mood="oops" />
                    <Text style={styles.title}>{t.oops} 🙈</Text>
                    <Text style={styles.text}>{model === 'error' ? t.modelFailed : t.cameraNeeded}</Text>
                    <ClayButton label={t.retry} icon="refresh" color={colors.pink} dark={colors.pinkDark} size="md" onPress={retry} />
                  </>
                ) : needsAsk ? (
                  <>
                    <Mascot size={96} mood="happy" />
                    <Text style={styles.title}>{t.letsPlay} 🎉</Text>
                    <Text style={styles.text}>{t.allowCamera}</Text>
                    <ClayButton label={t.openCamera} icon="camera" color={colors.mint} dark={colors.mintDark} size="md" onPress={requestPermission} />
                  </>
                ) : (
                  <>
                    <Mascot size={96} mood="thinking" />
                    <Text style={styles.title}>👓 {t.loading}</Text>
                    <LoadingDots />
                  </>
                )}
              </Animated.View>
            )}

            {rect && live && model !== 'ready' && (
              <Animated.View entering={FadeIn} exiting={FadeOut} style={styles.chip} pointerEvents="none">
                <Text style={styles.chipText}>👓 {t.loading}</Text>
              </Animated.View>
            )}
          </View>

          {rect && slot?.overlay}
        </View>
      </View>
    </Ctx.Provider>
  );
}

function LoadingDots() {
  return (
    <View style={styles.dots}>
      {[colors.pink, colors.sun, colors.mint].map((c, i) => (
        <BouncingDot key={c} color={c} delay={i * 140} />
      ))}
    </View>
  );
}

function BouncingDot({ color, delay }: { color: string; delay: number }) {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(-12, { duration: 260, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 260, easing: Easing.in(Easing.quad) }),
        ),
        -1,
      ),
    );
  }, [delay, y]);
  const st = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={[styles.dot, { backgroundColor: color }, st]} />;
}

const styles = StyleSheet.create({
  // Parked off-screen (still "in the window" so the page keeps running).
  parked: { position: 'absolute', left: -20, top: 0, width: 4, height: 4, opacity: 0.01 },
  parkedFrame: { borderWidth: 0 },
  frame: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: colors.ink,
    borderWidth: BORDER,
    borderColor: colors.white,
  },
  web: { flex: 1, backgroundColor: colors.ink },
  cover: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#FFF7FC',
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.lg,
    gap: space.sm,
  },
  title: { fontFamily: fonts.display, fontSize: 24, color: colors.ink, textAlign: 'center' },
  text: { fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.inkSoft, textAlign: 'center', maxWidth: 300 },
  dots: { flexDirection: 'row', gap: 10, height: 30, alignItems: 'flex-end' },
  dot: { width: 16, height: 16, borderRadius: 8 },
  chip: {
    position: 'absolute',
    top: 10,
    alignSelf: 'center',
    backgroundColor: 'rgba(42,27,92,0.75)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  chipText: { fontFamily: fonts.body, fontSize: 14, color: colors.white },
});
