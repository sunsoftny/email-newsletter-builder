# Changelog

All notable changes to this project will be documented in this file.
## [1.1.0] - 2026-12-17

### Added
- **`onChange`** reports each design change, so your app can run its own save button.
- **`header`** renames the header or hides its name, templates, save and export controls.

### Fixed
- **Clicking a button or link on the canvas** selects it. It used to open the link, leaving the page and losing unsaved work.
- **The canvas matches the email**: buttons, image spacing and alignment, and the page background look the same while editing as when sent.
- **A failed upload** shows your error message in the gallery in place of a browser alert.
- **Unfinished image, product and video blocks** ask for an image in the editor and leave it out of the email. They used to send a placeholder picture.
- **Each editor has its own state**. A second editor used to open showing the first one's design.
- **Blocks inside columns and sections** can be selected, edited, reordered and deleted. Dragging one no longer reorders the top-level blocks.
- **Settings panel** inputs keep focus while typing.
- **Exported emails fit phones**: the email is fluid up to the canvas width and columns stack below 480px. Outlook still gets a fixed width.
- **Mobile view** only changes the canvas. It used to set the exported email's width to 375px.
- **Stylesheet** is scoped to the editor. It used to reset the host page and stop it from scrolling.
- **New Video blocks** start without a link.

### Changed
- **Countdown is now "End date"**: it exports "Offer ends Friday, December 18, 2026" in place of an unfinished timer. Saved countdown blocks keep working.
- **React and React DOM are peer dependencies** (18 or 19), so apps no longer get a second copy.
- `next`, `openai` and `lowdb` are only used by the demo app and are no longer installed with the package.
- Templates saved at 375px wide by the old mobile view keep that width. Set it back to 600 under Canvas Dimensions.

## [1.0.30] - 2026-01-26

### Features
- **Native OpenAI Integration**: Replaced mock AI with real OpenAI implementation for Layout, Text, Image, and Analysis features using GPT-4o and DALL-E 3.
- **CTA Over Image**: Added `backgroundImage` support to Sections, enabling "Hero" style layouts with text overlay.
- **Media Gallery for Backgrounds**: Background Image input now supports the Media Gallery picker and AI generation.
- **Enhanced Editor UX**:
    - **Hover Labels**: Elements now show their type (e.g., "Button", "Text") on hover.
    - **Add Section Button**: Quick "+" button appears between elements to insert new sections instantly.
    - **Visual improvements**: Refined selection borders and drop indicators for a cleaner look (1px vs 2px).
- **Graceful Error Handling**: Added robust validation for AI responses to prevent UI crashes if the API returns malformed data.

### Fixed
- **API Routes**: Corrected template string escaping issues in Next.js API routes.

## [1.0.29] - 2026-01-13

### Added
- **Initial State Support**: Added `initialState` prop to `EmailEditor` to easily preload templates from APIs or databases.
- **Documentation**: Updated README with examples on how to fetch and load templates.

## [1.0.28] - 2026-01-13

### Added
- **Visual Editor Toggle**: Property panel now supports switching between a "Visual" text editor (default) and "Code" view for raw HTML.
- **Premium Sample Templates**: Added "Ultimate Product Launch" and "Summer Lookbook" templates showcasing all available components (Video, Countdown, Product Grid).

### Fixed
- **Canvas Text Editing**: Resolved cursor jumping and focus issues when editing text elements directly on the canvas.
- **HTML Rendering**: Text elements now correctly render HTML tags (h1, p, etc.) instead of displaying them as raw text.
- **Template Deduplication**: Fixed a bug where sample templates were duplicating in LocalStorage on every reload.

## [1.0.27] - 2026-01-13

### Added
- **Sample Templates**: Exported `SAMPLE_TEMPLATES` constant with "Welcome Email" and "Monthly Newsletter" presets to help developers get started quickly.
- **Demo Enhancement**: The demo app now pre-loads these sample templates if no local data is found.

## [1.0.26] - 2026-01-13

### Added
- **Testing Suite**: Added typically comprehensive testing infrastructure using **Vitest** and **React Testing Library**.
- **Unit Tests**: Added test coverage for `TemplateListModal`, `ImageGalleryModal`, and `SubjectLineModal` to ensure component stability and correct failure handling.

## [1.0.25] - 2026-01-13

### Fixed
- **Runtime Safety**: Added robust array checks for `templates`, `images`, and AI analysis results to prevent "map is not a function" crashes when APIs return invalid data.

## [Unreleased]

### Added
- **Form Support**: Added `inputType`, `placeholder`, and `required` properties to `EditorElement` content type definition (preparation for Form Input blocks).

## [1.0.24] - 2026-01-13

### Documentation
- **Data Structure**: Added detailed JSON schema documentation to `README.md` explaining the `EditorState` and `EditorElement` structure.

## [1.0.23] - 2026-01-13

### Added
- **AI Integration**: Introduced `AiFeatures` interface for backend-agnostic AI capabilities.
- **AI Text Assistant**: "✨ AI Magic" in Properties Panel to rewrite/fix text.
- **AI Image Generation**: "✨" button in image inputs to generate images from prompts.
- **Magic Layout Generator**: Build full newsletter layouts from text descriptions via `AiLayoutModal`.
- **Smart Subject Line Optimizer**: Analyze content and suggest subject lines via `SubjectLineModal` and `content-scraper` utility.
- **Developer Experience**: Added `src/lib/mock-ai.ts` for clean local development and demoing.
- **Documentation**: Added `CONTRIBUTING.md` and updated `README.md` with "AI Integration" guide.

### Fixed
- **Next.js App Router Support**: Resolved "Event handlers cannot be passed to Client Component props" error by marking `src/app/page.tsx` as a Client Component.
- **Type Definitions**: improved TypeScript interfaces for `EditorState` and `CanvasSettings`.
