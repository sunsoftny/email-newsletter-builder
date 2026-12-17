"use client";

// A choice of starting layouts, each drawn as a small sketch of its blocks.
import type { Block } from "../blocks";
import { LAYOUTS, type Layout } from "../layouts";

/** One shape per block: enough to tell the layouts apart at a glance. */
function Sketch({ blocks }: { blocks: Block[] }) {
  const shown = blocks.filter((b) => b.type !== "footer");
  return (
    <div className="enb-sketch" aria-hidden>
      {shown.length === 0 && <span className="enb-sketch-empty" />}
      {shown.map((b, i) => (
        <span key={i} data-testid="sketch-block" data-type={b.type} data-level={b.type === "heading" ? (b.level ?? 1) : undefined} data-align={b.type === "button" ? (b.align ?? "left") : undefined} className="enb-sketch-block">
          {b.type === "columns" && (
            <>
              <i />
              <i />
            </>
          )}
        </span>
      ))}
      <span className="enb-sketch-footer" />
    </div>
  );
}

export type LayoutPickerProps = {
  /** Called with a copy of the chosen layout, safe to edit. */
  onPick: (layout: Layout) => void;
  /** Defaults to LAYOUTS. */
  layouts?: Layout[];
};

/** A grid of starting layouts to begin a newsletter from. */
export function LayoutPicker({ onPick, layouts = LAYOUTS }: LayoutPickerProps) {
  return (
    <div className="enb-layouts">
      {layouts.map((layout) => (
        <button
          key={layout.id}
          type="button"
          aria-label={`${layout.name}: ${layout.description}`}
          onClick={() => onPick(structuredClone(layout))}
          className="enb-layout"
        >
          <Sketch blocks={layout.blocks} />
          <span className="enb-layout-name">{layout.name}</span>
          <span className="enb-layout-description">{layout.description}</span>
        </button>
      ))}
    </div>
  );
}
