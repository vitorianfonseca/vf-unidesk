import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { useEditor, EditorContent, ReactNodeViewRenderer, NodeViewWrapper, ReactRenderer } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import type { JSONContent } from '@tiptap/core';
import type { NodeViewProps, Editor, Range } from '@tiptap/core';
import { Extension } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Typography from '@tiptap/extension-typography';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Highlight from '@tiptap/extension-highlight';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { createLowlight, common } from 'lowlight';
import Suggestion from '@tiptap/suggestion';
import MonacoEditor from '@monaco-editor/react';
import { useTheme } from '@/hooks/useTheme';
import type { Json } from '@/integrations/supabase/types';
import { cn } from '@/lib/utils';
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough, Highlighter, Code,
  AlignLeft, AlignCenter, AlignRight,
  Heading1, Heading2, Heading3,
  List, ListOrdered, Quote, Code2, Minus, Type, Columns2,
} from 'lucide-react';

export interface HeadingItem {
  id: string;
  text: string;
  level: number;
}

interface RichEditorProps {
  content: Json;
  onChange: (content: Json) => void;
  readOnly?: boolean;
  placeholder?: string;
  onHeadingsChange?: (headings: HeadingItem[]) => void;
}

const lowlight = createLowlight(common);

// ─── Content Normalization ────────────────────────────────────────────────────

export function normalizeToTiptap(content: Json): JSONContent {
  if (
    content &&
    typeof content === 'object' &&
    !Array.isArray(content) &&
    (content as Record<string, unknown>).type === 'doc'
  ) {
    return content as JSONContent;
  }
  if (Array.isArray(content)) {
    return blockNoteToTiptap(content);
  }
  return { type: 'doc', content: [{ type: 'paragraph' }] };
}

function blockNoteToTiptap(blocks: any[]): JSONContent {
  const content: JSONContent[] = [];
  let i = 0;
  while (i < blocks.length) {
    const block = blocks[i];
    if (block.type === 'bulletListItem') {
      const items: JSONContent[] = [];
      while (i < blocks.length && blocks[i].type === 'bulletListItem') {
        items.push({ type: 'listItem', content: [{ type: 'paragraph', content: convertInline(blocks[i].content) }] });
        i++;
      }
      content.push({ type: 'bulletList', content: items });
    } else if (block.type === 'numberedListItem') {
      const items: JSONContent[] = [];
      while (i < blocks.length && blocks[i].type === 'numberedListItem') {
        items.push({ type: 'listItem', content: [{ type: 'paragraph', content: convertInline(blocks[i].content) }] });
        i++;
      }
      content.push({ type: 'orderedList', content: items });
    } else {
      const node = convertBlock(block);
      if (node) content.push(node);
      i++;
    }
  }
  return { type: 'doc', content };
}

function convertBlock(block: any): JSONContent | null {
  switch (block.type) {
    case 'paragraph': return { type: 'paragraph', content: convertInline(block.content) };
    case 'heading': return { type: 'heading', attrs: { level: block.props?.level ?? 1 }, content: convertInline(block.content) };
    case 'codeBlock': return { type: 'codeBlock', attrs: { language: block.props?.language ?? 'plaintext' }, content: [{ type: 'text', text: extractBlockText(block.content) }] };
    case 'image': return block.props?.url ? { type: 'image', attrs: { src: block.props.url, alt: block.props.caption ?? '' } } : null;
    case 'blockquote': return { type: 'blockquote', content: [{ type: 'paragraph', content: convertInline(block.content) }] };
    case 'divider': return { type: 'horizontalRule' };
    default: return { type: 'paragraph', content: convertInline(block.content) };
  }
}

