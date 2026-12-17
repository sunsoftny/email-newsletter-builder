'use client';
import React, { useState, useEffect, useRef } from 'react';
import { EditorElement } from '@/lib/types';
import { useDrag, useDrop } from 'react-dnd';
import { useDispatch, useSelector } from 'react-redux';
import { selectElement, moveElement, removeElement, updateElement, addElement } from '@/store/editorSlice';
import { RootState } from '@/store';
import { Trash2, Image as ImageIcon, Facebook, Twitter, Instagram, Linkedin, Share2 } from 'lucide-react';
import { ColumnDropZone } from './ColumnDropZone';
import { formatEndDate } from '@/lib/utils';

// Shown until an image is chosen. The exported email leaves it out.
const EmptyImage = ({ label }: { label: string }) => (
    <div className="flex w-full flex-col items-center justify-center gap-2 bg-muted text-muted-foreground text-sm" style={{ minHeight: '140px' }}>
        <ImageIcon size={24} aria-hidden="true" />
        {label}
    </div>
);

// Helper for Inline Text Editing
const EditableText = ({
    initialText,
    onChange,
    style,
    isEditing,
    onToggleEdit
}: {
    initialText: string,
    onChange: (val: string) => void,
    style: React.CSSProperties,
    isEditing: boolean,
    onToggleEdit: (edit: boolean) => void
}) => {
    const ref = useRef<HTMLDivElement>(null);

    // Sync from props if not focused
    useEffect(() => {
        if (ref.current) {
            // Only update if NOT focused (to avoid overwriting user typing)
            // and if content is effectively different
            if (document.activeElement !== ref.current && ref.current.innerHTML !== initialText) {
                ref.current.innerHTML = initialText;
            }
        }
    }, [initialText]);

    // Initial render setup
    useEffect(() => {
        if (ref.current && !ref.current.innerHTML) {
            ref.current.innerHTML = initialText;
        }
    }, []);

    // Handle focus when entering edit mode
    useEffect(() => {
        if (isEditing && ref.current) {
            ref.current.focus();
            // Optional: Move cursor to end?
        }
    }, [isEditing]);

    const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
        const text = e.currentTarget.innerHTML;
        onChange(text);
    };

    return (
        <div
            ref={ref}
            contentEditable={isEditing}
            suppressContentEditableWarning
            style={{ ...style, outline: isEditing ? '1px dashed #2563eb' : 'none', cursor: isEditing ? 'text' : 'pointer', minHeight: '1.2em' }}
            onInput={handleInput}
            onBlur={() => onToggleEdit(false)}
            onClick={(e) => {
                if (isEditing) e.stopPropagation();
            }}
        />
    );
};

interface CanvasElementProps {
    element: EditorElement;
    index: number;
    /** Set when the element sits inside a column */
    parentId?: string;
    columnId?: string;
}

