"use client";

import { useCallback, useRef, useState } from "react";

export const HISTORY_LIMIT = 50;

type State<T> = { past: T[]; present: T; future: T[] };

/** Undo and redo over a value (the blocks array), up to HISTORY_LIMIT steps. */
export function useHistory<T>(initial: T) {
  const [state, setState] = useState<State<T>>({ past: [], present: initial, future: [] });
  const last = useRef<{ key: string; at: number } | null>(null);
  /**
   * `merge`: changes with the same key less than a second apart are one step
   * (typing in a field is one undo, not one per key).
   */
  const set = useCallback((next: T | ((prev: T) => T), merge?: string) => {
    const now = Date.now();
    const joins = Boolean(merge && last.current?.key === merge && now - last.current.at < 1000);
    last.current = merge ? { key: merge, at: now } : null;
    setState((s) => {
      const value = typeof next === "function" ? (next as (p: T) => T)(s.present) : next;
      if (Object.is(value, s.present)) return s;
      if (joins) return { ...s, present: value, future: [] };
      return { past: [...s.past, s.present].slice(-HISTORY_LIMIT), present: value, future: [] };
    });
  }, []);
  /** Replace without a history step (loading from the server). */
  const reset = useCallback((value: T) => setState({ past: [], present: value, future: [] }), []);
  const undo = useCallback(() => {
    last.current = null; // the next keystroke starts a new step
    setState((s) =>
      s.past.length
        ? { past: s.past.slice(0, -1), present: s.past[s.past.length - 1], future: [s.present, ...s.future] }
        : s,
    );
  }, []);
  const redo = useCallback(
    () => setState((s) => (s.future.length ? { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1) } : s)),
    [],
  );
  return { value: state.present, set, reset, undo, redo, canUndo: state.past.length > 0, canRedo: state.future.length > 0 };
}
