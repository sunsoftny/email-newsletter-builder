"use client";

// The editing view: the email as blocks you select, edit in place, drag to
// reorder and drop new blocks onto. It approximates the email; the exact
// output comes from renderHtml.
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDown, ArrowUp, Copy, GripVertical, Play, X } from "lucide-react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";

import { BLOCK_LABELS, BOXABLE, fillSample, isHttpUrl, isLightColor, SOCIAL_LABELS, youtubeThumbnail, type Block, type Box, type Column } from "../blocks";
import { textColorFor } from "../render";
import { blockId, CanvasDrop, useDropAt, type DragData } from "./dnd";
import { useInsertable } from "./insert";

type Change = (block: Block, merge?: string) => void;

/** A textarea that looks like the email text it edits. */
function InlineText({ value, onChange, style, label, mergeKey, format }: {
  value: string;
  onChange: (v: string) => void;
  style?: CSSProperties;
  label: string;
  mergeKey: string;
  /** Allows **bold**, *italic* and links (the buttons and Ctrl/Cmd + B, I, K). */
  format?: boolean;
}) {
  const insertable = useInsertable(onChange, { format });
  return (
    <textarea
      aria-label={label}
      value={value}
      rows={1}
      data-merge={mergeKey}
      onChange={(e) => onChange(e.target.value)}
      {...insertable}
      style={style}
      className="enb-inline"
    />
  );
}

const BODY_TEXT: CSSProperties = { fontSize: 15, lineHeight: "24px", color: "#33343a" };

function BlockBody({ block, index, onChange, firstName }: { block: Block; index: number; onChange: Change; firstName: string }) {
  const key = `block-${index}`;
  switch (block.type) {
    case "heading":
      return (
        <InlineText
          label={`Heading ${index + 1}`}
          mergeKey={key}
          value={block.text}
          onChange={(text) => onChange({ ...block, text }, key)}
          style={{ fontSize: block.level === 1 ? 22 : 17, lineHeight: block.level === 1 ? "30px" : "24px", fontWeight: 600, color: "#0e0e11", textAlign: block.align ?? "left" }}
        />
      );
    case "text":
      return (
        <InlineText
          label={`Text ${index + 1}`}
          mergeKey={key}
          format
          value={block.text}
          onChange={(text) => onChange({ ...block, text }, key)}
          style={{ ...BODY_TEXT, textAlign: block.align ?? "left" }}
        />
      );
    case "quote":
      return (
        <div className="enb-quote">
          <InlineText
            label={`Quote ${index + 1}`}
            mergeKey={key}
            format
            value={block.text}
            onChange={(text) => onChange({ ...block, text }, key)}
            style={{ fontSize: 17, lineHeight: "26px", fontStyle: "italic", color: "#0e0e11" }}
          />
          {block.cite && <div className="enb-quote-cite">— {block.cite}</div>}
        </div>
      );
    case "list": {
      const Tag = block.style === "number" ? "ol" : "ul";
      return (
        <Tag className="enb-list" style={BODY_TEXT}>
          {block.items.map((item, i) => (
            <li key={i}>
              <InlineText
                label={`List ${index + 1} item ${i + 1}`}
                mergeKey={`${key}-${i}`}
                format
                value={item}
                onChange={(v) => onChange({ ...block, items: block.items.map((x, j) => (j === i ? v : x)) }, `${key}-${i}`)}
                style={BODY_TEXT}
              />
            </li>
          ))}
        </Tag>
      );
    }
    case "video": {
      const thumb = isHttpUrl(block.thumbnail ?? "") ? block.thumbnail : youtubeThumbnail(block.url);
      return (
        <div className="enb-video">
          {thumb ? (
            <div className="enb-video-thumb">
              <img src={thumb} alt={block.alt || "Play the video"} className="enb-image" />
              <span className="enb-video-play" aria-hidden>
                <Play />
              </span>
            </div>
          ) : (
            <div className="enb-image-empty">Video · paste a YouTube link, or a link and a thumbnail, in the panel</div>
          )}
          <div className="enb-video-link">&#9654;&nbsp;Watch the video</div>
        </div>
      );
    }
    case "menu":
      return (
        <div className="enb-menu" style={{ textAlign: block.align === "left" ? "left" : "center" }}>
          {block.links.map((l, i) => (
            <span key={i}>
              {i > 0 && <span className="enb-menu-sep">&nbsp;&nbsp;|&nbsp;&nbsp;</span>}
              <span className="enb-menu-link">{l.label || "Link"}</span>
            </span>
          ))}
        </div>
      );
    case "image":
      return block.url ? (
        <img
          src={block.url}
          alt={block.alt ?? ""}
          className="enb-image"
          style={block.width ? { maxWidth: block.width, marginLeft: block.align === "left" ? 0 : "auto", marginRight: "auto" } : undefined}
        />
      ) : (
        <div className="enb-image-empty">Image · upload one or paste a URL in the panel</div>
      );
    case "button": {
      const color = block.color ?? "#2a64e0";
      const align = block.align ?? "left";
      return (
        <div style={{ textAlign: align === "center" ? "center" : "left" }}>
          <span
            className="enb-button-preview"
            style={{ background: color, color: textColorFor(color), borderRadius: block.radius ?? 6, display: align === "full" ? "block" : "inline-block" }}
          >
            {fillSample(block.label, firstName) || "Button"}
          </span>
        </div>
      );
    }
    case "columns":
      return (
        <div className="enb-columns">
          {block.columns.map((col, c) => {
            const set = (patch: Column) => onChange({ ...block, columns: block.columns.map((x, j) => (j === c ? { ...x, ...patch } : x)) }, `${key}-${c}`);
            return (
              <div key={c} className="enb-column">
                <InlineText label={`Column ${c + 1} heading`} mergeKey={`${key}-${c}h`} value={col.heading ?? ""} onChange={(heading) => set({ heading })} style={{ fontSize: 15, fontWeight: 600, color: "#0e0e11" }} />
                <InlineText label={`Column ${c + 1} text`} mergeKey={`${key}-${c}t`} format value={col.text ?? ""} onChange={(text) => set({ text })} style={BODY_TEXT} />
              </div>
            );
          })}
        </div>
      );
    case "social":
      return (
        <div className="enb-social" style={{ textAlign: block.align === "left" ? "left" : "center" }}>
          {block.links.length === 0
            ? "Add a link in the panel"
            : block.links.map((l, i) => (
                <span key={i}>
                  {i > 0 && <span className="enb-social-dot"> · </span>}
                  <span className="enb-social-link">{SOCIAL_LABELS[l.network]}</span>
                </span>
              ))}
        </div>
      );
    case "divider":
      return <div className="enb-divider" />;
    case "spacer":
      return <div className="enb-spacer" style={{ height: block.height ?? 24 }} />;
    case "footer":
      return (
        <div className="enb-footer-preview">
          <InlineText label="Footer text" mergeKey={key} value={block.text ?? ""} onChange={(text) => onChange({ ...block, text }, key)} style={{ textAlign: "center", fontSize: 12, color: "#6c6d77" }} />
          {block.address && <div>{block.address}</div>}
          <span className="enb-underline">Unsubscribe</span>
        </div>
      );
  }
}

