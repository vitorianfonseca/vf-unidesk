import { useEffect, useState, useRef, useMemo } from 'react';
import { BlockNoteView } from '@blocknote/mantine';
import { useCreateBlockNote } from '@blocknote/react';
import '@blocknote/mantine/style.css';
import '@blocknote/core/fonts/inter.css';
import './blocknote-custom.css';
import type { Json } from '@/integrations/supabase/types';
import { supabase } from '@/integrations/supabase/client';
import { List } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useTheme } from '@/hooks/useTheme';

interface BlockNoteEditorProps {
  initialContent?: Json;
  onChange?: (content: Json) => void;
  editable?: boolean;
  noteId?: string;
  className?: string;
  showOutline?: boolean;
}

interface HeadingItem {
  id: string;
  text: string;
  level: number;
}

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
}: BlockNoteEditorProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [headings, setHeadings] = useState<HeadingItem[]>([]);
  const { resolvedTheme } = useTheme();

  // Normalize content synchronously using useMemo to ensure it's ready before editor creation
  const safeInitial = useMemo(() => {
    return normalizeContent(initialContent);
  }, [initialContent, noteId]);

  // Create the editor instance with the normalized content
  const editor = useCreateBlockNote({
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
        if (import.meta.env.DEV) {
          console.error('File upload error:', error);
        }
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
    };

    // Debounce updates to avoid too many saves (300ms for faster feel)
    let timeoutId: NodeJS.Timeout;
    const debouncedChange = () => {
      hasPendingChanges.current = true;
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        handleChange();
        updateHeadings();
      }, 300);
    };

    // Initial headings extraction
    updateHeadings();

    // Subscribe to changes - returns unsubscribe function
    const unsubscribe = editor.onChange(debouncedChange);

    return () => {
      clearTimeout(timeoutId);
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

  // Navigate to heading block
  const scrollToHeading = (blockId: string) => {
    // First try to find the DOM element directly
    const blockElement = document.querySelector(`[data-id="${blockId}"]`);
    if (blockElement) {
      blockElement.scrollIntoView({ behavior: 'smooth', block: 'start' });

      // Also set cursor position if possible
      const block = editor.getBlock(blockId);
      if (block) {
        setTimeout(() => {
          editor.focus();
          editor.setTextCursorPosition(block, 'start');
        }, 300);
      }
      return;
    }

    // Fallback: try using editor API
    const block = editor.getBlock(blockId);
    if (block) {
      editor.focus();
      editor.setTextCursorPosition(block, 'start');
    }
  };

  return (
    <div className={`blocknote-editor-wrapper ${className} ${!editable ? 'read-only-mode' : ''} flex h-full relative`}>
      {/* Main editor */}
      <div className="flex-1 min-w-0 h-full">
        <BlockNoteView
          editor={editor}
          theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
          sideMenu={editable}
          slashMenu={editable}
          formattingToolbar={editable}
          filePanel={editable}
          tableHandles={editable}
        />
      </div>

      {/* Document Outline - Fixed on right side */}
      {showOutline && headings.length > 0 && (
        <div
          className={cn(
            "absolute right-0 top-4 z-10 transition-all duration-200",
            outlineOpen ? "w-56" : "w-10"
          )}
        >
          {/* Toggle button */}
          <button
            onClick={() => setOutlineOpen(!outlineOpen)}
            className={cn(
              "absolute top-0 z-10 p-1.5 rounded-md transition-all",
              "hover:bg-secondary/80 text-muted-foreground hover:text-foreground bg-background border border-border shadow-sm",
              outlineOpen ? "right-2" : "right-1"
            )}
            title={outlineOpen ? "Fechar índice" : "Abrir índice"}
          >
            <List className="h-4 w-4" />
          </button>

          {/* Outline panel */}
          <div
            className={cn(
              "transition-all duration-200 ease-out max-h-[60vh] overflow-y-auto border border-border rounded-lg bg-background shadow-lg mt-8",
              outlineOpen ? "opacity-100 translate-x-0 mr-2" : "opacity-0 translate-x-4 pointer-events-none"
            )}
          >
            <div className="p-3">
              <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">
                Índice
              </p>
              <nav className="space-y-0.5">
                {headings.map((heading) => (
                  <button
                    key={heading.id}
                    onClick={() => scrollToHeading(heading.id)}
                    className={cn(
                      "w-full text-left text-sm py-1 px-2 rounded-md transition-colors",
                      "hover:bg-secondary/60 text-muted-foreground hover:text-foreground",
                      "truncate block"
                    )}
                    style={{ paddingLeft: `${(heading.level - 1) * 12 + 8}px` }}
                    title={heading.text}
                  >
                    {heading.text}
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
