"use client";

import { Plus } from "lucide-react";
import { useState, type ReactNode } from "react";

import { BLOCK_LABELS, STARTER, VARIABLES, type Block } from "../blocks";
import { Canvas } from "./canvas";
import { BuilderDnd } from "./dnd";
import { InsertProvider } from "./insert";
import { Palette, Variables } from "./palette";
import { BlockSettings, type UploadImage } from "./settings";
import { useBlockEditor, type Notify } from "./use-block-editor";

export type NewsletterEditorProps = {
  /** The blocks to start with. Defaults to a short starter newsletter. Read once, when the editor mounts. */
  defaultValue?: Block[];
  /** Called after every change, including undo and redo. */
  onChange?: (blocks: Block[]) => void;
  /** Enables image upload; resolve to the uploaded image's public URL. */
  onUploadImage?: UploadImage;
  /** Short messages for the user. Defaults to an aria-live region inside the editor. */
  notify?: Notify;
  /** Called when an image upload fails. */
  onError?: (error: unknown) => void;
  /** Variables offered for insertion. */
  variables?: string[];
  /** Shown in place of {{first_name}} in button labels. */
  sampleFirstName?: string;
  /** Extra content at the top of the left panel (e.g. subject and sender fields). */
  sidebar?: ReactNode;
  className?: string;
};

/**
 * The whole editor in one component: blocks and variables on the left, the
 * email in the middle, the selected block's settings on the right. Import
 * "email-newsletter-builder/styles.css" once in your app.
 */
export function NewsletterEditor(props: NewsletterEditorProps) {
  return (
    <InsertProvider>
      <Editor {...props} />
    </InsertProvider>
  );
}

function Editor({ defaultValue = STARTER, onChange, onUploadImage, notify, onError, variables = VARIABLES, sampleFirstName = "Jane", sidebar, className }: NewsletterEditorProps) {
  const [message, setMessage] = useState<{ text: string; tone?: "info" | "danger" } | null>(null);
  const editor = useBlockEditor({ initial: defaultValue, onChange, notify: notify ?? ((text, tone) => setMessage({ text, tone })) });
  const { blocks, selected, selectedBlock } = editor;
  return (
    <BuilderDnd blocks={blocks} onDropNew={(type, at) => editor.insertBlock(type, at)} onReorder={editor.reorder}>
      <div className={className ? `enb-root ${className}` : "enb-root"}>
        <aside aria-label="Blocks" className="enb-panel enb-panel-left">
          {sidebar}
          <h2 className="enb-panel-title">Blocks</h2>
          <Palette onInsert={(type) => editor.insertBlock(type)} />
          <h2 className="enb-panel-title">Personalise</h2>
          <Variables variables={variables} />
        </aside>
        <main className="enb-stage">
          <div className="enb-toolbar">
            <button type="button" onClick={editor.undo} disabled={!editor.canUndo}>Undo</button>
            <button type="button" onClick={editor.redo} disabled={!editor.canRedo}>Redo</button>
            {!notify && (
              <span role="status" aria-label="Editor messages" className={message?.tone === "danger" ? "enb-error" : "enb-note"}>
                {message?.text}
              </span>
            )}
          </div>
          <Canvas
            blocks={blocks}
            selected={selected}
            onSelect={editor.setSelected}
            onChange={editor.updateBlock}
            onMove={editor.moveBlock}
            onDelete={editor.deleteBlock}
            onKeyDown={editor.onCanvasKey}
            firstName={sampleFirstName}
            addBlock={
              <button type="button" className="enb-add-block" onClick={() => editor.insertBlock("text", blocks.length)}>
                <Plus aria-hidden /> Add block
              </button>
            }
          />
        </main>
        <aside aria-label="Settings" className="enb-panel enb-panel-right">
          {selectedBlock ? (
            <>
              <h2 className="enb-panel-title">{BLOCK_LABELS[selectedBlock.type]}</h2>
              <BlockSettings
                block={selectedBlock}
                onChange={(b, merge) => editor.updateBlock(selected!, b, merge && `${merge}-${selected}`)}
                onUploadImage={onUploadImage}
                onError={onError}
              />
            </>
          ) : (
            <p className="enb-note">Select a block to change its settings. Arrow keys move between blocks, Alt+arrows reorder, Delete removes.</p>
          )}
        </aside>
      </div>
    </BuilderDnd>
  );
}
