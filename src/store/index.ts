import { combineReducers, configureStore } from '@reduxjs/toolkit';
import editorReducer from './editorSlice';
import formEditorReducer from './formEditorSlice';
import type { EditorState } from '@/lib/types';

const rootReducer = combineReducers({
    editor: editorReducer,
    formEditor: formEditorReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

/** A separate store per editor, so one never opens showing another's design. */
export function createEditorStore(design?: Pick<EditorState, 'elements' | 'canvasSettings'> | null) {
    const blank = rootReducer(undefined, { type: '@@init' });
    return configureStore({
        reducer: rootReducer,
        preloadedState: design
            ? { ...blank, editor: { ...blank.editor, elements: design.elements, canvasSettings: design.canvasSettings } }
            : blank,
    });
}

/** Shared store used by the demo app and the form builder. */
export const store = createEditorStore();

export type AppDispatch = typeof store.dispatch;
