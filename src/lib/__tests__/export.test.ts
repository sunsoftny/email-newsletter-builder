import { describe, it, expect } from 'vitest';
import { generateHtml } from '../export';
import { formatEndDate } from '../utils';
import type { EditorElement, EditorState } from '../types';

const state = (elements: EditorElement[]): EditorState => ({
    elements,
    selectedElementId: null,
    canvasSettings: { width: 600, backgroundColor: '#fff', fontFamily: 'Arial, sans-serif' },
    history: { past: [], future: [] },
});
const text = (id: string): EditorElement => ({ id, type: 'text', content: { text: id }, style: {} });

describe('generateHtml', () => {
    it('is fluid up to the canvas width, with a fixed width for Outlook only', () => {
        const html = generateHtml(state([text('a')]));
        expect(html).toContain('width: 100%; max-width: 600px;');
        expect(html).toMatch(/<!--\[if mso\]><table[^>]*width="600"/);
        expect(html.replace(/<!--[\s\S]*?-->/g, '')).not.toContain('width="600"');
    });

    it.each(['columns', 'columns-3', 'section'] as const)('stacks every column of %s on phones', (type) => {
        const n = { columns: 2, 'columns-3': 3, section: 1 }[type];
        const columns = Array.from({ length: n }, (_, i) => ({ id: `c${i}`, elements: [text(`t${i}`)] }));
        const html = generateHtml(state([{ id: 'x', type, content: { columns }, style: {} }]));
        expect(html.match(/<td class="stack-column"/g)).toHaveLength(n);
    });

    it('shows the end date, not an unfinished timer', () => {
        const endTime = new Date(2026, 11, 18, 12).toISOString();
        const html = generateHtml(state([{ id: 'x', type: 'countdown', content: { endTime }, style: {} }]));
        expect(html).toContain('Offer ends Friday, December 18, 2026');
        expect(html).not.toMatch(/00 : 00|GIF/);
    });

    it('copes with a missing or invalid end date', () => {
        expect(formatEndDate()).toBe('soon');
        expect(formatEndDate('nope')).toBe('soon');
    });

    it('keeps the padding and alignment an image has on the canvas', () => {
        const html = generateHtml(state([
            { id: 'i', type: 'image', content: { url: 'https://x.test/a.png' }, style: { padding: '24px', textAlign: 'right' } },
        ]));
        expect(html).toContain('text-align: right; padding: 24px;');
        expect(html).toMatch(/<img[^>]*display: inline-block/);
    });

    it('leaves out images that were never chosen', () => {
        const html = generateHtml(state([
            { id: 'i', type: 'image', content: { url: '' }, style: {} },
            { id: 'v', type: 'video', content: { url: '#', thumbnailUrl: '' }, style: {} },
            { id: 'p', type: 'product', content: { imageUrl: '', text: 'Tea', url: '#', label: 'Buy' }, style: {} },
        ]));
        expect(html).not.toContain('<img');
        expect(html).toContain('Tea');
    });
});
