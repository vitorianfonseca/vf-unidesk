import { useEffect, useState } from 'react';
import { BlockNoteView } from '@blocknote/mantine';
import { useCreateBlockNote } from '@blocknote/react';
import '@blocknote/mantine/style.css';
import '@blocknote/core/fonts/inter.css';
import './blocknote-custom.css';
import type { Json } from '@/integrations/supabase/types';

interface BlockNoteEditorProps {
  initialContent?: Json;
  onChange?: (content: Json) => void;
  editable?: boolean;
  noteId?: string;
  className?: string;
}

export function BlockNoteEditor({
  initialContent,
  onChange,
  editable = true,
  noteId,
  className = '',
}: BlockNoteEditorProps) {
  const [isMounted, setIsMounted] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [safeInitial, setSafeInitial] = useState<any[]>([
    { type: 'paragraph', content: [] },
  ]);

  // Normalize any incoming initial content to BlockNote blocks array
  useEffect(() => {
    try {
      // If it's already an array of blocks, accept it
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if (Array.isArray(initialContent) && initialContent.length > 0 && typeof (initialContent as any)[0]?.type === 'string') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setSafeInitial(initialContent as any);
        return;
      }

      // If it's a plain string, wrap in a paragraph
      if (typeof initialContent === 'string' && initialContent.trim().length > 0) {
        setSafeInitial([{ type: 'paragraph', content: [{ type: 'text', text: initialContent }] }]);
        return;
      }

      // Try common wrappers: { blocks: [...] }, { content: [...] }, { doc: [...] }
      if (initialContent && typeof initialContent === 'object') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const obj = initialContent as any;
        const maybe = obj.blocks || obj.content || obj.doc;
        if (Array.isArray(maybe) && maybe.length > 0 && typeof maybe[0]?.type === 'string') {
          setSafeInitial(maybe);
          return;
        }
      }

      // Fallback to empty paragraph
      setSafeInitial([{ type: 'paragraph', content: [] }]);
    } catch {
      setSafeInitial([{ type: 'paragraph', content: [] }]);
    }
  }, [initialContent]);

  // Create the editor instance with enhanced paste handling
  const editor = useCreateBlockNote({
    // Always pass normalized initial content to avoid runtime errors
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    initialContent: safeInitial as any,
    uploadFile: async (file: File) => {
      // TODO: Implement file upload to Supabase storage
      // For now, return a placeholder URL
      return URL.createObjectURL(file);
    },
    // Enable rich paste handling for better formatting
    domAttributes: {
      editor: {
        class: 'bn-editor-custom',
        style: 'font-family: inherit; line-height: 1.75;',
      },
    },
  });

  // Handle content changes
  useEffect(() => {
    if (!editor || !onChange) return;

    const handleChange = () => {
      const content = editor.document;
      onChange(content as Json);
    };

    // Debounce updates to avoid too many saves
    let timeoutId: NodeJS.Timeout;
    const debouncedChange = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(handleChange, 500);
    };

    editor.onChange(debouncedChange);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [editor, onChange]);

  // Set editable state
  useEffect(() => {
    if (!editor) return;
    editor.isEditable = editable;
  }, [editor, editable]);

  // Client-side only rendering
  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className="w-full h-64 bg-secondary/20 animate-pulse rounded-lg flex items-center justify-center">
        <p className="text-muted-foreground">Loading editor...</p>
      </div>
    );
  }

  return (
    <div className={`blocknote-editor-wrapper ${className} ${!editable ? 'read-only-mode' : ''}`}>
      <BlockNoteView
        editor={editor}
        theme="light"
        data-theming-css-variables-demo
        sideMenu={editable}
        formattingToolbar={editable}
      />
    </div>
  );
}
