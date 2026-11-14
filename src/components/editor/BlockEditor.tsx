import { useMemo, useEffect, useRef, useCallback } from 'react';
import { useCreateBlockNote, SuggestionMenuController, getDefaultReactSlashMenuItems } from '@blocknote/react';
import type { DefaultReactSuggestionItem } from '@blocknote/react';
import { BlockNoteView } from '@blocknote/mantine';
import { BlockNoteSchema, defaultBlockSpecs, createCodeBlockSpec, createExtension } from '@blocknote/core';
import type { Block, PartialBlock } from '@blocknote/core';
import { pt as blockNotePt } from '@blocknote/core/locales';
import { createHighlighter } from 'shiki';
import { createHighlightPlugin } from 'prosemirror-highlight';
import { createParser } from 'prosemirror-highlight/shiki';
import { Code, FileText } from 'lucide-react';
import '@blocknote/core/fonts/inter.css';
import '@blocknote/mantine/style.css';
import './editor-styles.css';
import { useTheme } from '@/hooks/useTheme';
import type { Json } from '@/integrations/supabase/types';
import { monacoCodeBlockSpec } from './MonacoCodeBlock';

// ─── Shiki-enhanced Code Block ────────────────────────────────────────────────

const SUPPORTED_LANGUAGES = {
  text: { name: 'Plain Text', aliases: ['plaintext', 'txt'] },
  javascript: { name: 'JavaScript', aliases: ['js'] },
  typescript: { name: 'TypeScript', aliases: ['ts'] },
  jsx: { name: 'JSX', aliases: [] },
  tsx: { name: 'TSX', aliases: [] },
  html: { name: 'HTML', aliases: [] },
  css: { name: 'CSS', aliases: [] },
  scss: { name: 'SCSS', aliases: ['sass'] },
  json: { name: 'JSON', aliases: [] },
  python: { name: 'Python', aliases: ['py'] },
  java: { name: 'Java', aliases: [] },
  cpp: { name: 'C++', aliases: ['c++'] },
  c: { name: 'C', aliases: [] },
  rust: { name: 'Rust', aliases: ['rs'] },
  go: { name: 'Go', aliases: [] },
  sql: { name: 'SQL', aliases: [] },
  bash: { name: 'Shell', aliases: ['sh', 'shell', 'zsh'] },
  yaml: { name: 'YAML', aliases: ['yml'] },
  markdown: { name: 'Markdown', aliases: ['md'] },
  php: { name: 'PHP', aliases: [] },
  ruby: { name: 'Ruby', aliases: ['rb'] },
  kotlin: { name: 'Kotlin', aliases: ['kt'] },
  swift: { name: 'Swift', aliases: [] },
};

// Code block WITHOUT built-in Shiki (we add our own dual-theme plugin below)
const shikiCodeBlock = createCodeBlockSpec({
  defaultLanguage: 'text',
  supportedLanguages: SUPPORTED_LANGUAGES,
  indentLineWithTab: true,
});

const editorSchema = BlockNoteSchema.create({
  blockSpecs: { ...defaultBlockSpecs, codeBlock: shikiCodeBlock, monacoCodeBlock: monacoCodeBlockSpec() },
});

// ─── Dual-theme Shiki extension ───────────────────────────────────────────────
// Loads github-light + github-dark and outputs CSS variables so light/dark mode
// tokens are controlled purely by CSS (no hardcoded inline colors).

const highlighterPromise = createHighlighter({
  langs: Object.keys(SUPPORTED_LANGUAGES).filter(l => l !== 'text'),
  themes: ['github-light', 'github-dark'],
});

let cachedParser: ReturnType<typeof createParser> | null = null;

const dualThemeParser = (opts: Parameters<ReturnType<typeof createParser>>[0]) => {
  if (!cachedParser) {
    return highlighterPromise.then(h => {
      cachedParser = createParser(h, {
        themes: { light: 'github-light', dark: 'github-dark' },
        defaultColor: false,
      });
    });
  }
  return cachedParser(opts);
};

