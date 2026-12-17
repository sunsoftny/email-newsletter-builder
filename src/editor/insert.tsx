"use client";

// Variable insertion: a variable goes in at the cursor of the text field or
// text block focused last.
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";

type Field = HTMLInputElement | HTMLTextAreaElement;
/** Where the next variable goes: a text field, or the code editor (CodeMirror). */
export type InsertTarget = { insert: (text: string) => void; connected: () => boolean };

function fieldTarget(el: Field, set: (value: string) => void): InsertTarget {
  return {
    connected: () => el.isConnected,
    insert: (text) => {
      const start = el.selectionStart ?? el.value.length;
      const end = el.selectionEnd ?? el.value.length;
      set(el.value.slice(0, start) + text + el.value.slice(end));
      const caret = start + text.length;
      requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(caret, caret);
      });
    },
  };
}

const Ctx = createContext<{ register: (t: InsertTarget) => void; insert: (text: string) => void; ready: boolean } | null>(null);

export function InsertProvider({ children }: { children: ReactNode }) {
  const target = useRef<InsertTarget | null>(null);
  const [ready, setReady] = useState(false);
  const register = useCallback((t: InsertTarget) => {
    target.current = t;
    setReady(true);
  }, []);
  const insert = useCallback((text: string) => {
    const t = target.current;
    if (t?.connected()) t.insert(text);
  }, []);
  const value = useMemo(() => ({ register, insert, ready }), [register, insert, ready]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Spread on an input/textarea that variables may be inserted into. */
export function useInsertable(set: (value: string) => void) {
  const ctx = useContext(Ctx);
  return { onFocus: (e: { currentTarget: Field }) => ctx?.register(fieldTarget(e.currentTarget, set)) };
}

/** For editors that are not a text field: register a target on focus. */
export function useInsertRegister() {
  return useContext(Ctx)?.register;
}

export function useInsert() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useInsert needs InsertProvider");
  return ctx;
}
