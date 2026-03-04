import { useMemo, useEffect, useRef, useCallback } from 'react';
import { useCreateBlockNote } from '@blocknote/react';
import { BlockNoteView } from '@blocknote/mantine';
import type { Block, PartialBlock } from '@blocknote/core';
import '@blocknote/core/fonts/inter.css';
import '@blocknote/mantine/style.css';
import { useTheme } from '@/hooks/useTheme';
import type { Json } from '@/integrations/supabase/types';

export interface HeadingItem {
  id: string;
  text: string;
  level: number;
}

export interface BlockEditorHandle {
  exportMarkdown: () => Promise<string>;
}

interface BlockEditorProps {
  content: Json;
  onChange: (content: Json) => void;
  readOnly?: boolean;
  onHeadingsChange?: (headings: HeadingItem[]) => void;
  uploadFile?: (file: File) => Promise<string>;
  onReady?: (handle: BlockEditorHandle) => void;
}

// ─── Minimal TipTap JSON type (for converting legacy content) ─────────────────

interface TiptapJSONContent {
  type?: string;
  attrs?: Record<string, unknown>;
  content?: TiptapJSONContent[];
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  text?: string;
}

// ─── Content Conversion ───────────────────────────────────────────────────────

function extractText(nodes: TiptapJSONContent[]): string {
  return nodes.map(n => n.text ?? '').join('');
}

function convertInline(nodes?: TiptapJSONContent[]): any[] {
  if (!nodes) return [];
  return nodes.flatMap((node): any[] => {
    if (node.type === 'text') {
      const styles: Record<string, boolean> = {};
      (node.marks ?? []).forEach((m: any) => {
        if (m.type === 'bold') styles.bold = true;
        if (m.type === 'italic') styles.italic = true;
        if (m.type === 'underline') styles.underline = true;
        if (m.type === 'strike') styles.strikethrough = true;
        if (m.type === 'code') styles.code = true;
      });
      return [{ type: 'text', text: node.text ?? '', styles }];
    }
    if (node.type === 'link') {
      return [{
        type: 'link',
        href: node.attrs?.href ?? '',
        content: convertInline(node.content),
      }];
    }
    return [{ type: 'text', text: node.text ?? '', styles: {} }];
  });
}

function convertNode(node: TiptapJSONContent): PartialBlock[] {
  switch (node.type) {
    case 'paragraph':
      return [{ type: 'paragraph', content: convertInline(node.content) }];
    case 'heading':
      return [{ type: 'heading', props: { level: node.attrs?.level ?? 1 } as any, content: convertInline(node.content) }];
    case 'bulletList':
      return (node.content ?? []).map(li => ({
        type: 'bulletListItem' as const,
        content: convertInline(li.content?.[0]?.content),
      }));
    case 'orderedList':
      return (node.content ?? []).map(li => ({
        type: 'numberedListItem' as const,
        content: convertInline(li.content?.[0]?.content),
      }));
    case 'taskList':
      return (node.content ?? []).map(li => ({
        type: 'checkListItem' as const,
        props: { checked: li.attrs?.checked ?? false },
        content: convertInline(li.content?.[0]?.content),
      }));
    case 'blockquote':
      return [{ type: 'paragraph', content: convertInline(node.content?.[0]?.content) }];
    case 'codeBlock':
      return [{
        type: 'codeBlock' as const,
        props: { language: node.attrs?.language ?? 'text' } as any,
        content: [{ type: 'text', text: extractText(node.content ?? []), styles: {} }] as any,
      }];
    case 'image':
      return [{
        type: 'image' as const,
        props: { url: node.attrs?.src ?? '', caption: node.attrs?.alt ?? '' } as any,
      }];
    case 'horizontalRule':
      return [{ type: 'paragraph', content: [] }];
    default:
      return [{ type: 'paragraph', content: convertInline(node.content) }];
  }
}

function tiptapToBlocks(doc: TiptapJSONContent): PartialBlock[] {
  const blocks = (doc.content ?? []).flatMap(node => convertNode(node));
  return blocks.length > 0 ? blocks : [{ type: 'paragraph', content: [] }];
}

function normalizeToBlocks(content: Json): PartialBlock[] {
  if (Array.isArray(content) && content.length > 0) return content as PartialBlock[];
  if (content && typeof content === 'object' && !Array.isArray(content) && (content as any).type === 'doc') {
    return tiptapToBlocks(content as TiptapJSONContent);
  }
  return [{ type: 'paragraph', content: [] }];
}

// ─── Headings Extraction ──────────────────────────────────────────────────────

function extractHeadingsFromBlocks(blocks: Block[]): HeadingItem[] {
  const result: HeadingItem[] = [];
  for (const block of blocks) {
    if (block.type === 'heading') {
      const text = (block.content as any[])
        .filter((c: any) => c.type === 'text')
        .map((c: any) => c.text ?? '')
        .join('')
        .trim();
      if (text) result.push({ id: text, text, level: (block.props as any).level ?? 1 });
    }
    if (block.children?.length) result.push(...extractHeadingsFromBlocks(block.children));
  }
  return result;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function BlockEditor({ content, onChange, readOnly = false, onHeadingsChange, uploadFile, onReady }: BlockEditorProps) {
  const { resolvedTheme } = useTheme();
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onHeadingsRef = useRef(onHeadingsChange);
  onHeadingsRef.current = onHeadingsChange;
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const saveTimerRef = useRef<ReturnType<typeof setTimeout>>();

  const initialContent = useMemo(() => normalizeToBlocks(content), []);

  const editor = useCreateBlockNote({ initialContent, uploadFile });

  // Expose handle to parent
  useEffect(() => {
    onReadyRef.current?.({
      exportMarkdown: () => editor.blocksToMarkdownLossy(editor.document),
    });
  }, [editor]);

  // Extract headings on mount
  useEffect(() => {
    onHeadingsRef.current?.(extractHeadingsFromBlocks(editor.document));
  }, [editor]);

  // Flush pending save on unmount
  useEffect(() => {
    return () => {
      clearTimeout(saveTimerRef.current);
      onChangeRef.current(editor.document as unknown as Json);
    };
  }, [editor]);

  const handleChange = useCallback(() => {
    clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      onChangeRef.current(editor.document as unknown as Json);
    }, 800);
    onHeadingsRef.current?.(extractHeadingsFromBlocks(editor.document));
  }, [editor]);

  return (
    <BlockNoteView
      editor={editor}
      editable={!readOnly}
      theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
      onChange={handleChange}
      className="bn-app-editor"
    />
  );
}