/** The block's box (background and padding), as the email will show it. */
function BoxPreview({ block, children }: { block: Block; children: ReactNode }) {
  const { background, padding } = block as Box;
  if (!BOXABLE.includes(block.type) || (background === undefined && padding === undefined)) return <>{children}</>;
  const bg = isLightColor(background) ? background : undefined;
  return (
    <div className="enb-box" style={{ background: bg, padding: padding ?? 16, borderRadius: bg ? 6 : undefined }}>
      {children}
    </div>
  );
}

/** One block on the canvas: selection outline, toolbar and a drag grip. The
 * footer is pinned: it stays last, so it neither drags nor takes drops. */
function CanvasBlock({ block, index: i, last, selected, pinned, onSelect, onMove, onDelete, onDuplicate, children }: {
  block: Block;
  index: number;
  last: boolean;
  selected: boolean;
  pinned?: boolean;
  onSelect: (i: number) => void;
  onMove: (i: number, by: -1 | 1) => void;
  onDelete: (i: number) => void;
  onDuplicate?: (i: number) => void;
  children: ReactNode;
}) {
  const dropAt = useDropAt();
  const { setNodeRef, setActivatorNodeRef, listeners, transform, transition, isDragging } = useSortable({
    id: blockId(i),
    data: { kind: "block", index: i } satisfies DragData,
    disabled: Boolean(pinned),
  });
  const drop = dropAt === i ? "before" : dropAt === i + 1 && last ? "after" : undefined;
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      data-block-index={i}
      data-selected={selected || undefined}
      data-dragging={isDragging || undefined}
      data-drop={drop}
      role="group"
      aria-label={`${BLOCK_LABELS[block.type]} block${selected ? ", selected" : ""}`}
      tabIndex={0}
      onFocus={(e) => e.target === e.currentTarget && onSelect(i)}
      onClick={() => onSelect(i)}
      className="enb-block"
    >
      {!pinned && (
        // Pointer only (see dnd.tsx); keyboard users move blocks with Alt+Arrow.
        <button
          ref={setActivatorNodeRef}
          type="button"
          tabIndex={-1}
          aria-hidden
          title="Drag to reorder"
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          className="enb-grip"
        >
          <GripVertical aria-hidden />
        </button>
      )}
      {selected && (
        <>
          <span className="enb-block-label">{BLOCK_LABELS[block.type]}</span>
          <span className="enb-block-tools">
            {([[-1, "Move block up", ArrowUp], [1, "Move block down", ArrowDown]] as const).map(([by, label, Icon]) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                disabled={(by === -1 && i === 0) || (by === 1 && last)}
                onClick={(e) => {
                  e.stopPropagation();
                  onMove(i, by);
                }}
                className="enb-tool"
              >
                <Icon aria-hidden />
              </button>
            ))}
            {onDuplicate && !pinned && (
              <button
                type="button"
                aria-label="Duplicate block"
                title="Duplicate (Ctrl or ⌘ + D)"
                onClick={(e) => {
                  e.stopPropagation();
                  onDuplicate(i);
                }}
                className="enb-tool"
              >
                <Copy aria-hidden />
              </button>
            )}
            <button
              type="button"
              aria-label="Delete block"
              data-danger
              onClick={(e) => {
                e.stopPropagation();
                onDelete(i);
              }}
              className="enb-tool"
            >
              <X aria-hidden />
            </button>
          </span>
        </>
      )}
      {children}
    </div>
  );
}