function convertInline(content: any[]): JSONContent[] {
  if (!Array.isArray(content)) return [];
  return content.flatMap((item): JSONContent[] => {
    if (item.type === 'text') {
      const marks: any[] = [];
      if (item.styles?.bold) marks.push({ type: 'bold' });
      if (item.styles?.italic) marks.push({ type: 'italic' });
      if (item.styles?.underline) marks.push({ type: 'underline' });
      if (item.styles?.strikethrough) marks.push({ type: 'strike' });
      if (item.styles?.code) marks.push({ type: 'code' });
      const node: JSONContent = { type: 'text', text: item.text ?? '' };
      if (marks.length) node.marks = marks;
      return [node];
    }
    if (item.type === 'link') {
      return (item.content ?? []).map((c: any): JSONContent => ({ type: 'text', text: c.text ?? '', marks: [{ type: 'link', attrs: { href: item.href ?? '' } }] }));
    }
    return [];
  });
}

function extractBlockText(content: any[]): string {
  if (!Array.isArray(content)) return '';
  return content.map((c: any) => c.text ?? '').join('');
}

// ─── Heading Extraction ───────────────────────────────────────────────────────

export function extractHeadingsFromTiptap(json: JSONContent): HeadingItem[] {
  const headings: HeadingItem[] = [];
  if (!json.content) return headings;
  for (const node of json.content) {
    if (node.type === 'heading' && node.content) {
      const text = node.content.map((n: any) => n.text ?? '').join('').trim();
      if (text) headings.push({ id: text, text, level: node.attrs?.level ?? 1 });
    }
  }
  return headings;
}

// ─── Slash Command System ─────────────────────────────────────────────────────

interface SlashCommandItem {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  keywords: string[];
  command: (opts: { editor: Editor; range: Range }) => void;
}

const SLASH_ITEMS: SlashCommandItem[] = [
  { title: 'Texto', description: 'Parágrafo normal', icon: Type, keywords: ['texto', 'para', 'p'], command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setParagraph().run() },
  { title: 'Título 1', description: 'Secção grande', icon: Heading1, keywords: ['h1', 'titulo', 'heading'], command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setHeading({ level: 1 }).run() },
  { title: 'Título 2', description: 'Secção média', icon: Heading2, keywords: ['h2', 'titulo', 'heading'], command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setHeading({ level: 2 }).run() },
  { title: 'Título 3', description: 'Secção pequena', icon: Heading3, keywords: ['h3', 'titulo', 'heading'], command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setHeading({ level: 3 }).run() },
  { title: 'Lista', description: 'Lista com marcadores', icon: List, keywords: ['ul', 'lista', 'bullet', 'marcadores'], command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleBulletList().run() },
  { title: 'Lista numerada', description: 'Lista ordenada', icon: ListOrdered, keywords: ['ol', 'numerada', 'ordenada'], command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleOrderedList().run() },
  { title: 'Citação', description: 'Bloco de citação', icon: Quote, keywords: ['quote', 'citacao', 'blockquote'], command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setBlockquote().run() },
  { title: 'Código', description: 'Bloco de código', icon: Code2, keywords: ['code', 'codigo', 'codeblock'], command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setCodeBlock().run() },
  { title: 'Divisor', description: 'Linha horizontal', icon: Minus, keywords: ['hr', 'linha', 'divisor', 'separador'], command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setHorizontalRule().run() },
  { title: 'Colunas', description: '2 colunas lado a lado', icon: Columns2, keywords: ['colunas', 'layout', 'columns', 'grid', 'col'], command: ({ editor, range }) => { const chain = editor.chain().focus().deleteRange(range); if ((editor.commands as any).insertColumns) { (chain as any).insertColumns(2).run(); } else { chain.run(); } } },
];

// SlashCommandMenu - rendered via ReactRenderer (no tippy needed)
interface SlashCommandMenuProps {
  items: SlashCommandItem[];
  command: (item: SlashCommandItem) => void;
}

interface SlashCommandMenuHandle {
  onKeyDown: (event: KeyboardEvent) => boolean;
}