const shikiExtension = createExtension({
  key: 'shiki-dual-theme',
  prosemirrorPlugins: [
    createHighlightPlugin({
      parser: dualThemeParser as any,
      languageExtractor: (node) => node.attrs.language,
      nodeTypes: ['codeBlock'],
    }),
  ],
});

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
  onCreateSubPage?: () => void;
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
        props: { checked: (li.attrs?.checked ?? false) as boolean },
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

type EditorBlock = Block<
  typeof editorSchema.blockSchema,
  typeof editorSchema.inlineContentSchema,
  typeof editorSchema.styleSchema
>;

function extractHeadingsFromBlocks(blocks: EditorBlock[]): HeadingItem[] {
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

export function BlockEditor({ content, onChange, readOnly = false, onHeadingsChange, uploadFile, onReady, onCreateSubPage }: BlockEditorProps) {
  const { resolvedTheme } = useTheme();
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onHeadingsRef = useRef(onHeadingsChange);
  onHeadingsRef.current = onHeadingsChange;
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const saveTimerRef = useRef<ReturnType<typeof setTimeout>>();

  const initialContent = useMemo(() => normalizeToBlocks(content), []);

  const editor = useCreateBlockNote({ initialContent, uploadFile, schema: editorSchema, extensions: [shikiExtension], dictionary: blockNotePt });

  // Expose handle to parent
  useEffect(() => {
    onReadyRef.current?.({
      exportMarkdown: () => Promise.resolve(editor.blocksToMarkdownLossy(editor.document)),
    });
  }, [editor]);

  // Extract headings on mount
  useEffect(() => {
    onHeadingsRef.current?.(extractHeadingsFromBlocks(editor.document));
  }, [editor]);

  // Disable spellcheck on code block contenteditable areas
  useEffect(() => {
    const disableSpellcheck = () => {
      const codeEditables = document.querySelectorAll<HTMLElement>(
        '.bn-block-content[data-content-type="codeBlock"] code[contenteditable]'
      );
      codeEditables.forEach(el => { el.spellcheck = false; });
    };
    disableSpellcheck();
    const observer = new MutationObserver(disableSpellcheck);
    const editorEl = editor.domElement;
    if (editorEl) observer.observe(editorEl, { subtree: true, childList: true });
    return () => observer.disconnect();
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

  const getSlashMenuItems = useCallback(async (_query: string): Promise<DefaultReactSuggestionItem[]> => {
    const defaults = getDefaultReactSlashMenuItems(editor);
    const filtered = defaults.filter(item => (item as any).key !== 'page');

    const monacoItem: DefaultReactSuggestionItem = {
      title: 'Código Monaco',
      onItemClick: () => {
        editor.insertBlocks(
          [{ type: 'monacoCodeBlock' as any }],
          editor.getTextCursorPosition().block,
          'after'
        );
      },
      subtext: 'Editor de código com IntelliSense (VSCode)',
      group: 'Básicos',
      icon: <Code size={18} />,
      aliases: ['code', 'monaco', 'vscode', 'codigo'],
    };

    if (!onCreateSubPage) return [...filtered, monacoItem];

    const pageItem: DefaultReactSuggestionItem = {
      title: 'Página',
      onItemClick: () => onCreateSubPage(),
      subtext: 'Cria uma sub-página ligada a esta nota',
      group: 'Básicos',
      icon: <FileText size={18} />,
      aliases: ['page', 'pagina', 'subpagina', 'sub'],
    };
    return [...filtered, monacoItem, pageItem];
  }, [editor, onCreateSubPage]);

  return (
    <BlockNoteView
      editor={editor}
      editable={!readOnly}
      theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
      onChange={handleChange}
      className="bn-app-editor"
      slashMenu={false}
    >
      <SuggestionMenuController
        triggerCharacter="/"
        getItems={getSlashMenuItems}
      />
    </BlockNoteView>
  );
}
