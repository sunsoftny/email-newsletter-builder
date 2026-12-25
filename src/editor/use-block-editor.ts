"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";

import { MAX_BLOCKS, newBlock, type Block, type BlockType } from "../blocks";
import { useHistory } from "../history";

export type Notify = (message: string, tone?: "info" | "danger") => void;

export type BlockEditorOptions = {
  /** The blocks to start with. */
  initial: Block[];
  /** Called after every change the user makes, including undo and redo. */
  onChange?: (blocks: Block[]) => void;
  /** Short messages for the user ("Block deleted. Undo with Ctrl/Cmd+Z."). */
  notify?: Notify;
};

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT");
}

const focusBlock = (i: number) =>
  requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-block-index="${i}"]`)?.focus());

/**
 * The editing state of a newsletter: the blocks, the selection, undo and
 * redo (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z or Ctrl/Cmd+Y anywhere on the page), and
 * the canvas keyboard: arrows move the selection, Alt+arrows reorder, Delete
 * removes, Ctrl/Cmd+D duplicates, Enter edits, Escape deselects.
 */
export function useBlockEditor({ initial, onChange, notify }: BlockEditorOptions) {
  const history = useHistory<Block[]>(initial);
  const blocks = history.value;
  const [selected, setSelected] = useState<number | null>(null);

  // Report user changes once React has the new value.
  const dirty = useRef(false);
  const onChangeRef = useRef(onChange);
  const notifyRef = useRef(notify);
  const can = useRef({ undo: false, redo: false });
  useEffect(() => {
    onChangeRef.current = onChange;
    notifyRef.current = notify;
    can.current = { undo: history.canUndo, redo: history.canRedo };
  });
  useEffect(() => {
    if (!dirty.current) return;
    dirty.current = false;
    onChangeRef.current?.(blocks);
  }, [blocks]);

  const { set, undo: historyUndo, redo: historyRedo, reset: historyReset } = history;
  const change = useCallback(
    (next: (prev: Block[]) => Block[], merge?: string) => {
      dirty.current = true;
      set(next, merge);
    },
    [set],
  );
  // Only a real step counts as a change; undo with nothing to undo is a no-op.
  const undo = useCallback(() => {
    if (!can.current.undo) return;
    dirty.current = true;
    historyUndo();
  }, [historyUndo]);
  const redo = useCallback(() => {
    if (!can.current.redo) return;
    dirty.current = true;
    historyRedo();
  }, [historyRedo]);
  /** Replace the blocks without an undo step or an onChange call (e.g. after loading). */
  const reset = useCallback((value: Block[]) => historyReset(value), [historyReset]);

  const insertBlock = (type: BlockType, at?: number) => {
    if (blocks.length >= MAX_BLOCKS) return notifyRef.current?.(`A newsletter can have at most ${MAX_BLOCKS} blocks.`, "danger");
    if (type === "footer" && blocks.some((b) => b.type === "footer")) return notifyRef.current?.("There is already a footer block.", "danger");
    // The footer stays last: other blocks go above it, wherever they were asked for.
    const footer = blocks.findIndex((b) => b.type === "footer");
    const bodyEnd = footer === -1 ? blocks.length : footer;
    const wanted = at ?? (selected != null ? selected + 1 : bodyEnd);
    const index = type === "footer" ? blocks.length : Math.min(wanted, bodyEnd);
    change((prev) => [...prev.slice(0, index), newBlock(type), ...prev.slice(index)]);
    setSelected(index);
  };

  /** Insert several blocks (e.g. a saved section) after the selection, above the footer. Footers in them are skipped. */
  const insertBlocks = (items: Block[], at?: number) => {
    const fresh = items.filter((b) => b.type !== "footer").map((b) => JSON.parse(JSON.stringify(b)) as Block);
    if (fresh.length === 0) return;
    if (blocks.length + fresh.length > MAX_BLOCKS) return notifyRef.current?.(`A newsletter can have at most ${MAX_BLOCKS} blocks.`, "danger");
    const footer = blocks.findIndex((b) => b.type === "footer");
    const bodyEnd = footer === -1 ? blocks.length : footer;
    const index = Math.min(at ?? (selected != null ? selected + 1 : bodyEnd), bodyEnd);
    change((prev) => [...prev.slice(0, index), ...fresh, ...prev.slice(index)]);
    setSelected(index);
  };

  /** Copy a block to just below itself. The footer can't be copied: there is only one. */
  const duplicateBlock = (i: number) => {
    const block = blocks[i];
    if (!block || block.type === "footer") return;
    if (blocks.length >= MAX_BLOCKS) return notifyRef.current?.(`A newsletter can have at most ${MAX_BLOCKS} blocks.`, "danger");
    change((prev) => [...prev.slice(0, i + 1), JSON.parse(JSON.stringify(prev[i])) as Block, ...prev.slice(i + 1)]);
    setSelected(i + 1);
    focusBlock(i + 1);
  };

  const updateBlock = (i: number, block: Block, merge?: string) => change((prev) => prev.map((x, j) => (j === i ? block : x)), merge);

  const moveBlock = (i: number, by: -1 | 1) => {
    const j = i + by;
    if (j < 0 || j >= blocks.length) return;
    change((prev) => {
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
    setSelected(j);
    focusBlock(j);
  };

  const reorder = (from: number, to: number) => {
    if (from === to) return;
    change((prev) => {
      const next = [...prev];
      const [b] = next.splice(from, 1);
      next.splice(to, 0, b);
      return next;
    });
    setSelected(to);
  };

  const deleteBlock = (i: number) => {
    change((prev) => prev.filter((_, j) => j !== i));
    setSelected(blocks.length > 1 ? Math.min(i, blocks.length - 2) : null);
    notifyRef.current?.("Block deleted. Undo with Ctrl/Cmd+Z.");
  };

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      const k = e.key.toLowerCase();
      if (k === "z" || k === "y") {
        e.preventDefault();
        if (k === "y" || e.shiftKey) redo();
        else undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  const onCanvasKey = (e: KeyboardEvent) => {
    if (isTyping(e.target) || selected == null) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "d") {
      // Instead of the browser's bookmark shortcut.
      e.preventDefault();
      duplicateBlock(selected);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const by = e.key === "ArrowDown" ? 1 : -1;
      if (e.altKey) return moveBlock(selected, by);
      const next = Math.min(blocks.length - 1, Math.max(0, selected + by));
      setSelected(next);
      focusBlock(next);
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      deleteBlock(selected);
    } else if (e.key === "Enter") {
      e.preventDefault();
      document.querySelector<HTMLElement>(`[data-block-index="${selected}"] textarea`)?.focus();
    } else if (e.key === "Escape") {
      setSelected(null);
    }
  };

  return {
    blocks,
    selected,
    setSelected,
    selectedBlock: selected != null ? (blocks[selected] ?? null) : null,
    insertBlock,
    insertBlocks,
    duplicateBlock,
    updateBlock,
    moveBlock,
    reorder,
    deleteBlock,
    onCanvasKey,
    undo,
    redo,
    reset,
    canUndo: history.canUndo,
    canRedo: history.canRedo,
  };
}

export type BlockEditor = ReturnType<typeof useBlockEditor>;