const SlashCommandMenu = forwardRef<SlashCommandMenuHandle, SlashCommandMenuProps>(
  ({ items, command }, ref) => {
    const [selectedIndex, setSelectedIndex] = useState(0);

    useEffect(() => { setSelectedIndex(0); }, [items]);

    useImperativeHandle(ref, () => ({
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key === 'ArrowUp') {
          setSelectedIndex(i => (i - 1 + items.length) % Math.max(items.length, 1));
          return true;
        }
        if (event.key === 'ArrowDown') {
          setSelectedIndex(i => (i + 1) % Math.max(items.length, 1));
          return true;
        }
        if (event.key === 'Enter') {
          if (items[selectedIndex]) command(items[selectedIndex]);
          return true;
        }
        return false;
      },
    }));

    if (items.length === 0) {
      return (
        <div className="slash-menu">
          <p className="slash-menu-empty">Sem resultados</p>
        </div>
      );
    }

    return (
      <div className="slash-menu">
        {items.map((item, i) => (
          <button
            key={item.title}
            className={cn('slash-menu-item', i === selectedIndex && 'slash-menu-item--active')}
            onMouseDown={e => { e.preventDefault(); command(item); }}
            onMouseEnter={() => setSelectedIndex(i)}
          >
            <div className="slash-menu-icon">
              <item.icon className="h-4 w-4" />
            </div>
            <div className="slash-menu-text">
              <p className="slash-menu-title">{item.title}</p>
              <p className="slash-menu-desc">{item.description}</p>
            </div>
          </button>
        ))}
      </div>
    );
  }
);
SlashCommandMenu.displayName = 'SlashCommandMenu';

function filterSlashItems(query: string): SlashCommandItem[] {
  const q = query.toLowerCase().trim();
  if (!q) return SLASH_ITEMS;
  return SLASH_ITEMS.filter(item =>
    item.title.toLowerCase().includes(q) ||
    item.keywords.some(k => k.includes(q))
  );
}

export const SlashCommandExtension = Extension.create({
  name: 'slashCommands',
  addOptions() {
    return {
      suggestion: {
        char: '/',
        allowSpaces: false,
        items: ({ query }: { query: string }) => filterSlashItems(query),
        command: ({ editor, range, props }: { editor: Editor; range: Range; props: SlashCommandItem }) => {
          props.command({ editor, range });
        },
        render: () => {
          let component: ReactRenderer<SlashCommandMenuHandle> | null = null;
          let container: HTMLDivElement | null = null;

          const positionContainer = (clientRect: (() => DOMRect | null) | null | undefined) => {
            if (!container || !clientRect) return;
            const rect = clientRect();
            if (!rect) return;
            const approxHeight = 320;
            const top = rect.bottom + approxHeight > window.innerHeight
              ? rect.top - approxHeight - 4
              : rect.bottom + 4;
            container.style.top = `${top}px`;
            container.style.left = `${Math.max(8, rect.left)}px`;
          };

          return {
            onStart(props: any) {
              container = document.createElement('div');
              container.style.cssText = 'position:fixed;z-index:9999;min-width:220px;';
              document.body.appendChild(container);

              component = new ReactRenderer(SlashCommandMenu, {
                props: {
                  items: props.items as SlashCommandItem[],
                  command: (item: SlashCommandItem) => props.command(item),
                },
                editor: props.editor,
              });

              container.appendChild(component.element);
              positionContainer(props.clientRect);
            },
            onUpdate(props: any) {
              component?.updateProps({
                items: props.items as SlashCommandItem[],
                command: (item: SlashCommandItem) => props.command(item),
              });
              positionContainer(props.clientRect);
            },
            onExit() {
              container?.remove();
              component?.destroy();
              container = null;
              component = null;
            },
            onKeyDown({ event }: { event: KeyboardEvent }) {
              if (['ArrowUp', 'ArrowDown', 'Enter'].includes(event.key)) {
                return (component?.ref as SlashCommandMenuHandle | null)?.onKeyDown(event) ?? false;
              }
              return false;
            },
          };
        },
      },
    };
  },
  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        ...(this.options.suggestion as any),
      }),
    ];
  },
});