export const CanvasElement: React.FC<CanvasElementProps> = ({ element, index, parentId, columnId }) => {
    const dispatch = useDispatch();
    const selectedId = useSelector((state: RootState) => state.editor.selectedElementId);
    const isSelected = selectedId === element.id;
    const [isEditing, setIsEditing] = useState(false);

    const ref = useRef<HTMLDivElement>(null);

    const [{ handlerId }, drop] = useDrop({
        accept: 'CANVAS_ELEMENT',
        collect(monitor) {
            return {
                handlerId: monitor.getHandlerId(),
            };
        },
        hover(item: any, monitor) {
            if (!ref.current) {
                return;
            }
            const dragIndex = item.index;
            const hoverIndex = index;

            // Indexes only mean something within the same list
            if (item.columnId !== columnId || dragIndex === hoverIndex) {
                return;
            }

            dispatch(moveElement({ dragIndex, hoverIndex, parentId, columnId }));
            item.index = hoverIndex;
        },
    });

    const [{ isDragging }, drag] = useDrag({
        type: 'CANVAS_ELEMENT',
        item: () => {
            return { id: element.id, index, columnId };
        },
        canDrag: () => !isEditing, // Disable drag when editing text
        collect: (monitor) => ({
            isDragging: monitor.isDragging(),
        }),
    });

    // eslint-disable-next-line react-hooks/refs
    drag(drop(ref));

    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        // Links in the design are for the reader. Following one here would leave the page and lose the work.
        if ((e.target as Element).closest('a')) e.preventDefault();
        // If already selected and is text, enter edit mode
        if (isSelected && element.type === 'text') {
            setIsEditing(true);
        }
        dispatch(selectElement(element.id));
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        dispatch(removeElement(element.id));
    };

    // Mobile Style Detection
    const isMobile = useSelector((state: RootState) => state.editor.viewMode === 'mobile');

    // Render content based on type
    const renderContent = () => {
        switch (element.type) {
            case 'text':
                return <EditableText
                    initialText={element.content.text || ''}
                    onChange={(val) => dispatch(updateElement({
                        id: element.id,
                        changes: { content: { ...element.content, text: val } }
                    }))}
                    style={{ fontSize: 'inherit', color: 'inherit' }}
                    isEditing={isEditing}
                    onToggleEdit={setIsEditing}
                />;
            case 'button':
                return <a href={element.content.url} style={{
                    display: 'inline-block',
                    backgroundColor: element.style.backgroundColor,
                    color: element.style.color,
                    padding: '12px 24px',
                    textDecoration: 'none',
                    borderRadius: element.style.borderRadius || '4px',
                    fontWeight: 'bold'
                }}>{element.content.label}</a>;
            case 'image':
                if (!element.content.url) return <EmptyImage label="Choose an image" />;
                // eslint-disable-next-line @next/next/no-img-element
                return <img src={element.content.url} alt={element.content.alt} style={{ maxWidth: '100%', display: 'inline-block', verticalAlign: 'middle' }} />;
            case 'divider':
                return <hr style={{
                    borderTopWidth: element.style.borderTopWidth || '1px',
                    borderTopColor: element.style.borderTopColor || '#eeeeee',
                    borderTopStyle: element.style.borderTopStyle || 'solid'
                }} />;
            case 'spacer':
                return <div style={{ height: element.style.height || '32px' }}></div>;
            case 'social':
                return (
                    <div className="flex gap-2 justify-center">
                        {element.content.socialLinks?.map((link, i) => {
                            const iconSize = 24;
                            const color = element.style.color || '#374151'; // Default gray-700
                            switch (link.network) {
                                case 'facebook': return <Facebook key={i} size={iconSize} color={color} />;
                                case 'twitter': return <Twitter key={i} size={iconSize} color={color} />;
                                case 'instagram': return <Instagram key={i} size={iconSize} color={color} />;
                                case 'linkedin': return <Linkedin key={i} size={iconSize} color={color} />;
                                default: return <Share2 key={i} size={iconSize} color={color} />;
                            }
                        })}
                        {(!element.content.socialLinks || element.content.socialLinks.length === 0) && (
                            <span className="text-slate-400 italic text-sm">No social links</span>
                        )}
                    </div>
                );
            case 'product':
                return (
                    <div className="flex flex-col items-center">
                        {!element.content.imageUrl && <div className="w-full mb-4"><EmptyImage label="Choose a product image" /></div>}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {element.content.imageUrl && <img
                            src={element.content.imageUrl}
                            alt={element.content.text}
                            style={{
                                width: '100%',
                                maxHeight: '200px',
                                objectFit: 'contain',
                                marginBottom: '16px'
                            }}
                        />}
                        <h3 style={{ margin: '0 0 8px 0', fontFamily: 'inherit', fontSize: '18px', fontWeight: 'bold' }}>{element.content.text}</h3>
                        <p style={{ margin: '0 0 16px 0', fontSize: '16px', color: '#666' }}>
                            {element.content.currency}{element.content.price}
                        </p>
                        <span style={{
                            display: 'inline-block',
                            backgroundColor: '#007bff',
                            color: '#ffffff',
                            padding: '10px 20px',
                            borderRadius: '4px',
                            textDecoration: 'none',
                            fontWeight: 'bold'
                        }}>
                            {element.content.label}
                        </span>
                    </div>
                );
            case 'video':
                if (!element.content.thumbnailUrl) return <EmptyImage label="Choose a video thumbnail" />;
                return (
                    <div className="relative group/video cursor-pointer">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={element.content.thumbnailUrl}
                            alt={element.content.alt}
                            style={{ width: '100%', display: 'block', height: 'auto' }}
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover/video:bg-black/30 transition-colors">
                            <div className="bg-white/90 rounded-full p-4 shadow-lg transform transition-transform group-hover/video:scale-110">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="text-black">
                                    <path d="M8 5v14l11-7z" />
                                </svg>
                            </div>
                        </div>
                    </div>
                );
            case 'countdown':
                // Email can't run a live timer, so this shows the date, exactly as it is exported.
                return (
                    <h3 style={{ margin: 0, fontFamily: 'inherit', fontSize: '18px', fontWeight: 'bold', textAlign: 'center' }}>
                        Offer ends {formatEndDate(element.content.endTime)}
                    </h3>
                );
            case 'html':
                return <div dangerouslySetInnerHTML={{ __html: element.content.html || '' }} />;
            case 'columns':
            case 'columns-3':
            case 'section':
                return (
                    <div className={`flex w-full h-full ${isMobile ? 'flex-col' : ''}`} style={{ gap: '0' }}>
                        {element.content.columns?.map((col, i) => (
                            <ColumnDropZone
                                key={col.id}
                                parentId={element.id}
                                columnId={col.id}
                                elements={col.elements}
                            />
                        ))}
                    </div>
                );
                return <div>Unknown Element</div>;
        }
    };


    const mergedStyle = isMobile && element.style.mobile
        ? { ...element.style, ...element.style.mobile }
        : element.style;
    // As exported: the row positions the button, and the colours belong to the button itself
    const finalStyle = element.type === 'button'
        ? { textAlign: mergedStyle.textAlign || 'center', padding: mergedStyle.padding || '10px' }
        : mergedStyle;

    const handleAddSection = (e: React.MouseEvent) => {
        e.stopPropagation();
        // Add a new section after this element
        dispatch(addElement({ type: 'section', index: index + 1 }));
    };

    return (
        <div
            ref={ref}
            onClick={handleClick}
            data-handler-id={handlerId}
            className={`
        relative group
        ${isSelected ? 'ring-1 ring-blue-500 z-10' : 'hover:ring-1 hover:ring-blue-300'}
        cursor-pointer
        transition-all
      `}
            style={{
                opacity: isDragging ? 0.3 : 1,
                ...finalStyle
            }}
        >
            {/* Element Label & Toolbar (Visible on Hover/Select) */}
            <div className={`absolute -top-7 left-0 flex items-center gap-1 bg-blue-500 text-white text-xs px-2 py-1 rounded-t-md opacity-0 group-hover:opacity-100 transition-opacity ${isSelected ? 'opacity-100' : ''} z-50`}>
                <span className="font-semibold capitalize">{element.type === 'countdown' ? 'End date' : element.type}</span>
                {/* Drag Handle Icon - we can use this area as the handle if we implement drag limitations */}
            </div>

            {/* Actions Toolbar (Delete, Move) */}
            {isSelected && (
                <div className="absolute -top-3 -right-3 flex gap-1 z-50">
                    <div className="bg-white shadow-md rounded-full p-1 cursor-pointer hover:bg-red-50 text-red-500 border border-red-100 transition-colors"
                        onClick={handleDelete}
                        title="Delete Element">
                        <Trash2 size={14} />
                    </div>
                </div>
            )}

            {/* Add Section Button (Bottom Edge). Sections are added to the canvas, so not from inside a column. */}
            {!columnId && <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-50">
                <button
                    className="bg-blue-500 hover:bg-blue-600 text-white rounded-full p-1 shadow-sm flex items-center justify-center w-6 h-6 transition-transform hover:scale-110"
                    onClick={handleAddSection}
                    title="Add Section Below"
                >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                </button>
            </div>}

            {renderContent()}
        </div>
    );
};
