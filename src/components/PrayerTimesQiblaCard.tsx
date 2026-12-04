import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Clock,
  Compass,
  Edit3,
  ExternalLink,
  LocateFixed,
  MapPin,
  Navigation,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  AppLanguage,
  CalcMethodId,
  PRAYERS_META,
  PrayerLocationPrefs,
  PrayerName,
} from '../types/companion';
import {
  CALC_METHODS,
  CITY_PRESETS,
  calculatePrayerTimes,
  calculateQiblaBearing,
  computeHeadingFromEuler,
  computeHeadingFromQuaternion,
  formatPrayerHour,
  getCardinalDirectionLabel,
  getNextPrayerCountdown,
} from '../utils/prayerTimes';
import { parseDateKey } from '../utils/storage';
import { getTranslations } from '../utils/i18n';

interface PrayerTimesQiblaCardProps {
  selectedDate: string;
  language: AppLanguage;
  location: PrayerLocationPrefs;
  onUpdateLocation: (next: PrayerLocationPrefs) => void;
}

type AbsoluteSensorInstance = {
  quaternion?: number[];
  start: () => void;
  stop: () => void;
  addEventListener: (type: string, listener: (ev?: unknown) => void) => void;
  removeEventListener: (type: string, listener: (ev?: unknown) => void) => void;
};

type AbsoluteSensorConstructor = new (opts?: {
  frequency?: number;
  referenceFrame?: 'device' | 'screen';
}) => AbsoluteSensorInstance;

type CompassStatus = 'idle' | 'waiting' | 'active' | 'unavailable' | 'denied' | 'stalled';

