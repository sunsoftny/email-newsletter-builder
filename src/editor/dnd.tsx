"use client";

// Drag and drop, on dnd-kit: drag a palette block onto the email, or drag a
// block by its grip to reorder. Pointer only: keyboard users have Alt+Arrow
// and the Move up/down buttons on the selected block, and a keyboard sensor
// would fight the canvas's own arrow keys.
import {
  closestCenter,
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type Active,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type DragMoveEvent,
  type Over,
} from "@dnd-kit/core";
import {
  Columns2,
  Heading,
  Image,
  List,
  Menu,
  Minus,
  MoveVertical,
  PanelBottom,
  Pilcrow,
  Quote,
  RectangleHorizontal,
  Share2,
  SquarePlay,
  type LucideIcon,
} from "lucide-react";
import { createContext, useContext, useState, type CSSProperties, type ReactNode } from "react";

import { BLOCK_LABELS, type Block, type BlockType } from "../blocks";

export const CANVAS_ID = "canvas";
export const blockId = (i: number) => `block:${i}`;

export type DragData = { kind: "new"; type: BlockType } | { kind: "block"; index: number };

/** Where a new block being dragged would land (for the insertion line). */
const DropAtContext = createContext<number | null>(null);
export const useDropAt = () => useContext(DropAtContext);

// Blocks win over the canvas around them, but only while the pointer is over
// the email: letting go anywhere else drops nothing.
const collision: CollisionDetection = (args) => {
  const canvas = args.droppableContainers.filter((c) => c.id === CANVAS_ID);
  const blocks = args.droppableContainers.filter((c) => c.id !== CANVAS_ID);
  const inside = pointerWithin({ ...args, droppableContainers: canvas });
  if (args.pointerCoordinates && inside.length === 0) return [];
  const near = closestCenter({ ...args, droppableContainers: blocks });
  return near.length ? near : inside;
};

const dataOf = (x: Active | Over | null) => x?.data.current as DragData | undefined;

/** The index a drop at `over` means: before or after the block's middle. */
function landing(active: Active, over: Over | null, bodyEnd: number) {
  if (!over) return null;
  const target = dataOf(over);
  if (target?.kind !== "block") return over.id === CANVAS_ID ? bodyEnd : null;
  const rect = active.rect.current.translated;
  const y = rect ? rect.top + rect.height / 2 : over.rect.top;
  return y > over.rect.top + over.rect.height / 2 ? target.index + 1 : target.index;
}

/** Wrap the palette and the canvas in this so blocks can be dragged between them. */
export function BuilderDnd({ blocks, onDropNew, onReorder, children }: {
  blocks: Block[];
  onDropNew: (type: BlockType, at: number) => void;
  onReorder: (from: number, to: number) => void;
  children: ReactNode;
}) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));
  const [dragging, setDragging] = useState<DragData | null>(null);
  const [dropAt, setDropAt] = useState<number | null>(null);
  // New blocks go above the footer, which stays last.
  const footer = blocks.findIndex((b) => b.type === "footer");
  const bodyEnd = footer === -1 ? blocks.length : footer;
  const label = (d?: DragData) => (d ? `${BLOCK_LABELS[d.kind === "new" ? d.type : blocks[d.index].type]} block` : "Block");

  const move = ({ active, over }: DragMoveEvent) => {
    if (dataOf(active)?.kind === "new") setDropAt(landing(active, over, bodyEnd));
  };
  const end = ({ active, over }: DragEndEvent) => {
    const data = dataOf(active);
    setDragging(null);
    setDropAt(null);
    if (data?.kind === "new") {
      const at = landing(active, over, bodyEnd);
      if (at != null) onDropNew(data.type, Math.min(at, bodyEnd));
    } else if (data?.kind === "block") {
      const target = dataOf(over);
      if (target?.kind === "block") onReorder(data.index, target.index);
    }
  };
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${label(dataOf(active))}.`,
    onDragOver: ({ active, over }) => {
      const target = dataOf(over);
      return target?.kind === "block" ? `${label(dataOf(active))} is over position ${target.index + 1}.` : undefined;
    },
    onDragEnd: ({ active, over }) => (over ? `Dropped ${label(dataOf(active))}.` : `${label(dataOf(active))} was not dropped.`),
    onDragCancel: ({ active }) => `Cancelled dragging ${label(dataOf(active))}.`,
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collision}
      accessibility={{ announcements }}
      onDragStart={({ active }) => setDragging(dataOf(active) ?? null)}
      onDragMove={move}
      onDragEnd={end}
      onDragCancel={() => {
        setDragging(null);
        setDropAt(null);
      }}
    >
      <DropAtContext.Provider value={dropAt}>{children}</DropAtContext.Provider>
      <DragOverlay dropAnimation={null}>
        {dragging?.kind === "new" && <div className="enb-drag-overlay">{BLOCK_LABELS[dragging.type]}</div>}
      </DragOverlay>
    </DndContext>
  );
}

export const BLOCK_ICONS: Record<BlockType, LucideIcon> = {
  heading: Heading,
  text: Pilcrow,
  image: Image,
  button: RectangleHorizontal,
  columns: Columns2,
  social: Share2,
  quote: Quote,
  list: List,
  video: SquarePlay,
  menu: Menu,
  divider: Minus,
  spacer: MoveVertical,
  footer: PanelBottom,
};

/** A palette button: click inserts, drag drops onto the email. */
export function PaletteItem({ type, onInsert }: { type: BlockType; onInsert: () => void }) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: `new:${type}`, data: { kind: "new", type } satisfies DragData });
  const Icon = BLOCK_ICONS[type];
  return (
    <button
      ref={setNodeRef}
      type="button"
      // Pointer only: Enter and Space keep clicking (inserting) the block.
      {...listeners}
      onClick={onInsert}
      data-dragging={isDragging || undefined}
      className="enb-palette-item"
    >
      <Icon aria-hidden />
      {BLOCK_LABELS[type]}
    </button>
  );
}

export function CanvasDrop({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const { setNodeRef } = useDroppable({ id: CANVAS_ID });
  return (
    <div ref={setNodeRef} className={className} style={style}>
      {children}
    </div>
  );
}
