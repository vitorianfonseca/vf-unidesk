import { useEffect, useState, useRef, useMemo } from 'react';
import { BlockNoteView } from '@blocknote/mantine';
import { useCreateBlockNote, getDefaultReactSlashMenuItems, SuggestionMenuController } from '@blocknote/react';
import { BlockNoteSchema, defaultBlockSpecs, createCodeBlockSpec } from '@blocknote/core';
import { createHighlighter } from 'shiki';
import '@blocknote/mantine/style.css';
import '@blocknote/core/fonts/inter.css';
import './blocknote-custom.css';
import type { Json } from '@/integrations/supabase/types';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useTheme } from '@/hooks/useTheme';
import { logger } from '@/lib/logger';
import { MathBlock } from './MathBlock';

export interface HeadingItem {
  id: string;
  text: string;
  level: number;
}

interface BlockNoteEditorProps {
  initialContent?: Json;
  onChange?: (content: Json) => void;
  editable?: boolean;
  noteId?: string;
  className?: string;
  showOutline?: boolean;
  onHeadingsChange?: (headings: HeadingItem[]) => void;
}

// Code block with Shiki — github-light for light mode (BlockNote uses first loaded theme)
// Dark mode gets correct background via CSS; token colors gracefully degrade on dark bg
const codeBlock = createCodeBlockSpec({
  createHighlighter: () =>
    createHighlighter({
      themes: ['github-light'],
      langs: [
        'javascript', 'typescript', 'jsx', 'tsx',
        'python', 'java', 'c', 'cpp', 'csharp', 'go', 'rust', 'swift', 'kotlin',
        'html', 'css', 'scss', 'json', 'yaml', 'toml', 'xml',
        'sql', 'bash', 'shell', 'powershell',
        'markdown', 'php', 'ruby', 'r', 'dart', 'lua',
      ],
    }),
});

// Schema with custom code block (Shiki) + math block — created once at module level
const schema = BlockNoteSchema.create({
  blockSpecs: {
    ...defaultBlockSpecs,
    codeBlock,
    math: MathBlock,
  },
});

// Helper function to normalize content - must be outside component to avoid recreating
function normalizeContent(initialContent: Json | undefined): any[] {
  try {
    // If it's already an array of blocks, accept it
    if (Array.isArray(initialContent) && initialContent.length > 0 && typeof (initialContent as any)[0]?.type === 'string') {
      return initialContent as any;
    }

    // If it's a plain string, wrap in a paragraph
    if (typeof initialContent === 'string' && initialContent.trim().length > 0) {
      return [{ type: 'paragraph', content: [{ type: 'text', text: initialContent }] }];
    }

    // Try common wrappers: { blocks: [...] }, { content: [...] }, { doc: [...] }
    if (initialContent && typeof initialContent === 'object') {
      const obj = initialContent as any;
      const maybe = obj.blocks || obj.content || obj.doc;
      if (Array.isArray(maybe) && maybe.length > 0 && typeof maybe[0]?.type === 'string') {
        return maybe;
      }
    }

    // Fallback to empty paragraph
    return [{ type: 'paragraph', content: [] }];
  } catch {
    return [{ type: 'paragraph', content: [] }];
  }
}

