// The editor (React) and the block model. The renderer alone, with no React,
// is also available as "email-newsletter-builder/render".
export * from "./blocks";
export * from "./layouts";
export * from "./render";
export { HISTORY_LIMIT, useHistory } from "./history";
export { Canvas, type CanvasProps } from "./editor/canvas";
export { BLOCK_ICONS, BuilderDnd, CanvasDrop, PaletteItem } from "./editor/dnd";
export { LayoutPicker, type LayoutPickerProps } from "./editor/layout-picker";
export { InsertProvider, useInsert, useInsertable, useInsertRegister, type InsertTarget } from "./editor/insert";
export { NewsletterEditor, type NewsletterEditorProps } from "./editor/newsletter-editor";
export { Palette, Variables } from "./editor/palette";
export { BlockSettings, Field, type BlockSettingsProps, type UploadImage } from "./editor/settings";
export { MAX_SECTION_NAME, SavedSections, SaveSection, type SavedSection } from "./editor/sections";
export { useBlockEditor, type BlockEditor, type BlockEditorOptions, type Notify } from "./editor/use-block-editor";
