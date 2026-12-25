"use client";

// Settings for the selected block.
import { cloneElement, isValidElement, useEffect, useId, useState, type ReactElement, type ReactNode } from "react";

import { ArrowDown, ArrowUp, Bold, Italic, Link, Plus, X } from "lucide-react";

import {
  BOX_COLORS,
  BOXABLE,
  BUTTON_COLORS,
  isLightColor,
  isHttpUrl,
  MAX_LIST_ITEMS,
  MAX_MENU_LINKS,
  MAX_SOCIAL_LINKS,
  SOCIAL_LABELS,
  SOCIAL_NETWORKS,
  type Block,
  type Box,
  type HeadingBlock,
  type ImageBlock,
  type ListBlock,
  type MenuBlock,
  type SocialBlock,
  type SocialNetwork,
  type TextAlign,
  type TextBlock,
  type VideoBlock,
  youtubeThumbnail,
} from "../blocks";
import type { FormatKind } from "./format";
import { useInsert, useInsertable } from "./insert";

type Change = (block: Block, merge?: string) => void;

/** Label above, help below; an error replaces the help. */
export function Field({ label, help, error, children }: { label: ReactNode; help?: ReactNode; error?: string | null; children: ReactElement<Record<string, unknown>> }) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error || help;
  const control = isValidElement(children)
    ? cloneElement(children, { id, "aria-describedby": note ? noteId : undefined, "aria-invalid": error ? true : undefined })
    : children;
  return (
    <div className="enb-field">
      <label htmlFor={id} className="enb-label">{label}</label>
      {control}
      {note && <p id={noteId} className={error ? "enb-error" : "enb-help"}>{note}</p>}
    </div>
  );
}