export type CanvasProps = {
  blocks: Block[];
  selected: number | null;
  onSelect: (i: number | null) => void;
  onChange: (i: number, block: Block, merge?: string) => void;
  onMove: (i: number, by: -1 | 1) => void;
  onDelete: (i: number) => void;
  /** Shows a Duplicate button on the selected block. */
  onDuplicate?: (i: number) => void;
  onKeyDown: (e: KeyboardEvent) => void;
  /** Shown in place of {{first_name}} in button labels. */
  firstName: string;
  /** Rendered under the email, e.g. an "Add block" button. */
  addBlock?: ReactNode;
};

/** The email, editable. Must be inside BuilderDnd. */
export function Canvas({ blocks, selected, onSelect, onChange, onMove, onDelete, onDuplicate, onKeyDown, firstName, addBlock }: CanvasProps) {
  const body = blocks.map((b, i) => [b, i] as const).filter(([b]) => b.type !== "footer");
  const footer = blocks.map((b, i) => [b, i] as const).find(([b]) => b.type === "footer");
  const frame = (b: Block, i: number) => ({
    block: b,
    index: i,
    last: i === blocks.length - 1,
    selected: selected === i,
    onSelect,
    onMove,
    onDelete,
    onDuplicate,
    children: (
      <BoxPreview block={b}>
        <BlockBody block={b} index={i} onChange={(nb, m) => onChange(i, nb, m)} firstName={firstName} />
      </BoxPreview>
    ),
  });

  return (
    <div className="enb-canvas-wrap" onKeyDown={onKeyDown}>
      <CanvasDrop className="enb-canvas">
        <div className="enb-canvas-body">
          {body.length === 0 && <p className="enb-canvas-empty">Drag blocks here, or click one in the panel.</p>}
          <SortableContext items={body.map(([, i]) => blockId(i))} strategy={verticalListSortingStrategy}>
            {body.map(([b, i]) => (
              <CanvasBlock key={i} {...frame(b, i)} />
            ))}
          </SortableContext>
        </div>
        <div className="enb-canvas-footer">
          {footer ? (
            <CanvasBlock pinned {...frame(footer[0], footer[1])} />
          ) : (
            <p className="enb-standard-footer">
              You are receiving this because you subscribed. <span className="enb-underline">Unsubscribe</span>
              <small>Standard footer. Add a Footer block to change it.</small>
            </p>
          )}
        </div>
      </CanvasDrop>
      {addBlock}
    </div>
  );
}
