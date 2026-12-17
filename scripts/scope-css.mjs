// Scopes dist/index.css to .enb-root so the library can't restyle the page it is
// embedded in. Tailwind emits page-wide resets, :root variables and generic class
// names (.flex, .hidden), any of which can override the host app's own styles.
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import postcss from 'postcss';

const ROOT = '.enb-root';
const FILE = process.argv[2] ?? 'dist/index.css';

// Resets get a zero-specificity scope, so utilities such as .space-y-4 (which is
// itself zero-specificity) still override them once the layers are gone.
export function scopeSelector(selector, isReset = false) {
    const s = selector.trim();
    if (s.startsWith(ROOT)) return s;
    if (/^(:root|:host|html|body)$/.test(s)) return ROOT;
    return `${isReset ? `:where(${ROOT})` : ROOT} ${s}`;
}

export function scopeCss(css) {
    const root = postcss.parse(css);
    root.walkRules((rule) => {
        // Nested rules inherit the scope from their parent; keyframe steps aren't selectors.
        let isReset = false;
        for (let p = rule.parent; p; p = p.parent) {
            if (p.type === 'rule' || (p.type === 'atrule' && /keyframes$/.test(p.name))) return;
            if (p.type === 'atrule' && p.name === 'layer' && /^(base|properties)$/.test(p.params)) isReset = true;
        }
        rule.selectors = [...new Set(rule.selectors.map((s) => scopeSelector(s, isReset)))];
    });
    // Drop cascade layers: unlayered host styles would otherwise always win.
    // Source order and specificity already put base before utilities.
    root.walkAtRules('layer', (layer) => {
        if (layer.nodes) layer.replaceWith(layer.nodes);
        else layer.remove();
    });
    root.walkComments((c) => { if (c.text.startsWith('# sourceMappingURL')) c.remove(); });
    return root.toString();
}

if (process.argv[1]?.endsWith('scope-css.mjs')) {
    writeFileSync(FILE, scopeCss(readFileSync(FILE, 'utf8')));
    rmSync(`${FILE}.map`, { force: true }); // no longer matches the file
    console.log(`Scoped ${FILE} to ${ROOT}`);
}
