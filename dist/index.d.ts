import React from 'react';
import * as _reduxjs_toolkit from '@reduxjs/toolkit';
import { ClassValue } from 'clsx';

type ElementType = 'text' | 'image' | 'button' | 'divider' | 'social' | 'spacer' | 'columns' | 'columns-3' | 'section' | 'product' | 'video' | 'countdown' | 'html' | 'form-input' | 'form-submit';
interface FormStep {
    id: string;
    name: string;
    elements: EditorElement[];
}
interface FormSettings {
    width: number;
    backgroundColor: string;
    borderRadius: number;
    padding: string;
    fontFamily: string;
    overlayColor?: string;
    overlayOpacity?: number;
    position?: 'bottom-left' | 'bottom-right' | 'center';
}
interface FormBehavior {
    triggerConfig: {
        scrolledPercentage?: number;
        exitIntent?: boolean;
        timeoutSeconds?: number;
    };
    displayFrequency: 'always' | 'once_per_session' | 'once_per_user';
    deviceTargeting: 'all' | 'desktop' | 'mobile';
}
interface FormEditorState {
    steps: FormStep[];
    currentStepId: string;
    formSettings: FormSettings;
    behavior: FormBehavior;
    selectedElementId: string | null;
    history: {
        past: any[];
        future: any[];
    };
}
interface MergeTag {
    value: string;
    label: string;
}
interface SocialItem {
    network: 'facebook' | 'twitter' | 'instagram' | 'linkedin';
    url: string;
}
interface Column {
    id: string;
    elements: EditorElement[];
}
interface ElementStyle {
    padding?: string;
    margin?: string;
    backgroundColor?: string;
    color?: string;
    fontSize?: string;
    fontWeight?: string;
    textAlign?: 'left' | 'center' | 'right' | 'justify';
    width?: string;
    height?: string;
    borderRadius?: string;
    border?: string;
    backgroundImage?: string;
    backgroundSize?: 'cover' | 'contain' | 'auto';
    backgroundPosition?: 'center' | 'top' | 'bottom' | 'left' | 'right';
    backgroundRepeat?: 'no-repeat' | 'repeat';
    flex?: string;
    mobile?: Partial<ElementStyle>;
    [key: string]: any;
}
interface EditorElement {
    id: string;
    type: ElementType;
    content: {
        text?: string;
        url?: string;
        alt?: string;
        label?: string;
        html?: string;
        imageUrl?: string;
        thumbnailUrl?: string;
        price?: string;
        currency?: string;
        endTime?: string;
        socialLinks?: SocialItem[];
        inputType?: string;
        placeholder?: string;
        required?: boolean;
        columns?: Column[];
    };
    style: ElementStyle;
}
interface CanvasSettings {
    width: number;
    backgroundColor: string;
    fontFamily: string;
    textColor?: string;
    linkColor?: string;
    lineHeight?: string;
}
interface AiFeatures {
    /**
     * Rewrite or generate text based on a prompt and context.
     * @param mode - The context/goal (e.g., 'rewrite', 'shorten', 'professional')
     * @param currentText - The existing text
     * @param prompt - Optional custom prompt from user
     */
    onTextConnect?: (mode: 'rewrite' | 'fix' | 'shorten' | 'expand' | 'tone', currentText: string, prompt?: string) => Promise<string>;
    /**
     * Generate an image from a prompt.
     * @returns The URL of the generated (and uploaded) image.
     */
    onImageConnect?: (prompt: string) => Promise<string>;
    /**
     * Generate a complete newsletter layout from a description.
     * @returns A partial EditorState to replace the canvas.
     */
    onLayoutConnect?: (prompt: string) => Promise<EditorState>;
    /**
 * Analyze content and return suggestions.
 */
    onAnalyzeConnect?: (fullJson: any, fullHtml: string) => Promise<{
        subjectLines: string[];
        spamScore?: number;
    }>;
}
type ViewMode = 'desktop' | 'mobile';
interface EditorState {
    elements: EditorElement[];
    selectedElementId: string | null;
    canvasSettings: CanvasSettings;
    /** Which size the canvas shows. An editor setting only: it never affects the exported email. */
    viewMode?: ViewMode;
    history: {
        past: any[];
        future: any[];
    };
}

interface HeaderOptions {
    /** Name shown at the top left. Pass null to hide it. Default "MailBuilder". */
    title?: string | null;
    showName?: boolean;
    showTemplates?: boolean;
    showSave?: boolean;
    showExport?: boolean;
}

interface EmailEditorProps {
    initialState?: EditorState | null;
    onSave?: (data: any) => Promise<void>;
    /** Called after each design change, without undo history. Use it to run your own save button. */
    onChange?: (design: EditorState) => void;
    /** Rename the header or hide parts your app provides itself. */
    header?: HeaderOptions;
    onLoad?: () => Promise<any[]>;
    onUploadImage?: (file: File) => Promise<string>;
    onFetchImages?: () => Promise<string[]>;
    onSendTestEmail?: (email: string, html: string) => Promise<void>;
    mergeTags?: {
        label: string;
        value: string;
    }[];
    aiFeatures?: AiFeatures;
}
declare const EmailEditor: React.FC<EmailEditorProps>;

interface SignupFormBuilderProps {
    initialData?: any;
}
declare const SignupFormBuilder: React.FC<SignupFormBuilderProps>;

declare function generateHtml(state: EditorState): string;

declare const SAMPLE_TEMPLATES: {
    id: string;
    name: string;
    data: EditorState;
}[];

/** Finds an element at any depth, including inside columns and sections. */
declare function findElement(elements: EditorElement[], id: string | null): EditorElement | undefined;
declare const addElement: _reduxjs_toolkit.ActionCreatorWithPayload<{
    type: EditorElement["type"];
    index?: number;
    parentId?: string;
    columnId?: string;
}, "editor/addElement">;
declare const updateElement: _reduxjs_toolkit.ActionCreatorWithPayload<{
    id: string;
    changes: Partial<EditorElement>;
}, "editor/updateElement">;
declare const removeElement: _reduxjs_toolkit.ActionCreatorWithPayload<string, "editor/removeElement">;
declare const selectElement: _reduxjs_toolkit.ActionCreatorWithPayload<string | null, "editor/selectElement">;
declare const moveElement: _reduxjs_toolkit.ActionCreatorWithPayload<{
    dragIndex: number;
    hoverIndex: number;
    parentId?: string;
    columnId?: string;
}, "editor/moveElement">;
declare const updateCanvasSettings: _reduxjs_toolkit.ActionCreatorWithPayload<Partial<CanvasSettings>, "editor/updateCanvasSettings">;
declare const setViewMode: _reduxjs_toolkit.ActionCreatorWithPayload<ViewMode, "editor/setViewMode">;
declare const undo: _reduxjs_toolkit.ActionCreatorWithoutPayload<"editor/undo">;
declare const redo: _reduxjs_toolkit.ActionCreatorWithoutPayload<"editor/redo">;
declare const loadState: _reduxjs_toolkit.ActionCreatorWithPayload<EditorState, "editor/loadState">;

declare function cn(...inputs: ClassValue[]): string;

export { type AiFeatures, type CanvasSettings, type Column, type EditorElement, type EditorState, type ElementStyle, type ElementType, EmailEditor, type EmailEditorProps, type FormBehavior, type FormEditorState, type FormSettings, type FormStep, type MergeTag, SAMPLE_TEMPLATES, SignupFormBuilder, type SocialItem, type ViewMode, addElement, cn, findElement, generateHtml, loadState, moveElement, redo, removeElement, selectElement, setViewMode, undo, updateCanvasSettings, updateElement };