function Segmented<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="enb-field">
      <div className="enb-label">{label}</div>
      <div role="radiogroup" aria-label={label} className="enb-segmented">
        {options.map(([v, text]) => (
          <button key={String(v)} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Bold, italic and link for the text field focused last (Ctrl/Cmd + B, I, K work there too). */
function FormatBar() {
  const { format } = useInsert();
  const buttons: [FormatKind, string, typeof Bold][] = [["bold", "Bold", Bold], ["italic", "Italic", Italic], ["link", "Link", Link]];
  return (
    <div className="enb-field">
      <div role="toolbar" aria-label="Formatting" className="enb-format-bar">
        {buttons.map(([kind, label, Icon]) => (
          <button
            key={kind}
            type="button"
            aria-label={label}
            title={`${label} (Ctrl or ⌘ + ${label[0] === "L" ? "K" : label[0]})`}
            // Keep the focus, and the selection, in the text being formatted.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => format(kind)}
            className="enb-icon-button"
          >
            <Icon aria-hidden />
          </button>
        ))}
      </div>
      <p className="enb-help">
        Select text, then choose a style. Or type <code>**bold**</code>, <code>*italic*</code> or <code>[label](https://…)</code>.
      </p>
    </div>
  );
}

function TextSetting({ label, value, onChange, multiline, help, format }: { label: string; value: string; onChange: (v: string) => void; multiline?: boolean; help?: ReactNode; format?: boolean }) {
  const insertable = useInsertable(onChange, { format });
  return (
    <Field label={label} help={help}>
      {multiline ? (
        <textarea className="enb-textarea" value={value} onChange={(e) => onChange(e.target.value)} {...insertable} />
      ) : (
        <input className="enb-input" value={value} onChange={(e) => onChange(e.target.value)} {...insertable} />
      )}
    </Field>
  );
}

function UrlSetting({ label, value, onChange, optional }: { label: string; value: string; onChange: (v: string) => void; optional?: boolean }) {
  const bad = Boolean(value) && !isHttpUrl(value);
  return (
    <Field label={label} help={optional ? "Optional." : undefined} error={bad || (!optional && !value) ? "Enter a link starting with https://" : null}>
      <input type="url" value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://" className="enb-input enb-mono" />
    </Field>
  );
}

/** Uploads an image and resolves to its public URL. */
export type UploadImage = (file: File) => Promise<string>;

const UPLOAD_HELP = "PNG, JPEG or GIF. Shown up to 536px wide.";
const FULL_WIDTH = 536;

function ImageSettings({ block, onChange, onUploadImage, onError, uploadHelp = UPLOAD_HELP }: { block: ImageBlock; onChange: Change; onUploadImage?: UploadImage; onError?: (error: unknown) => void; uploadHelp?: ReactNode }) {
  const [uploading, setUploading] = useState(false);
  return (
    <>
      {onUploadImage && (
        <Field label="Image" help={uploadHelp}>
          <input
            type="file"
            accept="image/png,image/jpeg,image/gif"
            aria-label="Upload image"
            disabled={uploading}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setUploading(true);
              try {
                onChange({ ...block, url: await onUploadImage(file) });
              } catch (error) {
                onError?.(error);
              } finally {
                setUploading(false);
              }
            }}
            className="enb-input"
          />
        </Field>
      )}
      <UrlSetting label="Image URL" value={block.url} onChange={(url) => onChange({ ...block, url }, "image-url")} />
      <TextSetting label="Alt text" value={block.alt ?? ""} onChange={(alt) => onChange({ ...block, alt }, "image-alt")} help="Describes the image for screen readers and when images are off." />
      <UrlSetting label="Link" optional value={block.link ?? ""} onChange={(link) => onChange({ ...block, link: link || null }, "image-link")} />
      <Field label={`Width · ${block.width ?? FULL_WIDTH}px`} help={(block.width ?? FULL_WIDTH) === FULL_WIDTH ? "Full width. Narrower suits logos and icons." : "Shrinks to fit on phones."}>
        <input
          type="range"
          min={80}
          max={FULL_WIDTH}
          value={block.width ?? FULL_WIDTH}
          onChange={(e) => {
            const width = Number(e.target.value);
            // Full width is the default, so it is stored as no width (and no alignment).
            const { width: _w, align, ...rest } = block;
            onChange(width === FULL_WIDTH ? rest : { ...rest, width, ...(align ? { align } : {}) }, "image-width");
          }}
          className="enb-range"
        />
      </Field>
      {(block.width ?? FULL_WIDTH) < FULL_WIDTH && (
        <Segmented label="Alignment" value={block.align ?? "center"} options={[["left", "Left"], ["center", "Center"]]} onChange={(align) => onChange({ ...block, align })} />
      )}
    </>
  );
}

function SocialSettings({ block, onChange }: { block: SocialBlock; onChange: Change }) {
  const setLink = (i: number, patch: Partial<SocialBlock["links"][number]>, merge?: string) =>
    onChange({ ...block, links: block.links.map((l, j) => (j === i ? { ...l, ...patch } : l)) }, merge);
  // The next network not used yet, so "Add link" offers something new.
  const unused = SOCIAL_NETWORKS.find((n) => !block.links.some((l) => l.network === n)) ?? "website";
  return (
    <>
      <fieldset className="enb-fieldset">
        <legend className="enb-legend">Links</legend>
        {block.links.map((l, i) => {
          const bad = !isHttpUrl(l.url);
          return (
            <div key={i} className="enb-social-row">
              <select
                aria-label={`Link ${i + 1} network`}
                value={l.network}
                onChange={(e) => setLink(i, { network: e.target.value as SocialNetwork })}
                className="enb-input"
              >
                {SOCIAL_NETWORKS.map((n) => (
                  <option key={n} value={n}>{SOCIAL_LABELS[n]}</option>
                ))}
              </select>
              <input
                type="url"
                aria-label={`Link ${i + 1} URL`}
                aria-invalid={bad || undefined}
                value={l.url}
                placeholder="https://"
                onChange={(e) => setLink(i, { url: e.target.value }, `s-social${i}`)}
                className="enb-input enb-mono"
              />
              {block.links.length > 1 && (
                <button
                  type="button"
                  aria-label={`Remove link ${i + 1}`}
                  onClick={() => onChange({ ...block, links: block.links.filter((_, j) => j !== i) })}
                  className="enb-icon-button"
                >
                  <X aria-hidden />
                </button>
              )}
            </div>
          );
        })}
        {block.links.some((l) => !isHttpUrl(l.url)) && <p className="enb-error">Enter each link starting with https://</p>}
        <button
          type="button"
          disabled={block.links.length >= MAX_SOCIAL_LINKS}
          onClick={() => onChange({ ...block, links: [...block.links, { network: unused, url: "https://" }] })}
          className="enb-text-button"
        >
          <Plus aria-hidden /> Add link
        </button>
      </fieldset>
      <Segmented label="Alignment" value={block.align ?? "center"} options={[["left", "Left"], ["center", "Center"]]} onChange={(align) => onChange({ ...block, align })} />
    </>
  );
}

/** Left is the default, so it is stored as no alignment. */
function AlignSetting({ block, onChange }: { block: HeadingBlock | TextBlock; onChange: Change }) {
  return (
    <Segmented<TextAlign>
      label="Alignment"
      value={block.align ?? "left"}
      options={[["left", "Left"], ["center", "Center"], ["right", "Right"]]}
      onChange={(align) => {
        const { align: _a, ...rest } = block;
        onChange(align === "left" ? rest : { ...rest, align });
      }}
    />
  );
}

/** One list item: formatted text, with move and remove buttons. */
function ListItem({ index, value, count, onChange, onMove, onRemove }: {
  index: number;
  value: string;
  count: number;
  onChange: (v: string) => void;
  onMove: (by: -1 | 1) => void;
  onRemove: () => void;
}) {
  const insertable = useInsertable(onChange, { format: true });
  return (
    <div className="enb-item-row">
      <input aria-label={`Item ${index + 1}`} value={value} onChange={(e) => onChange(e.target.value)} {...insertable} className="enb-input" />
      <button type="button" aria-label={`Move item ${index + 1} up`} disabled={index === 0} onClick={() => onMove(-1)} className="enb-icon-button">
        <ArrowUp aria-hidden />
      </button>
      <button type="button" aria-label={`Move item ${index + 1} down`} disabled={index === count - 1} onClick={() => onMove(1)} className="enb-icon-button">
        <ArrowDown aria-hidden />
      </button>
      {count > 1 && (
        <button type="button" aria-label={`Remove item ${index + 1}`} onClick={onRemove} className="enb-icon-button">
          <X aria-hidden />
        </button>
      )}
    </div>
  );
}

function ListSettings({ block, onChange }: { block: ListBlock; onChange: Change }) {
  const set = (items: string[], merge?: string) => onChange({ ...block, items }, merge);
  return (
    <>
      <FormatBar />
      <fieldset className="enb-fieldset">
        <legend className="enb-legend">Items</legend>
        {block.items.map((item, i) => (
          <ListItem
            key={i}
            index={i}
            value={item}
            count={block.items.length}
            onChange={(v) => set(block.items.map((x, j) => (j === i ? v : x)), `s-item${i}`)}
            onMove={(by) => {
              const next = [...block.items];
              [next[i], next[i + by]] = [next[i + by], next[i]];
              set(next);
            }}
            onRemove={() => set(block.items.filter((_, j) => j !== i))}
          />
        ))}
        {block.items.some((item) => !item.trim()) && <p className="enb-error">Fill in or remove the empty items.</p>}
        <button type="button" disabled={block.items.length >= MAX_LIST_ITEMS} onClick={() => set([...block.items, "New item"])} className="enb-text-button">
          <Plus aria-hidden /> Add item
        </button>
      </fieldset>
      <Segmented label="Style" value={block.style ?? "bullet"} options={[["bullet", "Bullets"], ["number", "Numbers"]]} onChange={(style) => onChange({ ...block, style })} />
    </>
  );
}

function VideoSettings({ block, onChange }: { block: VideoBlock; onChange: Change }) {
  const youtube = youtubeThumbnail(block.url);
  const thumb = block.thumbnail ?? "";
  const badThumb = Boolean(thumb) && !isHttpUrl(thumb);
  const needThumb = !thumb && !youtube;
  return (
    <>
      <UrlSetting label="Video link" value={block.url} onChange={(url) => onChange({ ...block, url }, "s-video-url")} />
      <Field
        label="Thumbnail URL"
        help={youtube ? "Optional: the YouTube thumbnail is used when this is empty." : "The image people click. Paste a YouTube link above to use its thumbnail."}
        error={badThumb ? "Enter a link starting with https://" : needThumb && block.url ? "Add a thumbnail, or use a YouTube link." : null}
      >
        <input
          type="url"
          value={thumb}
          placeholder="https://"
          onChange={(e) => {
            const { thumbnail: _t, ...rest } = block;
            onChange(e.target.value ? { ...rest, thumbnail: e.target.value } : rest, "s-video-thumb");
          }}
          className="enb-input enb-mono"
        />
      </Field>
      <TextSetting label="Alt text" value={block.alt ?? ""} onChange={(alt) => onChange({ ...block, alt }, "s-video-alt")} help="Describes the video for screen readers. Defaults to “Play the video”." />
      <p className="enb-note">Email can't play video, so the thumbnail links to it with “Watch the video” underneath.</p>
    </>
  );
}

function MenuSettings({ block, onChange }: { block: MenuBlock; onChange: Change }) {
  const setLink = (i: number, patch: Partial<MenuBlock["links"][number]>, merge?: string) =>
    onChange({ ...block, links: block.links.map((l, j) => (j === i ? { ...l, ...patch } : l)) }, merge);
  return (
    <>
      <fieldset className="enb-fieldset">
        <legend className="enb-legend">Links</legend>
        {block.links.map((l, i) => (
          <div key={i} className="enb-menu-row">
            <input aria-label={`Link ${i + 1} label`} value={l.label} maxLength={40} onChange={(e) => setLink(i, { label: e.target.value }, `s-menu-l${i}`)} className="enb-input" />
            <input
              type="url"
              aria-label={`Link ${i + 1} URL`}
              aria-invalid={!isHttpUrl(l.url) || undefined}
              value={l.url}
              placeholder="https://"
              onChange={(e) => setLink(i, { url: e.target.value }, `s-menu-u${i}`)}
              className="enb-input enb-mono"
            />
            {block.links.length > 1 ? (
              <button type="button" aria-label={`Remove link ${i + 1}`} onClick={() => onChange({ ...block, links: block.links.filter((_, j) => j !== i) })} className="enb-icon-button">
                <X aria-hidden />
              </button>
            ) : (
              <span />
            )}
          </div>
        ))}
        {block.links.some((l) => !l.label.trim()) && <p className="enb-error">Give each link a label.</p>}
        {block.links.some((l) => !isHttpUrl(l.url)) && <p className="enb-error">Enter each link starting with https://</p>}
        <button
          type="button"
          disabled={block.links.length >= MAX_MENU_LINKS}
          onClick={() => onChange({ ...block, links: [...block.links, { label: "Link", url: "https://" }] })}
          className="enb-text-button"
        >
          <Plus aria-hidden /> Add link
        </button>
      </fieldset>
      <Segmented label="Alignment" value={block.align ?? "center"} options={[["left", "Left"], ["center", "Center"]]} onChange={(align) => onChange({ ...block, align })} />
    </>
  );
}

export type BlockSettingsProps = {
  block: Block;
  onChange: Change;
  /** Enables the upload field on image blocks. */
  onUploadImage?: UploadImage;
  /** Called when an upload fails. */
  onError?: (error: unknown) => void;
  /** Help under the upload field, e.g. your size limit. */
  uploadHelp?: ReactNode;
};

/** Background and padding, for the blocks that can sit in a box. */
function BoxSettings({ block, onChange }: { block: Block & Box; onChange: Change }) {
  // What is typed in the hex field, until it is a usable colour.
  const [draft, setDraft] = useState<string | null>(null);
  // Another block selected, or a swatch chosen: show its colour again.
  useEffect(() => setDraft(null), [block.background]);
  const set = (patch: Box, merge?: string) => {
    const next: Record<string, unknown> = { ...block, ...patch };
    for (const key of ["background", "padding"] as const) if (next[key] === undefined) delete next[key];
    onChange(next as Block, merge);
  };
  const shown = draft ?? block.background ?? "";
  const dark = /^#[0-9a-fA-F]{6}$/.test(shown) && !isLightColor(shown);
  const boxed = block.background !== undefined || block.padding !== undefined;
  return (
    <fieldset className="enb-fieldset">
      <legend className="enb-legend">Box</legend>
      <div className="enb-field">
        <div className="enb-label">Background</div>
        <div className="enb-swatches enb-swatches-wrap">
          <button
            type="button"
            aria-label="No background"
            aria-pressed={!boxed}
            onClick={() => {
              setDraft(null);
              set({ background: undefined, padding: undefined });
            }}
            className="enb-swatch enb-swatch-none"
          />
          {BOX_COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              aria-label={`${c.name} background`}
              aria-pressed={block.background === c.value}
              onClick={() => {
                setDraft(null);
                set({ background: c.value });
              }}
              style={{ background: c.value }}
              className="enb-swatch enb-swatch-light"
            />
          ))}
          <input
            aria-label="Background hex"
            value={shown}
            placeholder="#f4f4f6"
            onChange={(e) => {
              const v = e.target.value;
              if (!/^#?[0-9a-fA-F]{0,6}$/.test(v)) return;
              setDraft(v);
              if (isLightColor(v)) set({ background: v }, "s-box-bg");
            }}
            className="enb-input enb-mono"
          />
        </div>
        {dark && <p className="enb-error">Choose a light colour, so the text stays readable.</p>}
      </div>
      {boxed && (
        <Field label={`Padding · ${block.padding ?? 16}px`}>
          <input type="range" min={0} max={48} step={4} value={block.padding ?? 16} onChange={(e) => set({ padding: Number(e.target.value) }, "s-box-pad")} className="enb-range" />
        </Field>
      )}
    </fieldset>
  );
}

/** The settings form for one block. */
export function BlockSettings(props: BlockSettingsProps) {
  return (
    <div className="enb-settings">
      {settingsFor(props)}
      {BOXABLE.includes(props.block.type) && <BoxSettings block={props.block} onChange={props.onChange} />}
    </div>
  );
}

function settingsFor({ block, onChange, onUploadImage, onError, uploadHelp }: BlockSettingsProps) {
  switch (block.type) {
    case "heading":
      return (
        <>
          <TextSetting label="Text" multiline value={block.text} onChange={(text) => onChange({ ...block, text }, "s-text")} />
          <Segmented label="Size" value={block.level ?? 1} options={[[1, "Large"], [2, "Small"]]} onChange={(level) => onChange({ ...block, level })} />
          <AlignSetting block={block} onChange={onChange} />
        </>
      );
    case "text":
      return (
        <>
          <FormatBar />
          <TextSetting label="Text" multiline format value={block.text} onChange={(text) => onChange({ ...block, text }, "s-text")} />
          <AlignSetting block={block} onChange={onChange} />
        </>
      );
    case "quote":
      return (
        <>
          <FormatBar />
          <TextSetting label="Quote" multiline format value={block.text} onChange={(text) => onChange({ ...block, text }, "s-text")} />
          <TextSetting
            label="Who said it"
            value={block.cite ?? ""}
            onChange={(cite) => {
              const { cite: _c, ...rest } = block;
              onChange(cite ? { ...rest, cite } : rest, "s-cite");
            }}
            help="Optional. Shown under the quote."
          />
        </>
      );
    case "list":
      return <ListSettings block={block} onChange={onChange} />;
    case "video":
      return <VideoSettings block={block} onChange={onChange} />;
    case "menu":
      return <MenuSettings block={block} onChange={onChange} />;
    case "image":
      return <ImageSettings block={block} onChange={onChange} onUploadImage={onUploadImage} onError={onError} uploadHelp={uploadHelp} />;
    case "button":
      return (
        <>
          <TextSetting label="Label" value={block.label} onChange={(label) => onChange({ ...block, label }, "s-label")} />
          <UrlSetting label="Link" value={block.url} onChange={(url) => onChange({ ...block, url }, "s-url")} />
          <div className="enb-field">
            <div className="enb-label">Colour</div>
            <div className="enb-swatches">
              {BUTTON_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  aria-label={`${c.name}${block.color === c.value ? ", selected" : ""}`}
                  aria-pressed={block.color === c.value}
                  onClick={() => onChange({ ...block, color: c.value })}
                  style={{ background: c.value }}
                  className="enb-swatch"
                />
              ))}
              <input
                aria-label="Colour hex"
                value={block.color ?? ""}
                onChange={(e) => /^#[0-9a-fA-F]{0,6}$/.test(e.target.value) && onChange({ ...block, color: e.target.value }, "s-color")}
                className="enb-input enb-mono"
              />
            </div>
          </div>
          <Segmented label="Alignment" value={block.align ?? "left"} options={[["left", "Left"], ["center", "Center"], ["full", "Full width"]]} onChange={(align) => onChange({ ...block, align })} />
          <Field label={`Corner radius · ${block.radius ?? 6}px`}>
            <input type="range" min={0} max={24} value={block.radius ?? 6} onChange={(e) => onChange({ ...block, radius: Number(e.target.value) }, "s-radius")} className="enb-range" />
          </Field>
        </>
      );
    case "columns":
      return (
        <>
          <FormatBar />
          {block.columns.map((col, i) => (
            <fieldset key={i} className="enb-fieldset">
              <legend className="enb-legend">Column {i + 1}</legend>
              {(["heading", "text"] as const).map((k) => (
                <TextSetting
                  key={k}
                  label={k === "heading" ? "Heading" : "Text"}
                  multiline={k === "text"}
                  format={k === "text"}
                  value={col[k] ?? ""}
                  onChange={(v) => onChange({ ...block, columns: block.columns.map((c, j) => (j === i ? { ...c, [k]: v } : c)) }, `s-col${i}${k}`)}
                />
              ))}
            </fieldset>
          ))}
        </>
      );
    case "social":
      return <SocialSettings block={block} onChange={onChange} />;
    case "divider":
      return <p className="enb-note">A thin line between sections. No settings.</p>;
    case "spacer":
      return (
        <Field label={`Height · ${block.height ?? 24}px`}>
          <input type="range" min={4} max={120} value={block.height ?? 24} onChange={(e) => onChange({ ...block, height: Number(e.target.value) }, "s-height")} className="enb-range" />
        </Field>
      );
    case "footer":
      return (
        <>
          <TextSetting label="Text" multiline value={block.text ?? ""} onChange={(text) => onChange({ ...block, text }, "s-ftext")} help="Why the contact gets this email." />
          <TextSetting label="Postal address" value={block.address ?? ""} onChange={(address) => onChange({ ...block, address }, "s-addr")} help="Required by anti-spam laws in many countries." />
          <p className="enb-note">The unsubscribe link is always added.</p>
        </>
      );
  }
}
