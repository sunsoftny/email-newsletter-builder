import { it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { Provider } from 'react-redux';
import { store } from '@/store';
import { addElement, loadState } from '@/store/editorSlice';
import { PropertiesPanel } from '../PropertiesPanel';

const editor = () => store.getState().editor;
const column = () => editor().elements[0].content.columns![0];

beforeEach(() => {
    store.dispatch(loadState({ ...editor(), elements: [] }));
    store.dispatch(addElement({ type: 'columns' }));
    const parent = editor().elements[0];
    store.dispatch(addElement({ type: 'button', parentId: parent.id, columnId: column().id }));
    render(<Provider store={store}><PropertiesPanel /></Provider>);
});
afterEach(cleanup);

it('shows and edits a block that sits inside a column', () => {
    fireEvent.change(screen.getByDisplayValue('Click Me'), { target: { value: 'Shop now' } });
    expect(column().elements[0].content.label).toBe('Shop now');
});

it('keeps the same input while typing, so focus is not lost', () => {
    const input = screen.getByDisplayValue('Click Me');
    input.focus();
    fireEvent.change(input, { target: { value: 'S' } });
    expect(document.activeElement).toBe(input);
    expect(input.isConnected).toBe(true);
});
