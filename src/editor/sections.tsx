"use client";

// Saved sections: blocks kept for reuse across newsletters (a header, a
// sign-off). The host app stores them; the editor lists, inserts and saves.
import { Trash2 } from "lucide-react";
import { useState } from "react";

import type { Block } from "../blocks";

export type SavedSection = { id: string; name: string; blocks: Block[] };

export const MAX_SECTION_NAME = 80;

/** The saved sections, each inserted with a click. */
export function SavedSections({ sections, onInsert, onDelete }: {
  sections: SavedSection[];
  onInsert: (section: SavedSection) => void;
  /** Shows a delete button on each section. */
  onDelete?: (section: SavedSection) => void;
}) {
  if (sections.length === 0) {
    return <p className="enb-note">None yet. Select a block and choose “Save as section” to reuse it.</p>;
  }
  return (
    <ul className="enb-sections" aria-label="Saved sections">
      {sections.map((s) => (
        <li key={s.id} className="enb-section-row">
          <button type="button" title={`Insert ${s.name}`} onClick={() => onInsert(s)} className="enb-section-insert">
            {s.name}
          </button>
          {onDelete && (
            <button type="button" aria-label={`Delete section ${s.name}`} onClick={() => onDelete(s)} className="enb-icon-button">
              <Trash2 aria-hidden />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Saves the given blocks as a named section. If onSave throws, the form stays open to try again. */
export function SaveSection({ blocks, onSave }: { blocks: Block[]; onSave: (name: string, blocks: Block[]) => void | Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="enb-text-button">
        Save as section
      </button>
    );
  }
  const submit = async () => {
    const trimmed = name.trim();
    if (!trimmed || saving) return;
    setSaving(true);
    try {
      await onSave(trimmed, blocks);
      setOpen(false);
      setName("");
    } catch {
      // The host reports the error; the name stays so it can be saved again.
    } finally {
      setSaving(false);
    }
  };
  return (
    <form
      className="enb-save-section"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <input
        aria-label="Section name"
        autoFocus
        value={name}
        maxLength={MAX_SECTION_NAME}
        placeholder="e.g. Header"
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        className="enb-input"
      />
      <button type="submit" disabled={!name.trim() || saving} className="enb-text-button">
        Save
      </button>
    </form>
  );
}
