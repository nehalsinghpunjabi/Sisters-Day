'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AmbientScore } from '@/lib/audio';

type AudioApi = {
  enabled: boolean;
  toggle: () => void;
  /** Schedules the burn texture. No-ops while muted. */
  crackle: (seconds: number) => void;
};

const AudioContext = createContext<AudioApi | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const scoreRef = useRef<AmbientScore | null>(null);
  const [enabled, setEnabled] = useState(false);

  // The score is only constructed on first use, inside a user gesture,
  // so no AudioContext is created for a visitor who never unmutes.
  const score = useCallback(() => {
    if (!scoreRef.current) scoreRef.current = new AmbientScore();
    return scoreRef.current;
  }, []);

  const toggle = useCallback(() => {
    const s = score();
    if (s.enabled) {
      s.disable();
      setEnabled(false);
    } else {
      void s.enable();
      setEnabled(true);
    }
  }, [score]);

  const crackle = useCallback(
    (seconds: number) => scoreRef.current?.crackle(seconds),
    []
  );

  // Duck the music when the tab is hidden, restore when it returns.
  useEffect(() => {
    const onVisibility = () => {
      const s = scoreRef.current;
      if (!s) return;
      if (document.hidden) s.disable();
      else if (enabled) void s.enable();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [enabled]);

  useEffect(() => () => scoreRef.current?.destroy(), []);

  const value = useMemo<AudioApi>(
    () => ({ enabled, toggle, crackle }),
    [enabled, toggle, crackle]
  );

  return (
    <AudioContext.Provider value={value}>{children}</AudioContext.Provider>
  );
}

export function useAudio(): AudioApi {
  const ctx = useContext(AudioContext);
  if (!ctx) throw new Error('useAudio must be used inside <AudioProvider>');
  return ctx;
}