// ─── Monaco Code Block NodeView ───────────────────────────────────────────────

function MonacoCodeBlockView({ node, updateAttributes, editor, getPos }: NodeViewProps) {
  const { resolvedTheme } = useTheme();
  const [code, setCode] = useState(node.textContent);
  const debouncedUpdate = useRef<ReturnType<typeof setTimeout>>();
  const language = (node.attrs.language as string) || 'plaintext';
  const isEditable = editor.isEditable;
  const lineCount = code.split('\n').length;
  const height = Math.max(100, Math.min(600, lineCount * 20 + 32));

  const handleChange = useCallback(
    (value: string | undefined) => {
      const newCode = value ?? '';
      setCode(newCode);
      clearTimeout(debouncedUpdate.current);
      debouncedUpdate.current = setTimeout(() => {
        if (typeof getPos !== 'function') return;
        const pos = getPos();
        const { state } = editor;
        const currentNode = state.doc.nodeAt(pos);
        if (!currentNode) return;
        const end = pos + currentNode.nodeSize;
        const { tr, schema } = state;
        try {
          editor.view.dispatch(tr.replaceWith(pos + 1, end - 1, newCode.length > 0 ? schema.text(newCode) : []));
        } catch { /* stale position */ }
      }, 300);
    },
    [editor, getPos]
  );

  useEffect(() => () => clearTimeout(debouncedUpdate.current), []);

  return (
    <NodeViewWrapper className="rich-code-block my-3 rounded-lg border border-border overflow-hidden" contentEditable={false}>
      <div className="flex items-center justify-between px-3 py-1.5 bg-secondary/40 border-b border-border/60">
        <select
          value={language}
          onChange={e => updateAttributes({ language: e.target.value })}
          className="text-xs bg-transparent text-muted-foreground border-0 outline-none cursor-pointer"
          disabled={!isEditable}
        >
          {['plaintext','javascript','typescript','jsx','tsx','python','java','c','cpp','go','rust','html','css','json','yaml','bash','sql','markdown'].map(lang => (
            <option key={lang} value={lang}>{lang}</option>
          ))}
        </select>
      </div>
      <MonacoEditor
        value={code}
        language={language}
        theme={resolvedTheme === 'dark' ? 'vs-dark' : 'light'}
        height={height}
        onChange={handleChange}
        options={{
          minimap: { enabled: false }, fontSize: 13, lineNumbers: 'off',
          scrollBeyondLastLine: false, automaticLayout: true, readOnly: !isEditable,
          wordWrap: 'on', padding: { top: 8, bottom: 8 }, folding: false,
          lineDecorationsWidth: 0, glyphMargin: false, overviewRulerLanes: 0,
          scrollbar: { vertical: 'hidden', horizontal: 'hidden' },
        }}
      />
    </NodeViewWrapper>
  );
}

// ─── Bubble Menu Toolbar Button ───────────────────────────────────────────────

