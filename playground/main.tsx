// A local page for working on the editor: `npm run dev`.
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";

import "../src/styles.css";
import { LayoutPicker, NewsletterEditor, renderHtml, renderText, STARTER, type Block, type SavedSection } from "../src";

const views = ["Layouts", "Editor", "HTML preview", "HTML source", "Text", "JSON"] as const;

function Playground() {
  const [blocks, setBlocks] = useState<Block[]>(STARTER);
  const [view, setView] = useState<(typeof views)[number]>("Editor");
  // The editor reads its blocks once, so a new layout remounts it (and starts a fresh history).
  const [started, setStarted] = useState(0);
  // Kept in memory here; a real app stores them.
  const [sections, setSections] = useState<SavedSection[]>([]);
  return (
    <div className="playground">
      <header>
        <strong>email-newsletter-builder</strong>
        {views.map((v) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
            {v}
          </button>
        ))}
      </header>
      {view === "Layouts" && (
        <div style={{ padding: 24, overflow: "auto" }}>
          <LayoutPicker
            onPick={(layout) => {
              setBlocks(layout.blocks);
              setStarted((n) => n + 1);
              setView("Editor");
            }}
          />
        </div>
      )}
      {/* The editor stays mounted so its undo history survives switching views. */}
      <div hidden={view !== "Editor"} style={{ minHeight: 0 }}>
        <NewsletterEditor
          key={started}
          defaultValue={blocks}
          onChange={setBlocks}
          savedSections={sections}
          onSaveSection={(name, saved) => setSections((s) => [...s, { id: String(Date.now()), name, blocks: saved }])}
          onDeleteSection={(section) => setSections((s) => s.filter((x) => x.id !== section.id))}
          // Images are read as data URLs here, so they show in the editor but not in the HTML
          // (the renderer keeps only http and https links). A real app uploads them and returns a public URL.
          onUploadImage={(file) =>
            new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result));
              reader.readAsDataURL(file);
            })
          }
        />
      </div>
      {view === "HTML preview" && <iframe title="Email preview" srcDoc={renderHtml(blocks, "Preview text")} />}
      {view === "HTML source" && <pre>{renderHtml(blocks, "Preview text")}</pre>}
      {view === "Text" && <pre>{renderText(blocks)}</pre>}
      {view === "JSON" && <pre>{JSON.stringify(blocks, null, 2)}</pre>}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Playground />
  </StrictMode>,
);