export const PrayerTimesQiblaCard: React.FC<PrayerTimesQiblaCardProps> = ({
  selectedDate,
  language,
  location,
  onUpdateLocation,
}) => {
  const t = useMemo(() => getTranslations(language), [language]);
  const [now, setNow] = useState<Date>(() => new Date());
  const [locating, setLocating] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [gpsAccuracyM, setGpsAccuracyM] = useState<number | null>(null);

  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [manualHeading, setManualHeading] = useState<number>(0);
  const [compassActive, setCompassActive] = useState(false);
  const [compassStatus, setCompassStatus] = useState<CompassStatus>('idle');
  const [needsCalibration, setNeedsCalibration] = useState(false);
  const [sensorRestartTick, setSensorRestartTick] = useState(0);

  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState(location.cityId === 'custom' ? location.name : '');
  const [customLat, setCustomLat] = useState(String(location.lat));
  const [customLng, setCustomLng] = useState(String(location.lng));
  const [searchingCity, setSearchingCity] = useState(false);
  const [customError, setCustomError] = useState<string | null>(null);

  const dialRef = useRef<HTMLDivElement | null>(null);
  const roseGroupRef = useRef<SVGGElement | null>(null);
  const needleGroupRef = useRef<SVGGElement | null>(null);
  const dragStartRef = useRef<{ pointerAngle: number; startHeading: number } | null>(null);

  const locationRef = useRef(location);
  locationRef.current = location;
  const gpsAccuracyRef = useRef<number | null>(null);
  gpsAccuracyRef.current = gpsAccuracyM;

  const targetHeadingRef = useRef<number | null>(null);
  const smoothHeadingRef = useRef<number | null>(null);
  const lastUiHeadingRef = useRef<number | null>(null);
  const lastSensorTsRef = useRef<number>(0);
  const activeSourceRef = useRef<'none' | 'generic' | 'event' | 'webkit'>('none');
  const userPausedCompassRef = useRef<boolean>(false);

  const isInIframe = useMemo(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  }, []);

  // Live second ticker for next prayer countdown
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const targetDate = useMemo(() => parseDateKey(selectedDate), [selectedDate]);

  const prayerTimes = useMemo(
    () =>
      calculatePrayerTimes(
        targetDate,
        location.lat,
        location.lng,
        location.method,
        location.asrJuristic
      ),
    [targetDate, location]
  );

  const countdown = useMemo(
    () => getNextPrayerCountdown(now, prayerTimes),
    [now, prayerTimes]
  );

  const qibla = useMemo(
    () => calculateQiblaBearing(location.lat, location.lng),
    [location.lat, location.lng]
  );

  const qiblaBearingRef = useRef(qibla.exactBearingDeg);
  qiblaBearingRef.current = qibla.exactBearingDeg;

  // Apply GPS fix helper (5-decimal precision ~ 1.1m)
  const applyGpsPosition = useCallback(
    (pos: GeolocationPosition, forceUpdate: boolean) => {
      const nextLat = Number(pos.coords.latitude.toFixed(5));
      const nextLng = Number(pos.coords.longitude.toFixed(5));
      const nextAcc = Number.isFinite(pos.coords.accuracy) ? pos.coords.accuracy : null;
      if (!Number.isFinite(nextLat) || !Number.isFinite(nextLng)) return;

      const cur = locationRef.current;
      const latDelta = Math.abs(cur.lat - nextLat);
      const lngDelta = Math.abs(cur.lng - nextLng);
      const movedEnough = latDelta >= 0.0015 || lngDelta >= 0.0015;
      const prevAcc = gpsAccuracyRef.current;
      const accuracyImproved =
        nextAcc !== null && (prevAcc === null || (prevAcc > 100 && nextAcc < prevAcc * 0.5));

      if (nextAcc !== null) {
        setGpsAccuracyM(nextAcc);
      }
      setGpsError(null);

      if (forceUpdate || cur.cityId !== 'gps' || movedEnough || accuracyImproved) {
        onUpdateLocation({
          ...cur,
          cityId: 'gps',
          name: language === 'ur' ? 'موجودہ لوکیشن (GPS)' : 'Current GPS Location',
          lat: nextLat,
          lng: nextLng,
        });
      }
    },
    [language, onUpdateLocation]
  );

  // Continuous live GPS watch when GPS mode is active (keeps coordinates up-to-date while moving or refining satellite fix)
  useEffect(() => {
    if (location.cityId !== 'gps') {
      setGpsAccuracyM(null);
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        applyGpsPosition(pos, false);
      },
      (err) => {
        if (err.code === 1) {
          setGpsError(t.gpsPermissionDeniedMsg);
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [
    location.cityId,
    applyGpsPosition,
    t.gpsPermissionDeniedMsg,
    sensorRestartTick,
  ]);

  // If GPS mode is active and permission is already granted, immediately request an accurate fresh fix on mount
  useEffect(() => {
    if (location.cityId !== 'gps') return;
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    let cancelled = false;

    const refreshIfGranted = async () => {
      try {
        const perm = await navigator.permissions?.query({ name: 'geolocation' });
        if (cancelled || (perm && perm.state !== 'granted')) return;
      } catch {
        // Permissions API unavailable; watchPosition above still listens
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (!cancelled) applyGpsPosition(pos, false);
        },
        () => {
          // Ignore silent refresh errors; user can tap Use GPS explicitly
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    };

    refreshIfGranted();
    return () => {
      cancelled = true;
    };
  }, [location.cityId, applyGpsPosition]);

  // Silent auto-start probe on touch devices (Android) when absolute magnetometer is already accessible
  useEffect(() => {
    if (compassActive || userPausedCompassRef.current) return;
    if (typeof window === 'undefined' || !window.isSecureContext) return;
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    if (!isTouch) return;

    const DevOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (DevOrient && typeof DevOrient.requestPermission === 'function') {
      // iOS 13+ requires an explicit tap gesture before sensor access
      return;
    }

    let cleaned = false;
    const stopProbe = () => {
      if (cleaned) return;
      cleaned = true;
      window.removeEventListener('deviceorientationabsolute', onProbe as EventListener, true);
      window.removeEventListener('deviceorientation', onProbe as EventListener, true);
    };

    const onProbe = (e: DeviceOrientationEvent) => {
      if (e.type === 'deviceorientationabsolute') {
        if (e.absolute !== false && typeof e.alpha === 'number' && Number.isFinite(e.alpha)) {
          stopProbe();
          setCompassActive(true);
        }
        return;
      }
      if (e.absolute === true && typeof e.alpha === 'number' && Number.isFinite(e.alpha)) {
        stopProbe();
        setCompassActive(true);
      }
    };

    window.addEventListener('deviceorientationabsolute', onProbe as EventListener, true);
    window.addEventListener('deviceorientation', onProbe as EventListener, true);
    const probeTimeout = window.setTimeout(stopProbe, 1800);

    return () => {
      window.clearTimeout(probeTimeout);
      stopProbe();
    };
  }, [compassActive]);

  // Resume sensors & GPS cleanly when returning from background/lockscreen on Android
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        if (compassActive || locationRef.current.cityId === 'gps') {
          setSensorRestartTick((n) => n + 1);
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [compassActive]);

  // Real-time 60fps True-North Sensor Engine + Stall Watchdog
  useEffect(() => {
    if (!compassActive) {
      targetHeadingRef.current = null;
      smoothHeadingRef.current = null;
      lastUiHeadingRef.current = null;
      activeSourceRef.current = 'none';
      setNeedsCalibration(false);
      return;
    }

    let cancelled = false;
    setCompassStatus('waiting');
    setNeedsCalibration(false);
    targetHeadingRef.current = null;
    smoothHeadingRef.current = null;
    lastUiHeadingRef.current = null;
    lastSensorTsRef.current = 0;
    activeSourceRef.current = 'none';

    let absSensor: AbsoluteSensorInstance | null = null;
    let absReadingHandler: (() => void) | null = null;
    let absErrorHandler: (() => void) | null = null;
    let rafId = 0;
    let lastFrameTs = performance.now();

    const getScreenAngle = () => {
      if (typeof window !== 'undefined') {
        if (typeof window.screen?.orientation?.angle === 'number') {
          return window.screen.orientation.angle;
        }
        const legacyWindow = window as Window & { orientation?: number };
        if (typeof legacyWindow.orientation === 'number') {
          return legacyWindow.orientation;
        }
      }
      return 0;
    };

    const pushTargetHeading = (
      rawHeading: number,
      source: 'generic' | 'event' | 'webkit',
      lowAccuracy = false
    ) => {
      if (cancelled || !Number.isFinite(rawHeading)) return;
      const nowMs = Date.now();

      // Priority mutex: prefer native deviceorientationabsolute / iOS webkitCompassHeading over generic HAL sensor
      if (
        source === 'generic' &&
        (activeSourceRef.current === 'event' || activeSourceRef.current === 'webkit') &&
        nowMs - lastSensorTsRef.current < 900
      ) {
        return;
      }

      activeSourceRef.current = source;
      lastSensorTsRef.current = nowMs;
      const normalized = ((rawHeading % 360) + 360) % 360;
      targetHeadingRef.current = normalized;

      if (smoothHeadingRef.current === null) {
        smoothHeadingRef.current = normalized;
        lastUiHeadingRef.current = Math.round(normalized) % 360;
        setDeviceHeading(normalized);
        setCompassStatus('active');
      }

      setNeedsCalibration(lowAccuracy);
    };

    // 60fps Animation Loop: smoothly interpolates SVG needle & rose without React render storms
    const animateCompass = (frameTs: number) => {
      if (cancelled) return;
      const dt = Math.min(0.1, Math.max(0.001, (frameTs - lastFrameTs) / 1000));
      lastFrameTs = frameTs;

      const target = targetHeadingRef.current;
      if (target !== null) {
        const prev = smoothHeadingRef.current ?? target;
        const diff = ((target - prev + 540) % 360) - 180;
        // Exponential frame-rate-independent damping (~14 rad/s feels responsive yet steady)
        const factor = 1 - Math.exp(-dt * 14);
        const nextSmooth = ((prev + diff * factor) % 360 + 360) % 360;
        smoothHeadingRef.current = nextSmooth;

        const roseAngle = -nextSmooth;
        const needleAngle = ((qiblaBearingRef.current - nextSmooth) % 360 + 360) % 360;
        roseGroupRef.current?.setAttribute('transform', `rotate(${roseAngle.toFixed(2)} 44 44)`);
        needleGroupRef.current?.setAttribute('transform', `rotate(${needleAngle.toFixed(2)} 44 44)`);

        const rounded = Math.round(nextSmooth) % 360;
        if (lastUiHeadingRef.current !== rounded) {
          lastUiHeadingRef.current = rounded;
          setDeviceHeading(nextSmooth);
        }
      }

      rafId = window.requestAnimationFrame(animateCompass);
    };

    rafId = window.requestAnimationFrame(animateCompass);

    // Priority 1 (Android Chrome / Samsung Internet): deviceorientationabsolute
    const handleAbsolute = (e: DeviceOrientationEvent) => {
      if (e.absolute === false) return;
      if (typeof e.alpha !== 'number' || Number.isNaN(e.alpha)) return;
      const heading = computeHeadingFromEuler(e.alpha, e.beta, e.gamma, getScreenAngle());
      if (heading !== null) {
        pushTargetHeading(heading, 'event', false);
      }
    };

    // Priority 1 (iOS Safari) & absolute-flagged deviceorientation
    const handleOrientation = (e: DeviceOrientationEvent) => {
      const iosEvent = e as DeviceOrientationEvent & {
        webkitCompassHeading?: number;
        webkitCompassAccuracy?: number;
      };

      if (typeof iosEvent.webkitCompassHeading === 'number' && !Number.isNaN(iosEvent.webkitCompassHeading)) {
        const acc = iosEvent.webkitCompassAccuracy;
        const lowAcc = typeof acc === 'number' && (acc < 0 || acc > 35);
        pushTargetHeading(iosEvent.webkitCompassHeading, 'webkit', lowAcc);
        return;
      }

      if (e.absolute === true && typeof e.alpha === 'number' && !Number.isNaN(e.alpha)) {
        const heading = computeHeadingFromEuler(e.alpha, e.beta, e.gamma, getScreenAngle());
        if (heading !== null) {
          pushTargetHeading(heading, 'event', false);
        }
      }
      // NOTE: Deliberately ignore relative (e.absolute === false) events!
      // Relative gyros have no True North reference (alpha=0 is wherever phone started) and cause false Qibla directions.
    };

    window.addEventListener('deviceorientationabsolute', handleAbsolute as EventListener, true);
    window.addEventListener('deviceorientation', handleOrientation, true);

    // Priority 2 fallback: W3C AbsoluteOrientationSensor using stable 'device' referenceFrame + explicit screen angle
    const startGenericSensor = () => {
      const WinWithSensor = window as unknown as {
        AbsoluteOrientationSensor?: AbsoluteSensorConstructor;
      };
      const SensorCtor = WinWithSensor.AbsoluteOrientationSensor;
      if (!SensorCtor) return;

      try {
        const sensor = new SensorCtor({ frequency: 30, referenceFrame: 'device' });
        const onReading = () => {
          const q = sensor.quaternion;
          if (!q || q.length < 4) return;
          const heading = computeHeadingFromQuaternion(q[0], q[1], q[2], q[3], getScreenAngle());
          if (heading !== null) {
            pushTargetHeading(heading, 'generic', false);
          }
        };
        const onError = () => {
          if (activeSourceRef.current === 'generic') {
            activeSourceRef.current = 'none';
          }
        };
        sensor.addEventListener('reading', onReading);
        sensor.addEventListener('error', onError);
        sensor.start();
        absSensor = sensor;
        absReadingHandler = onReading;
        absErrorHandler = onError;
      } catch {
        // Fallback DOM events above handle Android Chrome/Samsung/iOS
      }
    };

    startGenericSensor();

    // Watchdog: detect missing magnetometer (after 3.5s) or frozen sensor stream (after 4.5s silence)
    const initialTimeout = window.setTimeout(() => {
      if (cancelled) return;
      if (lastSensorTsRef.current === 0) {
        setCompassStatus('unavailable');
        setCompassActive(false);
        setDeviceHeading(null);
      }
    }, 3500);

    const stallInterval = window.setInterval(() => {
      if (cancelled) return;
      if (lastSensorTsRef.current > 0 && Date.now() - lastSensorTsRef.current > 4500) {
        setCompassStatus('stalled');
        setCompassActive(false);
        setDeviceHeading(null);
      }
    }, 1000);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(initialTimeout);
      window.clearInterval(stallInterval);
      window.removeEventListener('deviceorientationabsolute', handleAbsolute as EventListener, true);
      window.removeEventListener('deviceorientation', handleOrientation, true);
      if (absSensor) {
        try {
          if (absReadingHandler) absSensor.removeEventListener('reading', absReadingHandler);
          if (absErrorHandler) absSensor.removeEventListener('error', absErrorHandler);
          absSensor.stop();
        } catch {
          // Ignore sensor stop errors
        }
      }
    };
  }, [compassActive, sensorRestartTick]);

  const openCustomEditor = () => {
    setCustomName(location.cityId === 'custom' ? location.name : '');
    setCustomLat(String(location.lat));
    setCustomLng(String(location.lng));
    setCustomError(null);
    setShowCustomForm(true);
  };

  const handleCitySelect = (cityId: string) => {
    if (cityId === 'custom') {
      openCustomEditor();
      return;
    }
    const preset = CITY_PRESETS.find((c) => c.id === cityId);
    if (!preset) return;
    setGpsError(null);
    setGpsAccuracyM(null);
    setShowCustomForm(false);
    onUpdateLocation({
      cityId: preset.id,
      name: language === 'ur' ? preset.nameUr : preset.nameEn,
      lat: preset.lat,
      lng: preset.lng,
      method: preset.defaultMethod,
      asrJuristic: preset.defaultAsr,
    });
  };

  const handleSearchCustomCity = async () => {
    const query = customName.trim();
    if (!query) return;
    setSearchingCity(true);
    setCustomError(null);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
        query
      )}`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error('Search failed');
      const results = (await res.json()) as Array<{
        lat: string;
        lon: string;
        display_name?: string;
      }>;
      if (!results || results.length === 0) {
        setCustomError(t.cityNotFoundMsg);
        return;
      }
      const first = results[0];
      const latNum = Number(Number(first.lat).toFixed(5));
      const lngNum = Number(Number(first.lon).toFixed(5));
      if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) {
        setCustomError(t.cityNotFoundMsg);
        return;
      }
      const cleanName = (first.display_name?.split(',')[0] || query).trim().slice(0, 80);
      setCustomName(cleanName);
      setCustomLat(String(latNum));
      setCustomLng(String(lngNum));
      setGpsAccuracyM(null);
      onUpdateLocation({
        ...location,
        cityId: 'custom',
        name: cleanName,
        lat: latNum,
        lng: lngNum,
      });
      setShowCustomForm(false);
    } catch {
      setCustomError(t.cityNotFoundMsg);
    } finally {
      setSearchingCity(false);
    }
  };

  const handleSaveCustomLocation = (e: React.FormEvent) => {
    e.preventDefault();
    const latNum = Number.parseFloat(customLat);
    const lngNum = Number.parseFloat(customLng);
    if (
      !Number.isFinite(latNum) ||
      !Number.isFinite(lngNum) ||
      latNum < -90 ||
      latNum > 90 ||
      lngNum < -180 ||
      lngNum > 180
    ) {
      setCustomError(t.invalidCoordsMsg);
      return;
    }
    const cleanName = (customName.trim() || `${latNum.toFixed(2)}, ${lngNum.toFixed(2)}`).slice(
      0,
      80
    );
    setCustomError(null);
    setGpsAccuracyM(null);
    onUpdateLocation({
      ...location,
      cityId: 'custom',
      name: cleanName,
      lat: Number(latNum.toFixed(5)),
      lng: Number(lngNum.toFixed(5)),
    });
    setShowCustomForm(false);
  };

  const handleUseGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsError(t.gpsUnsupportedMsg);
      return;
    }
    setLocating(true);
    setGpsError(null);

    const handleGpsFailure = (err: GeolocationPositionError) => {
      setLocating(false);
      if (err.code === 1) {
        setGpsError(t.gpsPermissionDeniedMsg);
      } else if (err.code === 2) {
        setGpsError(t.gpsSignalUnavailableMsg);
      } else {
        setGpsError(t.gpsTimeoutMsg);
      }
    };

    // Try high-accuracy satellite GPS first; fall back cleanly to balanced network fix if indoors/timeout
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        applyGpsPosition(pos, true);
      },
      (err) => {
        if (err.code === 1) {
          handleGpsFailure(err);
          return;
        }
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setLocating(false);
            applyGpsPosition(pos, true);
          },
          handleGpsFailure,
          { enableHighAccuracy: false, timeout: 10000, maximumAge: 30000 }
        );
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  const handleToggleCompass = async () => {
    if (compassActive) {
      userPausedCompassRef.current = true;
      setCompassActive(false);
      setDeviceHeading(null);
      setCompassStatus('idle');
      return;
    }

    userPausedCompassRef.current = false;
    const hasDevOrientation = typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;
    const hasAbsoluteSensor = typeof window !== 'undefined' && 'AbsoluteOrientationSensor' in window;
    if (!hasDevOrientation && !hasAbsoluteSensor) {
      setCompassStatus('unavailable');
      return;
    }

    const DevOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    const DevMotion = window.DeviceMotionEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };

    if (DevOrient && typeof DevOrient.requestPermission === 'function') {
      try {
        const res = await DevOrient.requestPermission();
        if (DevMotion && typeof DevMotion.requestPermission === 'function') {
          await DevMotion.requestPermission().catch(() => 'denied');
        }
        if (res === 'granted') {
          setCompassActive(true);
        } else {
          setCompassStatus('denied');
        }
      } catch {
        setCompassActive(false);
        setCompassStatus('denied');
      }
    } else {
      setCompassActive(true);
    }
  };

  const getPointerAngleFromCenter = (clientX: number, clientY: number): number | null => {
    const el = dialRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rad = Math.atan2(clientX - cx, -(clientY - cy));
    return ((rad * 180) / Math.PI + 360) % 360;
  };

  const handleDialPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (compassActive && deviceHeading !== null) return;
    const angle = getPointerAngleFromCenter(e.clientX, e.clientY);
    if (angle === null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { pointerAngle: angle, startHeading: manualHeading };
  };

  const handleDialPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const angle = getPointerAngleFromCenter(e.clientX, e.clientY);
    if (angle === null) return;
    const delta = angle - dragStartRef.current.pointerAngle;
    const nextHeading = Math.round(((dragStartRef.current.startHeading - delta) % 360 + 360) % 360);
    setManualHeading(nextHeading);
  };

  const handleDialPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    dragStartRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if already released
    }
  };

  const activePreset = CITY_PRESETS.find((c) => c.id === location.cityId);
  const displayCityName = activePreset
    ? language === 'ur'
      ? activePreset.nameUr
      : activePreset.nameEn
    : location.name;

  const isLiveCompassHeading = compassActive && deviceHeading !== null;
  const activeHeading = isLiveCompassHeading ? deviceHeading : manualHeading;
  const isRotatedFromNorth = isLiveCompassHeading || manualHeading !== 0;

  const roseRotation = -activeHeading;
  const qiblaNeedleAngle = ((qibla.exactBearingDeg - activeHeading) % 360 + 360) % 360;
  const angleOffsetFromTop = Math.abs(((qiblaNeedleAngle + 180) % 360) - 180);
  const isAlignedWithQibla =
    !qibla.isAtKaaba && isRotatedFromNorth && angleOffsetFromTop <= 5;
  const cardinalLabel = getCardinalDirectionLabel(qibla.bearingDeg, language);
  const facingCardLabel = getCardinalDirectionLabel(Math.round(activeHeading), language);

  const countdownHours = Math.floor(countdown.remainingMinutes / 60);
  const countdownMins = countdown.remainingMinutes % 60;
  const countdownFormatted = `${String(countdownHours).padStart(2, '0')}:${String(
    countdownMins
  ).padStart(2, '0')}:${String(countdown.remainingSeconds).padStart(2, '0')}`;

  const timeRows: { id: PrayerName | 'sunrise'; label: string; timeStr: string; isNext: boolean }[] = [
    ...PRAYERS_META.map((p) => ({
      id: p.id,
      label: t.prayerNames[p.id],
      timeStr: formatPrayerHour(prayerTimes[p.id]),
      isNext: countdown.prayerId === p.id,
    })),
  ];
  // Insert Sunrise cleanly after Fajr
  timeRows.splice(1, 0, {
    id: 'sunrise',
    label: t.sunriseLabel,
    timeStr: formatPrayerHour(prayerTimes.sunrise),
    isNext: false,
  });

  const sensorErrorMessage =
    compassStatus === 'denied'
      ? t.compassPermissionDenied
      : compassStatus === 'stalled'
      ? t.compassStalled
      : compassStatus === 'unavailable'
      ? t.compassNoMagnetometer
      : null;

  return (
    <section className="rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] p-4 sm:p-5 space-y-4 card-elevated">
      {/* Header + Next Salah Countdown */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/50 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4 text-emerald-800 dark:text-emerald-400" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-emerald-950 dark:text-amber-50">
              {t.prayerTimesTitle}
            </h2>
            <div className="text-xs font-semibold text-stone-600 dark:text-stone-300 flex flex-wrap items-center gap-1.5">
              <MapPin className="w-3 h-3 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span>{displayCityName}</span>
              {location.cityId === 'gps' && gpsAccuracyM !== null && (
                <span dir="ltr" className="text-[11px] font-mono-tabular text-emerald-800 dark:text-emerald-300">
                  ({t.gpsAccuracyLabel(gpsAccuracyM)})
                </span>
              )}
              <button
                type="button"
                onClick={openCustomEditor}
                aria-label={t.customLocationTitle}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 dark:text-amber-300 hover:underline ms-1"
              >
                <Edit3 className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-end">
            <div className="text-[11px] font-semibold text-stone-600 dark:text-stone-300">
              {t.nextPrayerIn(t.prayerNames[countdown.prayerId])}
            </div>
            <div
              dir="ltr"
              className="font-mono-tabular text-base font-bold text-emerald-900 dark:text-amber-300"
            >
              {countdownFormatted}
            </div>
          </div>

          <button
            type="button"
            onClick={handleUseGps}
            disabled={locating}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-stone-50 dark:bg-[#0B1210] hover:border-emerald-700/50 text-xs font-semibold text-stone-800 dark:text-stone-100 transition-colors whitespace-nowrap"
          >
            <LocateFixed
              className={`w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 ${
                locating ? 'animate-spin' : ''
              }`}
            />
            <span>{locating ? t.locatingGps : t.useGpsBtn}</span>
          </button>
        </div>
      </div>

      {gpsError && (
        <div
          role="alert"
          className="rounded-xl border border-amber-300/80 dark:border-amber-800/60 bg-amber-50/75 dark:bg-amber-950/30 px-3 py-2 flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
          <div className="space-y-1">
            <span className="block">{gpsError}</span>
            {isInIframe && typeof window !== 'undefined' && (
              <a
                href={window.location.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 dark:text-amber-300 hover:underline"
              >
                <ExternalLink className="w-3 h-3 shrink-0" />
                <span>{t.compassOpenNewTab}</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* Location + School Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <label className="block">
          <span className="text-[11px] text-stone-500 dark:text-stone-400 block mb-1">
            {t.selectCityLabel}
          </span>
          <select
            value={activePreset ? activePreset.id : location.cityId === 'custom' ? 'custom' : ''}
            onChange={(e) => handleCitySelect(e.target.value)}
            className="w-full min-h-[38px] rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-stone-50 dark:bg-[#0B1210] px-2.5 text-xs text-stone-800 dark:text-stone-100 focus:outline-none focus:border-emerald-700"
          >
            {!activePreset && location.cityId !== 'custom' && (
              <option value="">{location.name}</option>
            )}
            {CITY_PRESETS.map((city) => (
              <option key={city.id} value={city.id}>
                {language === 'ur' ? city.nameUr : city.nameEn}
              </option>
            ))}
            <option value="custom">
              {location.cityId === 'custom'
                ? `${location.name} (${t.customLocationOption.replace(/^\+\s*/, '')})`
                : t.customLocationOption}
            </option>
          </select>
        </label>

        <label className="block">
          <span className="text-[11px] text-stone-500 dark:text-stone-400 block mb-1">
            {t.calcMethodLabel}
          </span>
          <select
            value={location.method}
            onChange={(e) =>
              onUpdateLocation({ ...location, method: e.target.value as CalcMethodId })
            }
            className="w-full min-h-[38px] rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-stone-50 dark:bg-[#0B1210] px-2.5 text-xs text-stone-800 dark:text-stone-100 focus:outline-none focus:border-emerald-700"
          >
            {CALC_METHODS.map((m) => (
              <option key={m.id} value={m.id}>
                {language === 'ur' ? m.labelUr : m.labelEn}
              </option>
            ))}
          </select>
        </label>

        <div>
          <span className="text-[11px] text-stone-500 dark:text-stone-400 block mb-1">
            {t.asrSchoolLabel}
          </span>
          <div className="grid grid-cols-2 gap-1 bg-stone-100 dark:bg-[#0B1210] p-0.5 rounded-xl border border-stone-200/70 dark:border-emerald-950/60">
            <button
              type="button"
              onClick={() => onUpdateLocation({ ...location, asrJuristic: 'hanafi' })}
              className={`min-h-[34px] rounded-lg text-[11px] font-medium transition-colors ${
                location.asrJuristic === 'hanafi'
                  ? 'bg-emerald-800 text-white dark:bg-emerald-700'
                  : 'text-stone-600 dark:text-stone-300'
              }`}
            >
              {t.hanafiLabel}
            </button>
            <button
              type="button"
              onClick={() => onUpdateLocation({ ...location, asrJuristic: 'standard' })}
              className={`min-h-[34px] rounded-lg text-[11px] font-medium transition-colors ${
                location.asrJuristic === 'standard'
                  ? 'bg-emerald-800 text-white dark:bg-emerald-700'
                  : 'text-stone-600 dark:text-stone-300'
              }`}
            >
              {t.standardLabel}
            </button>
          </div>
        </div>
      </div>

      {/* Inline Custom Location Editor */}
      {showCustomForm && (
        <form
          onSubmit={handleSaveCustomLocation}
          className="rounded-xl border border-emerald-200/80 dark:border-emerald-800/50 bg-stone-50/90 dark:bg-[#0B1210] p-3.5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-stone-900 dark:text-stone-100">
              {t.customLocationTitle}
            </span>
            <button
              type="button"
              onClick={() => setShowCustomForm(false)}
              aria-label={t.closeBtn}
              className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-stone-500 hover:bg-stone-200/60 dark:hover:bg-emerald-950/60"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1">
              <label className="block">
                <span className="text-[11px] text-stone-500 dark:text-stone-400 block mb-1">
                  {t.customCityNameLabel}
                </span>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder={t.customCityPlaceholder}
                  maxLength={80}
                  className="w-full min-h-[38px] rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-white dark:bg-[#0F1A17] px-3 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-emerald-700"
                />
              </label>
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={handleSearchCustomCity}
                disabled={searchingCity || !customName.trim()}
                className="w-full sm:w-auto min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-700/40 bg-emerald-50 dark:bg-emerald-950/50 text-xs font-semibold text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100/80 disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5" />
                <span>{searchingCity ? t.searchingCityText : t.searchCityBtn}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 items-end">
            <label className="block">
              <span className="text-[11px] text-stone-500 dark:text-stone-400 block mb-1">
                {t.latitudeLabel}
              </span>
              <input
                type="number"
                step="any"
                dir="ltr"
                value={customLat}
                onChange={(e) => setCustomLat(e.target.value)}
                className="w-full min-h-[38px] rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-white dark:bg-[#0F1A17] px-3 text-xs font-mono-tabular text-stone-900 dark:text-stone-100 focus:outline-none focus:border-emerald-700"
              />
            </label>
            <label className="block">
              <span className="text-[11px] text-stone-500 dark:text-stone-400 block mb-1">
                {t.longitudeLabel}
              </span>
              <input
                type="number"
                step="any"
                dir="ltr"
                value={customLng}
                onChange={(e) => setCustomLng(e.target.value)}
                className="w-full min-h-[38px] rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-white dark:bg-[#0F1A17] px-3 text-xs font-mono-tabular text-stone-900 dark:text-stone-100 focus:outline-none focus:border-emerald-700"
              />
            </label>
            <button
              type="submit"
              className="col-span-2 sm:col-span-1 min-h-[38px] px-4 py-2 rounded-xl bg-emerald-800 text-white text-xs font-semibold hover:bg-emerald-900 dark:bg-emerald-700 transition-colors whitespace-nowrap"
            >
              {t.saveLocationBtn}
            </button>
          </div>

          {customError && (
            <p className="text-[11px] text-amber-800 dark:text-amber-300">{customError}</p>
          )}
        </form>
      )}

      {/* Prayer Times Strip + Interactive Qibla Dial */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center pt-1">
        <div className="md:col-span-8 grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {timeRows.map((row) => (
            <div
              key={row.id}
              className={`relative overflow-hidden rounded-xl p-3 border text-center transition-colors ${
                row.isNext
                  ? 'bg-gradient-to-b from-emerald-800 to-emerald-950 border-amber-400/50 text-white shadow-md dark:from-emerald-700 dark:to-emerald-900'
                  : 'bg-[#F6F4EE] border-[#E4E2DA] text-stone-800 dark:bg-[#0B1210] dark:border-emerald-950/70 dark:text-stone-200'
              }`}
            >
              {row.isNext && (
                <div
                  className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-amber-300/20 via-amber-300 to-amber-300/20"
                  aria-hidden="true"
                />
              )}
              <div
                className={`text-xs font-bold ${
                  row.isNext ? 'text-amber-200' : 'text-stone-600 dark:text-stone-300'
                }`}
              >
                {row.label}
              </div>
              <div dir="ltr" className="font-mono-tabular text-sm font-bold mt-1">
                {row.timeStr}
              </div>
            </div>
          ))}
        </div>

        {/* Qibla Compass Dial */}
        <div
          className={`md:col-span-4 rounded-2xl border p-3.5 space-y-2.5 transition-colors ${
            isAlignedWithQibla
              ? 'border-emerald-500 bg-gradient-to-br from-emerald-50 to-amber-50/40 dark:from-emerald-950/65 dark:to-emerald-900/35 dark:border-emerald-500 shadow-sm'
              : 'border-[#E4E2DA] dark:border-emerald-950/70 bg-gradient-to-br from-[#F7F5EE] to-[#F1EFE7] dark:from-[#0C1512] dark:to-[#08100E]'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div
              ref={dialRef}
              onPointerDown={handleDialPointerDown}
              onPointerMove={handleDialPointerMove}
              onPointerUp={handleDialPointerUp}
              onPointerCancel={handleDialPointerUp}
              title={t.compassManualHint}
              className={`relative w-24 h-24 shrink-0 flex items-center justify-center touch-none select-none ${
                isLiveCompassHeading ? '' : 'cursor-grab active:cursor-grabbing'
              }`}
            >
              <svg viewBox="0 0 88 88" className="w-24 h-24" aria-hidden="true">
                {/* Top reference notch (points where top edge of phone is facing) */}
                <polygon
                  points="44,1 47,7 41,7"
                  fill={isAlignedWithQibla ? '#059669' : '#B45309'}
                />
                {/* Outer brass bezel ring */}
                <circle
                  cx="44"
                  cy="44"
                  r="37"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.9"
                  strokeOpacity="0.35"
                  className="text-amber-700 dark:text-amber-400"
                />
                {/* Inner dial ring */}
                <circle
                  cx="44"
                  cy="44"
                  r="34"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={isAlignedWithQibla ? '2.2' : '1.4'}
                  className={
                    isAlignedWithQibla
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-stone-300 dark:text-emerald-900'
                  }
                />

                {/* Rotating Cardinal Rose + 24 degree ticks */}
                <g ref={roseGroupRef} transform={`rotate(${roseRotation.toFixed(2)} 44 44)`}>
                  {Array.from({ length: 24 }, (_, idx) => (
                    <line
                      key={idx}
                      x1="44"
                      y1="8"
                      x2="44"
                      y2={idx % 6 === 0 ? '11.5' : '10'}
                      stroke="currentColor"
                      strokeWidth={idx % 6 === 0 ? '1.4' : '0.7'}
                      strokeOpacity={idx % 6 === 0 ? '0.75' : '0.35'}
                      className="text-amber-800 dark:text-amber-300"
                      transform={`rotate(${idx * 15} 44 44)`}
                    />
                  ))}
                  <text
                    x="44"
                    y="19"
                    textAnchor="middle"
                    fontSize="8.5"
                    fontWeight="800"
                    fill="#B45309"
                  >
                    N
                  </text>
                  <text
                    x="70"
                    y="47"
                    textAnchor="middle"
                    fontSize="7"
                    fontWeight="700"
                    fill="currentColor"
                    className="text-stone-500 dark:text-stone-400"
                  >
                    E
                  </text>
                  <text
                    x="44"
                    y="74"
                    textAnchor="middle"
                    fontSize="7"
                    fontWeight="700"
                    fill="currentColor"
                    className="text-stone-500 dark:text-stone-400"
                  >
                    S
                  </text>
                  <text
                    x="18"
                    y="47"
                    textAnchor="middle"
                    fontSize="7"
                    fontWeight="700"
                    fill="currentColor"
                    className="text-stone-500 dark:text-stone-400"
                  >
                    W
                  </text>
                </g>

                {/* Qibla Pointer Needle */}
                <g ref={needleGroupRef} transform={`rotate(${qiblaNeedleAngle.toFixed(2)} 44 44)`}>
                  <polygon points="44,14 49,44 44,39 39,44" fill="#065F46" />
                  <polygon points="44,74 48,44 44,49 40,44" fill="#D4AF37" fillOpacity="0.65" />
                  <rect
                    x="41.5"
                    y="12"
                    width="5"
                    height="5"
                    rx="1"
                    fill="#D4AF37"
                    stroke="#064E3B"
                    strokeWidth="0.8"
                  />
                  <circle cx="44" cy="44" r="3.2" fill="#D4AF37" />
                </g>
              </svg>
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-950 dark:text-amber-50">
                <Compass className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
                <span className="truncate">{t.qiblaDirectionLabel}</span>
              </div>
              {qibla.isAtKaaba ? (
                <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  {t.atKaabaLabel}
                </div>
              ) : (
                <>
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    <span
                      dir="ltr"
                      className="font-mono-tabular text-base font-bold text-emerald-900 dark:text-emerald-300"
                    >
                      {qibla.bearingDeg}°
                    </span>
                    <span className="text-xs font-bold text-stone-800 dark:text-stone-100">
                      {cardinalLabel}
                    </span>
                  </div>
                  <div className="text-[11px] font-medium text-stone-600 dark:text-stone-300">
                    {t.distanceToKaaba(qibla.distanceKm.toLocaleString())}
                  </div>
                </>
              )}
              {isRotatedFromNorth && (
                <div className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 font-mono-tabular">
                  {t.compassFacingLabel(Math.round(activeHeading) % 360, facingCardLabel)}
                </div>
              )}
              {isAlignedWithQibla && (
                <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                  {t.qiblaAlignedLabel}
                </div>
              )}
              <button
                type="button"
                onClick={handleToggleCompass}
                className={`mt-1 min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-bold transition-colors ${
                  compassActive
                    ? 'border-amber-400/70 bg-amber-50/80 text-amber-800 dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-300'
                    : 'border-emerald-700/35 bg-emerald-50/80 text-emerald-900 hover:bg-emerald-100/80 dark:border-emerald-700/60 dark:bg-emerald-950/40 dark:text-emerald-200'
                }`}
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>
                  {compassStatus === 'waiting'
                    ? t.compassWaiting
                    : compassActive
                      ? t.compassLive
                      : t.enableCompassBtn}
                </span>
              </button>
            </div>
          </div>

          {/* Calibration Hint when device magnetic field needs Figure-8 calibration */}
          {compassActive && needsCalibration && (
            <p className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 pt-1">
              {t.compassCalibrationHint}
            </p>
          )}

          {/* Sensor Status / Honest Fallback Controls (never shows uncalibrated relative gyro as True North) */}
          {!isLiveCompassHeading && (
            <div className="pt-2 border-t border-stone-200/70 dark:border-emerald-950/60 space-y-1.5">
              <div className="flex items-start justify-between gap-2 text-[11px]">
                <span
                  className={`font-semibold ${
                    sensorErrorMessage
                      ? 'text-amber-900 dark:text-amber-300'
                      : 'text-stone-600 dark:text-stone-300'
                  }`}
                >
                  {sensorErrorMessage ?? t.compassManualHint}
                </span>
                {manualHeading !== 0 && (
                  <button
                    type="button"
                    onClick={() => setManualHeading(0)}
                    className="inline-flex items-center gap-1 font-bold text-emerald-800 dark:text-amber-300 hover:underline shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{t.compassResetNorth}</span>
                  </button>
                )}
              </div>
              <input
                type="range"
                min={0}
                max={359}
                value={manualHeading}
                dir="ltr"
                onChange={(e) => setManualHeading(Number(e.target.value))}
                aria-label={t.compassManualHint}
                className="w-full h-1.5 accent-emerald-800 dark:accent-amber-400 cursor-pointer"
              />
              {(compassStatus === 'unavailable' || compassStatus === 'denied') &&
                isInIframe &&
                typeof window !== 'undefined' && (
                  <a
                    href={window.location.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 dark:text-amber-300 hover:underline pt-0.5"
                  >
                    <ExternalLink className="w-3 h-3 shrink-0" />
                    <span>{t.compassOpenNewTab}</span>
                  </a>
                )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