function ToolbarButton({ onClick, active, title, children }: { onClick: () => void; active: boolean; title: string; children: React.ReactNode }) {
  return (
    <button
      onMouseDown={e => { e.preventDefault(); onClick(); }}
      title={title}
      className={cn(
        'p-1.5 rounded text-xs transition-colors duration-100',
        active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
      )}
    >
      {children}
    </button>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function RichEditor({ content, onChange, readOnly = false, placeholder = "Escreve ou digita '/' para comandos...", onHeadingsChange }: RichEditorProps) {
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onHeadingsChangeRef = useRef(onHeadingsChange);
  onHeadingsChangeRef.current = onHeadingsChange;

  const saveTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const headingsTimerRef = useRef<ReturnType<typeof setTimeout>>();

  const [initialContent] = useState(() => normalizeToTiptap(content));

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      Placeholder.configure({
        placeholder,
        showOnlyCurrent: true,
      }),
      Typography,
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Highlight.configure({ multicolor: false }),
      CodeBlockLowlight.extend({
        addNodeView() { return ReactNodeViewRenderer(MonacoCodeBlockView); },
      }).configure({ lowlight }),
      SlashCommandExtension,
    ],
    content: initialContent,
    editable: !readOnly,
    onUpdate: ({ editor: e }) => {
      const json = e.getJSON();
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => { onChangeRef.current(json as Json); }, 800);
      clearTimeout(headingsTimerRef.current);
      headingsTimerRef.current = setTimeout(() => { onHeadingsChangeRef.current?.(extractHeadingsFromTiptap(json)); }, 500);
    },
  });

  useEffect(() => {
    if (!editor) return;
    const json = editor.getJSON();
    onHeadingsChangeRef.current?.(extractHeadingsFromTiptap(json));
    return () => {
      clearTimeout(saveTimerRef.current);
      clearTimeout(headingsTimerRef.current);
      if (!editor.isDestroyed) onChangeRef.current(editor.getJSON() as Json);
    };
  }, [editor]);

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!readOnly);
  }, [editor, readOnly]);

  if (!editor) {
    return (
      <div className="w-full h-32 bg-secondary/20 animate-pulse rounded-lg flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Carregando editor...</p>
      </div>
    );
  }

  return (
    <div className="rich-editor-container flex flex-col h-full">
      {/* Bubble Menu — appears on text selection */}
      {!readOnly && (
        <BubbleMenu
          editor={editor}
          tippyOptions={{ duration: 100, placement: 'top' }}
          className="rich-editor-bubble-menu flex items-center gap-0.5 bg-card border border-border rounded-lg shadow-lg p-1"
        >
          <ToolbarButton onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Negrito (Ctrl+B)"><Bold className="h-3.5 w-3.5" /></ToolbarButton>
          <ToolbarButton onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Itálico (Ctrl+I)"><Italic className="h-3.5 w-3.5" /></ToolbarButton>
          <ToolbarButton onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} title="Sublinhado (Ctrl+U)"><UnderlineIcon className="h-3.5 w-3.5" /></ToolbarButton>
          <ToolbarButton onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="Riscado"><Strikethrough className="h-3.5 w-3.5" /></ToolbarButton>
          <ToolbarButton onClick={() => editor.chain().focus().toggleHighlight().run()} active={editor.isActive('highlight')} title="Realçar"><Highlighter className="h-3.5 w-3.5" /></ToolbarButton>
          <ToolbarButton onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive('code')} title="Código inline"><Code className="h-3.5 w-3.5" /></ToolbarButton>
          <div className="w-px h-4 bg-border mx-0.5" />
          <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('left').run()} active={editor.isActive({ textAlign: 'left' })} title="Esquerda"><AlignLeft className="h-3.5 w-3.5" /></ToolbarButton>
          <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('center').run()} active={editor.isActive({ textAlign: 'center' })} title="Centro"><AlignCenter className="h-3.5 w-3.5" /></ToolbarButton>
          <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('right').run()} active={editor.isActive({ textAlign: 'right' })} title="Direita"><AlignRight className="h-3.5 w-3.5" /></ToolbarButton>
          <div className="w-px h-4 bg-border mx-0.5" />
          <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })} title="Título 1"><Heading1 className="h-3.5 w-3.5" /></ToolbarButton>
          <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="Título 2"><Heading2 className="h-3.5 w-3.5" /></ToolbarButton>
          <ToolbarButton onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Lista"><List className="h-3.5 w-3.5" /></ToolbarButton>
        </BubbleMenu>
      )}

      {/* Editor Content — fills the card */}
      <EditorContent editor={editor} className="flex-1 overflow-y-auto notion-editor" />
    </div>
  );
}
