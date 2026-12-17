import { it, expect } from 'vitest';
import { scopeCss } from '../../../scripts/scope-css.mjs';

it('keeps every rule inside .enb-root', () => {
    const css = scopeCss(`
        @layer theme, base;
        @layer base { *, ::before { margin: 0 } :root { --a: 1 } body { overflow: hidden } }
        @layer utilities { .flex { display: flex } .s { :where(& > p) { margin: 0 } } @media (min-width: 1px) { .x { color: red } } }
        @keyframes spin { to { rotate: 1turn } }
        .enb-root { height: 100% }`);
    expect(css).not.toContain('@layer');
    // resets must stay weaker than utilities
    expect(css).toContain(':where(.enb-root) *, :where(.enb-root) ::before');
    expect(css).toContain('.enb-root .flex');
    expect(css).toContain('.enb-root .x');
    expect(css).toContain(':where(& > p)');
    expect(css).toMatch(/spin \{ to \{/);
    expect(css).not.toMatch(/(^|\s)(:root|body) \{/);
    expect(css).not.toContain('.enb-root .enb-root');
});
