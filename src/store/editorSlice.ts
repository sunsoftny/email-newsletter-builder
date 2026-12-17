import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { EditorElement, EditorState, CanvasSettings, ViewMode } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

/** Finds an element at any depth, including inside columns and sections. */
export function findElement(elements: EditorElement[], id: string | null): EditorElement | undefined {
    if (!id) return undefined;
    for (const el of elements) {
        if (el.id === id) return el;
        for (const col of el.content.columns ?? []) {
            const found = findElement(col.elements, id);
            if (found) return found;
        }
    }
    return undefined;
}

/** The list that directly holds the element: the canvas itself or one column. */
function findContainer(elements: EditorElement[], id: string): EditorElement[] | undefined {
    if (elements.some(el => el.id === id)) return elements;
    for (const el of elements) {
        for (const col of el.content.columns ?? []) {
            const found = findContainer(col.elements, id);
            if (found) return found;
        }
    }
    return undefined;
}

function findColumn(elements: EditorElement[], parentId: string, columnId: string) {
    return findElement(elements, parentId)?.content.columns?.find(col => col.id === columnId);
}

const initialState: EditorState = {
    elements: [],
    selectedElementId: null,
    viewMode: 'desktop',
    canvasSettings: {
        width: 600,
        backgroundColor: '#ffffff',
        fontFamily: 'Arial, sans-serif',
        textColor: '#000000',
        linkColor: '#007bff',
        lineHeight: '1.5',
    },
    history: {
        past: [],
        future: [],
    },
};

const editorSlice = createSlice({
    name: 'editor',
    initialState,
    reducers: {
        undo: (state) => {
            if (state.history.past.length > 0) {
                const previous = state.history.past[state.history.past.length - 1];
                const newPast = state.history.past.slice(0, -1);

                state.history.future.unshift({
                    elements: state.elements,
                    selectedElementId: state.selectedElementId,
                    canvasSettings: state.canvasSettings
                });

                state.elements = previous.elements;
                state.selectedElementId = previous.selectedElementId;
                state.canvasSettings = previous.canvasSettings;
                state.history.past = newPast;
            }
        },
        redo: (state) => {
            if (state.history.future.length > 0) {
                const next = state.history.future[0];
                const newFuture = state.history.future.slice(1);

                state.history.past.push({
                    elements: state.elements,
                    selectedElementId: state.selectedElementId,
                    canvasSettings: state.canvasSettings
                });

                state.elements = next.elements;
                state.selectedElementId = next.selectedElementId;
                state.canvasSettings = next.canvasSettings;
                state.history.future = newFuture;
            }
        },
        addElement: (state, action: PayloadAction<{ type: EditorElement['type']; index?: number; parentId?: string; columnId?: string }>) => {
            saveHistory(state);
            const newElement: EditorElement = {
                id: uuidv4(),
                type: action.payload.type,
                content: getDefaultContent(action.payload.type),
                style: getDefaultStyle(action.payload.type),
            };

            const { parentId, columnId, index } = action.payload;

            if (parentId && columnId) {
                // Add to nested column
                findColumn(state.elements, parentId, columnId)?.elements.push(newElement);
            } else {
                // Add to root
                if (index !== undefined && index >= 0) {
                    state.elements.splice(index, 0, newElement);
                } else {
                    state.elements.push(newElement);
                }
            }
            state.selectedElementId = newElement.id;
        },
        loadState: (state, action: PayloadAction<EditorState>) => {
            state.elements = action.payload.elements;
            state.canvasSettings = action.payload.canvasSettings;
            state.history = { past: [], future: [] }; // Reset history
            state.selectedElementId = null;
        },
        updateElement: (state, action: PayloadAction<{ id: string; changes: Partial<EditorElement> }>) => {
            saveHistory(state);
            const element = findElement(state.elements, action.payload.id);
            if (element) {
                Object.assign(element, action.payload.changes);
            }
        },
        removeElement: (state, action: PayloadAction<string>) => {
            saveHistory(state);
            const container = findContainer(state.elements, action.payload);
            if (container) {
                container.splice(container.findIndex(el => el.id === action.payload), 1);
            }
            // The selected element may have been inside the one removed
            if (!findElement(state.elements, state.selectedElementId)) {
                state.selectedElementId = null;
            }
        },
        selectElement: (state, action: PayloadAction<string | null>) => {
            // Selection changes do not save history
            state.selectedElementId = action.payload;
        },
        /** Reorders within one list: the canvas, or a single column when parentId and columnId are given. */
        moveElement: (state, action: PayloadAction<{ dragIndex: number; hoverIndex: number; parentId?: string; columnId?: string }>) => {
            const { dragIndex, hoverIndex, parentId, columnId } = action.payload;
            const list = parentId && columnId
                ? findColumn(state.elements, parentId, columnId)?.elements
                : state.elements;
            if (!list?.[dragIndex]) return;
            saveHistory(state);
            const [dragElement] = list.splice(dragIndex, 1);
            list.splice(hoverIndex, 0, dragElement);
        },
        setViewMode: (state, action: PayloadAction<ViewMode>) => {
            state.viewMode = action.payload;
        },
        updateCanvasSettings: (state, action: PayloadAction<Partial<CanvasSettings>>) => {
            saveHistory(state);
            state.canvasSettings = { ...state.canvasSettings, ...action.payload };
        },
    },
});

