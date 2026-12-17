import { describe, it, expect } from 'vitest';
import reducer, { addElement, updateElement, removeElement, moveElement, selectElement, setViewMode, findElement } from '../editorSlice';
import { generateHtml } from '@/lib/export';
import type { EditorState, ElementType } from '@/lib/types';

const start = () => reducer(undefined, { type: 'init' });
const addInside = (s: EditorState, parentId: string, columnId: string, type: ElementType) =>
    reducer(s, addElement({ type, parentId, columnId }));

function withColumns() {
    const s = reducer(start(), addElement({ type: 'columns' }));
    const parent = s.elements[0];
    return { s, parentId: parent.id, columnId: parent.content.columns![0].id };
}
const firstColumn = (s: EditorState) => s.elements[0].content.columns![0].elements;

describe('elements inside columns', () => {
    it('can be edited', () => {
        const { s, parentId, columnId } = withColumns();
        let next = addInside(s, parentId, columnId, 'text');
        next = reducer(next, updateElement({ id: firstColumn(next)[0].id, changes: { content: { text: 'Changed' } } }));
        expect(firstColumn(next)[0].content.text).toBe('Changed');
    });

    it('can be deleted, leaving the rest alone', () => {
        const { s, parentId, columnId } = withColumns();
        let next = addInside(addInside(s, parentId, columnId, 'text'), parentId, columnId, 'button');
        next = reducer(next, removeElement(firstColumn(next)[0].id));
        expect(firstColumn(next).map(e => e.type)).toEqual(['button']);
        expect(next.elements).toHaveLength(1);
    });

    it('work two levels deep', () => {
        const { s, parentId, columnId } = withColumns();
        let next = addInside(s, parentId, columnId, 'section');
        const section = firstColumn(next)[0];
        next = addInside(next, section.id, section.content.columns![0].id, 'text');
        const id = next.selectedElementId!;
        next = reducer(next, updateElement({ id, changes: { content: { text: 'Deep' } } }));
        expect(findElement(next.elements, id)?.content.text).toBe('Deep');
    });

    it('reorder within their column and never move the canvas blocks', () => {
        const { s, parentId, columnId } = withColumns();
        let next = addInside(addInside(s, parentId, columnId, 'text'), parentId, columnId, 'button');
        next = reducer(next, addElement({ type: 'divider' }));
        next = reducer(next, moveElement({ dragIndex: 0, hoverIndex: 1, parentId, columnId }));
        expect(firstColumn(next).map(e => e.type)).toEqual(['button', 'text']);
        expect(next.elements.map(e => e.type)).toEqual(['columns', 'divider']);
    });

    it('are deselected when the block around them is deleted', () => {
        const { s, parentId, columnId } = withColumns();
        let next = addInside(s, parentId, columnId, 'text');
        next = reducer(next, selectElement(firstColumn(next)[0].id));
        next = reducer(next, removeElement(parentId));
        expect(next.selectedElementId).toBeNull();
    });
});

it('mobile view does not change the exported email or add an undo step', () => {
    const s = reducer(start(), addElement({ type: 'text' }));
    const mobile = reducer(s, setViewMode('mobile'));
    expect(generateHtml(mobile)).toBe(generateHtml(s));
    expect(mobile.history.past).toHaveLength(s.history.past.length);
});

it('a new video block has no link until one is set', () => {
    expect(reducer(start(), addElement({ type: 'video' })).elements[0].content.url).toBe('#');
});
