'use client';
import React from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { createEditorStore, type RootState } from '@/store';
import { loadState } from '@/store/editorSlice';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Header, type HeaderOptions } from '@/components/layout/Header';
import { ToolsPanel } from '@/components/layout/ToolsPanel';
import { PropertiesPanel } from '@/components/layout/PropertiesPanel';
import { Canvas } from '@/components/editor/Canvas';

import '@/styles/editor.css';

export interface EmailEditorProps {
    initialState?: import('../lib/types').EditorState | null; // [NEW]
    onSave?: (data: any) => Promise<void>;
    /** Called after each design change, without undo history. Use it to run your own save button. */
    onChange?: (design: import('../lib/types').EditorState) => void;
    /** Rename the header or hide parts your app provides itself. */
    header?: HeaderOptions;
    onLoad?: () => Promise<any[]>;
    onUploadImage?: (file: File) => Promise<string>;
    onFetchImages?: () => Promise<string[]>;
    onSendTestEmail?: (email: string, html: string) => Promise<void>;
    mergeTags?: { label: string; value: string }[];
    aiFeatures?: import('../lib/types').AiFeatures;
}

const EditorLayout = ({ props }: { props: EmailEditorProps }) => {
    const dispatch = useDispatch();

    const { initialState, onChange } = props;
    const elements = useSelector((state: RootState) => state.editor.elements);
    const canvasSettings = useSelector((state: RootState) => state.editor.canvasSettings);

    // The store starts with the first initialState; this handles a later one.
    const loaded = React.useRef(initialState);
    React.useEffect(() => {
        if (initialState && initialState !== loaded.current) {
            loaded.current = initialState;
            dispatch(loadState(initialState));
        }
    }, [initialState, dispatch]);

    const onChangeRef = React.useRef(onChange);
    React.useEffect(() => { onChangeRef.current = onChange; }, [onChange]);
    const reported = React.useRef({ elements, canvasSettings });
    React.useEffect(() => {
        const last = reported.current;
        if (last.elements === elements && last.canvasSettings === canvasSettings) return;
        reported.current = { elements, canvasSettings };
        onChangeRef.current?.({ elements, canvasSettings, selectedElementId: null, history: { past: [], future: [] } });
    }, [elements, canvasSettings]);

    return (
        <div className="flex flex-col h-full w-full overflow-hidden bg-background text-foreground">
            <Header
                onSave={props.onSave}
                onLoad={props.onLoad}
                onSendTestEmail={props.onSendTestEmail}
                aiFeatures={props.aiFeatures}
                options={props.header}
            />
            <div className="flex flex-1 overflow-hidden relative">
                <ToolsPanel />
                <Canvas />
                <PropertiesPanel
                    onUploadImage={props.onUploadImage}
                    onFetchImages={props.onFetchImages}
                    mergeTags={props.mergeTags}
                    aiFeatures={props.aiFeatures}
                />
            </div>
        </div>
    );
};

export const EmailEditor: React.FC<EmailEditorProps> = (props) => {
    const [store] = React.useState(() => createEditorStore(props.initialState));
    return (
        <Provider store={store}>
            <DndProvider backend={HTML5Backend}>
                <div className="enb-root">
                    <EditorLayout props={props} />
                </div>
            </DndProvider>
        </Provider>
    );
};

