// Inline formatting in a text field: wraps the selection in the markup the
// renderer understands (**bold**, *italic*, [label](https://link)).

export type FormatKind = "bold" | "italic" | "link";

/** The text after formatting, and what to select next. */
export type Formatted = { value: string; start: number; end: number };

const MARKERS = { bold: "**", italic: "*" } as const;
const PLACEHOLDERS: Record<FormatKind, string> = { bold: "bold text", italic: "italic text", link: "link text" };
const LINK_PLACEHOLDER = "https://";

/** Whether `value` has `marker` just outside start..end (a single * that is part of ** does not count). */
function wrapped(value: string, start: number, end: number, marker: string) {
  if (value.slice(start - marker.length, start) !== marker || value.slice(end, end + marker.length) !== marker) return false;
  if (marker === "*") return value.slice(start - 2, start) !== "**" || value.slice(start - 3, start) === "***";
  return true;
}

/**
 * Formats value[start..end]. Spaces at the edges of the selection stay
 * outside the markers (markup next to a space would not render). Bold and
 * italic come off again when the selection is already wrapped. With nothing
 * selected, a placeholder is inserted and selected, to type over; a link
 * selects its https:// so the address can be pasted straight in.
 */
export function applyFormat(value: string, start: number, end: number, kind: FormatKind): Formatted {
  let s = start;
  let e = end;
  while (s < e && /\s/.test(value[s])) s++;
  while (e > s && /\s/.test(value[e - 1])) e--;
  const selected = value.slice(s, e);
  const before = value.slice(0, s);
  const after = value.slice(e);

  if (kind === "link") {
    const label = selected || PLACEHOLDERS.link;
    const at = s + 1 + label.length + 2; // after "[label]("
    return {
      value: `${before}[${label}](${LINK_PLACEHOLDER})${after}`,
      ...(selected ? { start: at, end: at + LINK_PLACEHOLDER.length } : { start: s + 1, end: s + 1 + label.length }),
    };
  }

  const marker = MARKERS[kind];
  const m = marker.length;
  if (selected && wrapped(value, s, e, marker)) {
    return { value: value.slice(0, s - m) + selected + value.slice(e + m), start: s - m, end: e - m };
  }
  const inner = selected || PLACEHOLDERS[kind];
  return { value: before + marker + inner + marker + after, start: s + m, end: s + m + inner.length };
}

/** The formatting a key press asks for: Ctrl or Cmd with B, I or K. */
export function shortcut(e: { key: string; ctrlKey: boolean; metaKey: boolean; altKey: boolean; shiftKey: boolean }): FormatKind | null {
  if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return null;
  return ({ b: "bold", i: "italic", k: "link" } as const)[e.key.toLowerCase() as "b" | "i" | "k"] ?? null;
}
