import { createReactBlockSpec } from '@blocknote/react';
import Editor from '@monaco-editor/react';
import { useRef, useCallback, useState } from 'react';
import { useTheme } from '@/hooks/useTheme';

const MONACO_LANGUAGES = [
  { value: 'typescript', label: 'TypeScript' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'jsx', label: 'JSX' },
  { value: 'tsx', label: 'TSX' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'scss', label: 'SCSS' },
  { value: 'json', label: 'JSON' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'c', label: 'C' },
  { value: 'rust', label: 'Rust' },
  { value: 'go', label: 'Go' },
  { value: 'sql', label: 'SQL' },
  { value: 'shell', label: 'Shell' },
  { value: 'yaml', label: 'YAML' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'php', label: 'PHP' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'swift', label: 'Swift' },
  { value: 'plaintext', label: 'Plain Text' },
];

function MonacoBlockRenderer({ block, editor }: { block: any; editor: any }) {
  const { resolvedTheme } = useTheme();
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const [language, setLanguage] = useState<string>(block.props.language || 'typescript');

  const lineCount = (block.props.code || '').split('\n').length;
  const height = Math.min(600, Math.max(80, lineCount * 19 + 32));

  const handleEditorMount = useCallback((monacoEditor: any) => {
    monacoEditor.onDidFocusEditorWidget(() => {
      // Focus is handled by Monaco itself; no ProseMirror action needed
    });
  }, []);

  const handleChange = useCallback((value: string | undefined) => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      editor.updateBlock(block, { props: { code: value ?? '' } });
    }, 300);
  }, [block, editor]);

  const handleLanguageChange = useCallback((newLang: string) => {
    setLanguage(newLang);
    editor.updateBlock(block, { props: { language: newLang } });
  }, [block, editor]);

  return (
    <div
      className="my-1 rounded-lg overflow-hidden border border-border"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Language selector bar */}
      <div className="flex items-center gap-2 px-3 py-1.5 bg-muted/60 border-b border-border">
        <select
          value={language}
          onChange={(e) => handleLanguageChange(e.target.value)}
          className="text-xs bg-transparent text-muted-foreground border-none outline-none cursor-pointer"
          onKeyDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
        >
          {MONACO_LANGUAGES.map(lang => (
            <option key={lang.value} value={lang.value}>{lang.label}</option>
          ))}
        </select>
        <span className="ml-auto text-xs text-muted-foreground/50 select-none">Monaco</span>
      </div>

      {/* Monaco editor — stop keyboard events so ProseMirror doesn't intercept them */}
      <div onKeyDown={(e) => e.stopPropagation()}>
        <Editor
          height={`${height}px`}
          language={language}
          value={block.props.code || ''}
          theme={resolvedTheme === 'dark' ? 'vs-dark' : 'light'}
          onMount={handleEditorMount}
          onChange={handleChange}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: 'on',
            wordWrap: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 8, bottom: 8 },
            overviewRulerBorder: false,
            hideCursorInOverviewRuler: true,
            scrollbar: { vertical: 'hidden', horizontal: 'auto' },
            contextmenu: false,
          }}
        />
      </div>
    </div>
  );
}

export const monacoCodeBlockSpec = createReactBlockSpec(
  {
    type: 'monacoCodeBlock' as const,
    propSchema: {
      language: { default: 'typescript' },
      code: { default: '' },
    },
    content: 'none',
  },
  {
    render: (props) => <MonacoBlockRenderer {...props} />,
  },
);