export function BlockNoteEditor({
  initialContent,
  onChange,
  editable = true,
  noteId,
  className = '',
  showOutline = true,
  onHeadingsChange,
}: BlockNoteEditorProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [headings, setHeadings] = useState<HeadingItem[]>([]);
  const onHeadingsChangeRef = useRef(onHeadingsChange);
  onHeadingsChangeRef.current = onHeadingsChange;
  const { resolvedTheme } = useTheme();

  // Normalize content synchronously using useMemo to ensure it's ready before editor creation
  const safeInitial = useMemo(() => {
    return normalizeContent(initialContent);
  }, [initialContent, noteId]);

  // Create the editor instance with the normalized content and custom schema
  const editor = useCreateBlockNote({
    schema,
    initialContent: safeInitial,
    uploadFile: async (file: File) => {
      try {
        // Get current user
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          toast.error('Precisas de estar autenticado para fazer upload');
          throw new Error('User not authenticated');
        }

        // Validate file size (max 10MB)
        const maxSize = 10 * 1024 * 1024;
        if (file.size > maxSize) {
          toast.error('O ficheiro deve ter menos de 10MB');
          throw new Error('File too large');
        }

        // Generate unique filename
        const fileExt = file.name.split('.').pop();
        const timestamp = Date.now();
        const randomId = Math.random().toString(36).substring(2, 8);
        const fileName = `${user.id}/${noteId || 'general'}/${timestamp}-${randomId}.${fileExt}`;

        // Upload to Supabase storage
        const { error: uploadError } = await supabase.storage
          .from('note-files')
          .upload(fileName, file, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) {
          // If bucket doesn't exist, try 'resources' bucket as fallback
          if (uploadError.message.includes('Bucket not found')) {
            const { error: fallbackError } = await supabase.storage
              .from('resources')
              .upload(fileName, file, {
                cacheControl: '3600',
                upsert: false,
              });

            if (fallbackError) {
              throw fallbackError;
            }

            const { data: { publicUrl } } = supabase.storage
              .from('resources')
              .getPublicUrl(fileName);

            return publicUrl;
          }
          throw uploadError;
        }

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('note-files')
          .getPublicUrl(fileName);

        return publicUrl;
      } catch (error) {
        logger.error('File upload error', error);
        toast.error('Erro ao fazer upload do ficheiro');
        // Fallback to local blob URL (won't persist but allows preview)
        return URL.createObjectURL(file);
      }
    },
    // Enable animations for smooth drag & drop
    animations: true,
    // Enable default styles
    defaultStyles: true,
  });

  // Track if there are pending changes
  const hasPendingChanges = useRef(false);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  // Extract headings from document
  const extractHeadings = (blocks: any[]): HeadingItem[] => {
    const result: HeadingItem[] = [];
    for (const block of blocks) {
      if (block.type === 'heading' && block.content) {
        const text = block.content
          .map((c: any) => c.text || '')
          .join('')
          .trim();
        if (text) {
          result.push({
            id: block.id,
            text,
            level: block.props?.level || 1,
          });
        }
      }
      if (block.children?.length) {
        result.push(...extractHeadings(block.children));
      }
    }
    return result;
  };

  // Handle content changes
  useEffect(() => {
    if (!editor) return;

    const handleChange = () => {
      if (!onChangeRef.current) return;
      const content = editor.document;
      onChangeRef.current(content as Json);
      hasPendingChanges.current = false;
    };

    const updateHeadings = () => {
      const newHeadings = extractHeadings(editor.document);
      setHeadings(newHeadings);
      onHeadingsChangeRef.current?.(newHeadings);
    };

    // Debounce updates to avoid too many saves (800ms for better performance)
    let timeoutId: NodeJS.Timeout;
    let headingsTimeoutId: NodeJS.Timeout;
    const debouncedChange = () => {
      hasPendingChanges.current = true;
      clearTimeout(timeoutId);
      clearTimeout(headingsTimeoutId);

      timeoutId = setTimeout(() => {
        handleChange();
      }, 800);

      // Update headings less frequently for better performance
      headingsTimeoutId = setTimeout(() => {
        updateHeadings();
      }, 1500);
    };

    // Initial headings extraction
    updateHeadings();

    // Subscribe to changes - returns unsubscribe function
    const unsubscribe = editor.onChange(debouncedChange);

    return () => {
      clearTimeout(timeoutId);
      clearTimeout(headingsTimeoutId);
      // Only flush if there are actual pending changes
      if (hasPendingChanges.current && onChangeRef.current) {
        const content = editor.document;
        onChangeRef.current(content as Json);
      }
      // Unsubscribe if function returned
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [editor]);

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
        theme={resolvedTheme === 'dark' ? 'dark' : {
          colors: {
            /* Notion light: text is #37352f (very dark brown-gray), bg pure white */
            editor: { text: '#37352f', background: '#ffffff' },
            menu: { text: '#37352f', background: '#ffffff' },
            tooltip: { text: '#37352f', background: '#f7f6f3' },
            hovered: { text: '#37352f', background: '#f1f1ef' },
            selected: { text: '#37352f', background: '#e9e9e7' },
            disabled: { text: '#9b9a97', background: '#f7f6f3' },
            shadow: 'rgba(15,15,15,0.1)',
            border: '#e9e9e7',
            sideMenu: '#9b9a97',
            highlights: {
              gray:   { text: '#787774', background: '#f1f1ef' },
              brown:  { text: '#9f6b53', background: '#f4eeee' },
              red:    { text: '#eb5757', background: '#fbe4e4' },
              orange: { text: '#d9730d', background: '#faebdd' },
              yellow: { text: '#cb912f', background: '#fbf3db' },
              green:  { text: '#448361', background: '#ddedea' },
              blue:   { text: '#337ea9', background: '#ddebf1' },
              purple: { text: '#9065b0', background: '#eae4f2' },
              pink:   { text: '#c14c8a', background: '#f4dfeb' },
            },
          },
          borderRadius: 3,
          fontFamily: 'inherit',
        }}
        sideMenu={editable}
        slashMenu={false}
        formattingToolbar={editable}
        filePanel={editable}
        tableHandles={editable}
      >
        {editable && (
          <SuggestionMenuController
            triggerCharacter="/"
            getItems={async (query) => {
              const defaultItems = getDefaultReactSlashMenuItems(editor);
              const mathItem = {
                title: 'Fórmula Matemática',
                subtext: 'Inserir fórmula LaTeX com KaTeX',
                onItemClick: () => {
                  const cursorBlock = editor.getTextCursorPosition().block;
                  editor.insertBlocks(
                    [{ type: 'math' as any, props: { formula: '' } }],
                    cursorBlock,
                    'after'
                  );
                },
                aliases: ['math', 'formula', 'latex', 'equação', 'equation', 'matematica'],
                group: 'Outros',
                icon: (
                  <span style={{ fontFamily: 'serif', fontSize: 15, fontStyle: 'italic', fontWeight: 600 }}>
                    ∑
                  </span>
                ),
              };
              const allItems = [...defaultItems, mathItem];
              if (!query) return allItems;
              const q = query.toLowerCase();
              return allItems.filter(
                (item) =>
                  item.title.toLowerCase().includes(q) ||
                  (item as any).aliases?.some((a: string) => a.toLowerCase().includes(q))
              );
            }}
          />
        )}
      </BlockNoteView>
    </div>
  );
}
