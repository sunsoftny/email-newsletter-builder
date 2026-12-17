"use client";

import { PALETTE, VARIABLES, type BlockType } from "../blocks";
import { PaletteItem } from "./dnd";
import { useInsert } from "./insert";

/** The blocks to add: click to insert after the selection, or drag onto the email. Must be inside BuilderDnd. */
export function Palette({ onInsert, types = PALETTE }: { onInsert: (type: BlockType) => void; types?: BlockType[] }) {
  return (
    <div className="enb-palette">
      {types.map((type) => (
        <PaletteItem key={type} type={type} onInsert={() => onInsert(type)} />
      ))}
    </div>
  );
}

/** Buttons that insert a variable at the cursor of the text field focused last. Must be inside InsertProvider. */
export function Variables({ variables = VARIABLES }: { variables?: string[] }) {
  const { insert, ready } = useInsert();
  return (
    <div className="enb-variables">
      {variables.map((v) => (
        <button
          key={v}
          type="button"
          disabled={!ready}
          // Keep the focus (and the cursor) in the text field.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => insert(v)}
          title={ready ? `Insert ${v}` : "Click into a text field first"}
          className="enb-variable"
        >
          {v}
        </button>
      ))}
    </div>
  );
}
