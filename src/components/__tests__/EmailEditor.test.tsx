import { it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { EmailEditor } from '../EmailEditor';
import type { EditorState } from '@/lib/types';

const design = (label: string): EditorState => ({
    elements: [{ id: 'b', type: 'button', content: { label, url: '#' }, style: {} }],
    canvasSettings: { width: 600, backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' },
    selectedElementId: null,
    history: { past: [], future: [] },
});
afterEach(cleanup);

it('starts blank even after another editor held a design', () => {
    const first = render(<EmailEditor initialState={design('First design')} />);
    expect(screen.getByText('First design')).toBeTruthy();
    first.unmount();
    render(<EmailEditor />);
    expect(screen.queryByText('First design')).toBeNull();
});

it('reports changes but not the initial design or a selection', () => {
    const onChange = vi.fn();
    render(<EmailEditor initialState={design('Old')} onChange={onChange} />);
    fireEvent.click(screen.getByText('Old'));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.change(screen.getByDisplayValue('Old'), { target: { value: 'New' } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].elements[0].content.label).toBe('New');
    expect(onChange.mock.calls[0][0].history.past).toEqual([]);
});

it('loads a different initialState later', () => {
    const { rerender } = render(<EmailEditor initialState={design('One')} />);
    rerender(<EmailEditor initialState={design('Two')} />);
    expect(screen.getByText('Two')).toBeTruthy();
});

it('can hide the header parts the host app provides', () => {
    render(<EmailEditor header={{ title: null, showName: false, showTemplates: false, showSave: false, showExport: false }} />);
    for (const t of ['MailBuilder', 'Templates', 'Save', 'Export']) expect(screen.queryByText(t)).toBeNull();
    expect(screen.getByText('Preview')).toBeTruthy();
});

it('selects a button on the canvas without following its link', () => {
    render(<EmailEditor initialState={design('Shop')} />);
    // fireEvent returns false when the default action was prevented
    expect(fireEvent.click(screen.getByText('Shop'))).toBe(false);
    expect(screen.getByDisplayValue('Shop')).toBeTruthy();
});