function saveHistory(state: EditorState) {
    state.history.past.push({
        elements: state.elements,
        selectedElementId: state.selectedElementId,
        canvasSettings: state.canvasSettings
    });
    state.history.future = []; // Clear future on new action
}

function getDefaultContent(type: EditorElement['type']) {
    switch (type) {
        case 'text': return { text: 'Edit this text' };
        case 'button': return { label: 'Click Me', url: '#' };
        case 'image': return { url: 'https://via.placeholder.com/300x200', alt: 'Placeholder' };
        case 'divider': return {};
        case 'social': return {
            socialLinks: [
                { network: 'facebook' as const, url: '#' },
                { network: 'twitter' as const, url: '#' },
                { network: 'instagram' as const, url: '#' }
            ]
        };
        case 'columns': return {
            columns: [
                { id: uuidv4(), elements: [] },
                { id: uuidv4(), elements: [] }
            ]
        };
        case 'columns-3': return {
            columns: [
                { id: uuidv4(), elements: [] },
                { id: uuidv4(), elements: [] },
                { id: uuidv4(), elements: [] }
            ]
        };
        case 'section': return {
            columns: [
                { id: uuidv4(), elements: [] }
            ]
        };
        case 'product': return {
            imageUrl: 'https://via.placeholder.com/300x300',
            text: 'Amazing Product Title',
            price: '99.99',
            currency: '$',
            url: '#',
            label: 'Buy Now'
        };
        case 'video': return {
            url: '#',
            thumbnailUrl: 'https://via.placeholder.com/600x337.png?text=Video+Thumbnail',
            alt: 'Watch Video'
        };
        case 'countdown': return {
            endTime: new Date(Date.now() + 86400000).toISOString(), // 24 hours from now
            style: { backgroundColor: '#f0f0f0', padding: '10px' }
        };
        case 'html': return {
            html: '<div style="background:#f8f9fa;padding:20px;text-align:center;border:1px dashed #ccc;"><strong>HTML Block</strong><br/>Edit to add custom code</div>'
        };
        default: return {};
    }
}

function getDefaultStyle(type: EditorElement['type']) {
    const base = { padding: '10px', margin: '0px', mobile: {} }; // Init mobile defaults
    switch (type) {
        case 'button': return { ...base, padding: '10px 20px', backgroundColor: '#007bff', color: '#ffffff', borderRadius: '4px', textAlign: 'center' as const, width: 'auto', display: 'inline-block' };
        case 'image': return { ...base, width: '100%', textAlign: 'center' as const };
        case 'spacer': return { ...base, height: '32px' };
        case 'divider': return { ...base, borderTopWidth: '1px', borderTopColor: '#eeeeee', borderTopStyle: 'solid', paddingTop: '10px', paddingBottom: '10px' };
        case 'section': return { padding: '20px 0px', margin: '0px', backgroundColor: '#ffffff', backgroundImage: '', backgroundSize: 'cover' as const, backgroundPosition: 'center' as const, backgroundRepeat: 'no-repeat' as const, width: '100%', mobile: {} };
        case 'product': return { ...base, backgroundColor: '#ffffff', textAlign: 'center' as const };
        case 'video': return { ...base, width: '100%', textAlign: 'center' as const };
        case 'countdown': return { ...base, padding: '20px', backgroundColor: '#333333', color: '#ffffff', textAlign: 'center' as const };
        default: return base;
    }
}

export const { addElement, updateElement, removeElement, selectElement, moveElement, updateCanvasSettings, setViewMode, undo, redo, loadState } = editorSlice.actions;
export default editorSlice.reducer;
