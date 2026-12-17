import { defineConfig } from "tsup";

const shared = { format: ["esm", "cjs"] as ("esm" | "cjs")[], dts: true, sourcemap: true, external: ["react", "react-dom"] };

export default defineConfig([
  // The editor uses hooks and browser events; Next.js needs "use client" to treat it as client code.
  { ...shared, entry: { index: "src/index.ts" }, banner: { js: '"use client";' } },
  // The model and renderer run anywhere, including React Server Components and plain Node.
  { ...shared, entry: { render: "src/server.ts" } },
]);
