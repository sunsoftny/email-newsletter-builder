"use client";

// Variable insertion and inline formatting: a variable goes in at the cursor
// of the text field or text block focused last, and the formatting buttons
// wrap that field's selection.
import { createContext, useCallback, useContext, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { applyFormat, shortcut, type FormatKind } from "./format";

type Field = HTMLInputElement | HTMLTextAreaElement;
/** Where the next variable goes: a text field, or the code editor (CodeMirror). Only fields that allow it can be formatted. */
export type InsertTarget = { insert: (text: string) => void; connected: () => boolean; format?: (kind: FormatKind) => void };

/** Replaces the field's text, then selects start..end once React has re-rendered it. */
function replace(el: Field, set: (value: string) => void, value: string, start: number, end: number) {
  set(value);
  requestAnimationFrame(() => {
    el.focus();
    el.setSelectionRange(start, end);
  });
}

function fieldTarget(el: Field, set: (value: string) => void, formattable: boolean): InsertTarget {
  const selection = () => [el.selectionStart ?? el.value.length, el.selectionEnd ?? el.value.length] as const;
  return {
    connected: () => el.isConnected,
    insert: (text) => {
      const [start, end] = selection();
      const caret = start + text.length;
      replace(el, set, el.value.slice(0, start) + text + el.value.slice(end), caret, caret);
    },
    format: formattable
      ? (kind) => {
          const f = applyFormat(el.value, ...selection(), kind);
          replace(el, set, f.value, f.start, f.end);
        }
      : undefined,
  };
}

type Context = { register: (t: InsertTarget) => void; insert: (text: string) => void; format: (kind: FormatKind) => void; ready: boolean };
const Ctx = createContext<Context | null>(null);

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
  const format = useCallback((kind: FormatKind) => {
    const t = target.current;
    if (t?.connected()) t.format?.(kind);
  }, []);
  const value = useMemo(() => ({ register, insert, format, ready }), [register, insert, format, ready]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/**
 * Spread on an input/textarea that variables may be inserted into. With
 * `format`, the formatting buttons and Ctrl/Cmd + B, I, K work in it too.
 */
export function useInsertable(set: (value: string) => void, { format = false } = {}) {
  const ctx = useContext(Ctx);
  return {
    onFocus: (e: { currentTarget: Field }) => ctx?.register(fieldTarget(e.currentTarget, set, format)),
    onKeyDown: format
      ? (e: KeyboardEvent<Field>) => {
          const kind = shortcut(e);
          if (!kind) return;
          e.preventDefault();
          fieldTarget(e.currentTarget, set, true).format?.(kind);
        }
      : undefined,
  };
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
