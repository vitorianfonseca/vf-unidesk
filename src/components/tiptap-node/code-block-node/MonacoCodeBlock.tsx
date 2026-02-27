import React, { useCallback, useEffect, useRef, useState } from 'react'
import { NodeViewWrapper } from '@tiptap/react'
import { createPortal } from 'react-dom'
import Editor from '@monaco-editor/react'
import { createLowlight, common } from 'lowlight'

const lowlight = createLowlight(common)

// Map lowlight language names → Monaco language IDs where they differ
const LOWLIGHT_TO_MONACO: Record<string, string> = {
  bash: 'shell', sh: 'shell', zsh: 'shell',
  text: 'plaintext', plain: 'plaintext',
  cs: 'csharp',
}
function toMonacoLang(lang: string): string {
  return LOWLIGHT_TO_MONACO[lang] ?? lang
}

const LANGUAGES = [
  // Web
  'html', 'css', 'scss', 'less', 'javascript', 'typescript',
  // Backend / Systems
  'python', 'java', 'csharp', 'cpp', 'c', 'go', 'rust', 'php', 'ruby', 'swift', 'kotlin', 'dart', 'scala',
  // Science / Data
  'matlab', 'r', 'julia',
  // Query / DB
  'sql', 'mysql', 'pgsql',
  // Config / Markup
  'json', 'yaml', 'xml', 'markdown', 'ini',
  // Shell
  'shell', 'powershell',
  // Other
  'graphql', 'dockerfile', 'lua',
]

// Pretty display labels for languages where the ID isn't self-explanatory
const LANGUAGE_LABELS: Record<string, string> = {
  cpp:        'C++',
  csharp:     'C#',
  shell:      'Bash',
  dockerfile: 'Docker',
  pgsql:      'PostgreSQL',
  mysql:      'MySQL',
}

function getFileName(lang: string) {
  if (!lang || lang === 'plaintext') return 'untitled'
  const map: Record<string, string> = {
    javascript: 'js', typescript: 'ts', markdown: 'md', python: 'py',
    csharp: 'cs', cpp: 'cpp', shell: 'sh', powershell: 'ps1',
    yaml: 'yml', dockerfile: 'Dockerfile', kotlin: 'kt', scala: 'sc',
    matlab: 'm', julia: 'jl',
  }
  return lang === 'dockerfile' ? 'Dockerfile' : `main.${map[lang] ?? lang}`
}

function useIsDark() {
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains('dark')
  )
  useEffect(() => {
    const obs = new MutationObserver(() =>
      setIsDark(document.documentElement.classList.contains('dark'))
    )
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => obs.disconnect()
  }, [])
  return isDark
}

// CSS variable helpers — resolve at render time so they're always up to date
const v = (name: string, alpha?: number) =>
  alpha !== undefined ? `hsl(var(${name}) / ${alpha})` : `hsl(var(${name}))`

// Register MATLAB language (not built-in to Monaco)
function registerMatlab(monaco: any) {
  const id = 'matlab'
  if (monaco.languages.getLanguages().some((l: any) => l.id === id)) return
  monaco.languages.register({ id })
  monaco.languages.setMonarchTokensProvider(id, {
    keywords: [
      'for', 'while', 'if', 'elseif', 'else', 'end', 'function', 'return',
      'break', 'continue', 'switch', 'case', 'otherwise', 'try', 'catch',
      'global', 'persistent', 'classdef', 'properties', 'methods', 'events',
      'true', 'false', 'NaN', 'Inf',
    ],
    tokenizer: {
      root: [
        [/%[^\n]*/, 'comment'],
        [/"(?:[^"\\]|\\.)*"/, 'string'],
        [/'[^']*'/, 'string'],
        [/\b\d+(\.\d+)?([eE][+-]?\d+)?i?\b/, 'number'],
        [/\b(?:for|while|if|elseif|else|end|function|return|break|continue|switch|case|otherwise|try|catch|global|persistent|classdef|properties|methods|events|true|false|NaN|Inf)\b/, 'keyword'],
        [/@[a-zA-Z_]\w*/, 'entity.name.function'],
        [/[a-zA-Z_]\w*(?=\s*\()/, 'entity.name.function'],
        [/[a-zA-Z_]\w*/, 'variable'],
        [/[=+\-*\\^~<>&|!/]/, 'keyword.operator'],
        [/[{}()[\]]/, 'delimiter'],
        [/[,;]/, 'delimiter'],
      ],
    },
  })
}

// Define both Monaco themes once (idempotent — Monaco ignores re-definitions)
function defineThemes(monaco: any) {
  // Material Theme Lighter High Contrast
  monaco.editor.defineTheme('unidesk-light', {
    base: 'vs',
    inherit: true,
    rules: [
      { token: 'keyword',              foreground: '7c4dff', fontStyle: 'bold' },
      { token: 'keyword.operator',     foreground: '39adb5' },
      { token: 'storage.type',         foreground: '7c4dff' },
      { token: 'string',               foreground: '91b859' },
      { token: 'string.escape',        foreground: 'f76d47' },
      { token: 'comment',              foreground: 'aabfc9', fontStyle: 'italic' },
      { token: 'number',               foreground: 'f76d47' },
      { token: 'constant',             foreground: 'f76d47' },
      { token: 'entity.name.function', foreground: '6182b8' },
      { token: 'entity.name.type',     foreground: 'ff5370' },
      { token: 'type',                 foreground: 'ff5370' },
      { token: 'variable',             foreground: '39adb5' },
      { token: 'identifier',           foreground: '39adb5' },
      { token: 'delimiter',            foreground: '546e7a' },
      { token: 'operator',             foreground: '39adb5' },
      { token: 'tag',                  foreground: 'ff5370' },
      { token: 'attribute.name',       foreground: 'f76d47' },
      { token: 'attribute.value',      foreground: '91b859' },
      { token: 'metatag',              foreground: 'ff5370' },
    ],
    colors: {
      'editor.background':                  '#fafafa',
      'editor.foreground':                  '#546e7a',
      'editorLineNumber.foreground':        '#cfd8dc',
      'editorLineNumber.activeForeground':  '#90a4ae',
      'editor.lineHighlightBackground':     '#f0f4f5',
      'editorCursor.foreground':            '#7c4dff',
      'editor.selectionBackground':         '#80cbc450',
      'editor.inactiveSelectionBackground': '#80cbc420',
      'editorWidget.background':            '#f0f4f5',
      'editorSuggestWidget.background':     '#f0f4f5',
      'editorIndentGuide.background1':      '#e0e7ea',
    },
  })

  // Material Theme Darker
  monaco.editor.defineTheme('unidesk-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'keyword',              foreground: 'c792ea', fontStyle: 'bold' },
      { token: 'keyword.operator',     foreground: '89ddff' },
      { token: 'storage.type',         foreground: 'c792ea' },
      { token: 'string',               foreground: 'c3e88d' },
      { token: 'string.escape',        foreground: 'c3e88d' },
      { token: 'comment',              foreground: '546e7a', fontStyle: 'italic' },
      { token: 'number',               foreground: 'f78c6c' },
      { token: 'constant',             foreground: 'f78c6c' },
      { token: 'entity.name.function', foreground: '82aaff' },
      { token: 'entity.name.type',     foreground: 'ffcb6b' },
      { token: 'type',                 foreground: 'ffcb6b' },
      { token: 'variable',             foreground: 'eeffff' },
      { token: 'identifier',           foreground: 'eeffff' },
      { token: 'delimiter',            foreground: '89ddff' },
      { token: 'operator',             foreground: '89ddff' },
      { token: 'tag',                  foreground: 'f07178' },
      { token: 'attribute.name',       foreground: 'ffcb6b' },
      { token: 'attribute.value',      foreground: 'c3e88d' },
      { token: 'metatag',              foreground: 'f07178' },
    ],
    colors: {
      'editor.background':                  '#212121',
      'editor.foreground':                  '#eeffff',
      'editorLineNumber.foreground':        '#37474f',
      'editorLineNumber.activeForeground':  '#546e7a',
      'editor.lineHighlightBackground':     '#2c2c2c',
      'editorCursor.foreground':            '#89ddff',
      'editor.selectionBackground':         '#717cb440',
      'editor.inactiveSelectionBackground': '#717cb420',
      'editorWidget.background':            '#1a1a1a',
      'editorSuggestWidget.background':     '#1a1a1a',
      'editorIndentGuide.background1':      '#2c2c2c',
    },
  })
}

export function MonacoCodeBlockView({ node, updateAttributes, getPos, editor }: any) {
  const isDark = useIsDark()
  const editorBg = isDark ? '#212121' : '#fafafa'
  const [language, setLanguage] = useState(node.attrs.language || 'auto')
  const [autoDetectedLang, setAutoDetectedLang] = useState<string>('')
  const [code, setCode] = useState(node.textContent || '')
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewKey, setPreviewKey] = useState(0)
  const [editorHeight, setEditorHeight] = useState(50)
  const monacoRef = useRef<any>(null)
  const isUpdatingRef = useRef(false)
  const autoDetectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // The language actually passed to Monaco — when in auto mode, use what lowlight detected
  const monacoLang = language === 'auto' ? (autoDetectedLang || 'plaintext') : language

  // Filename shown in the top bar
  const displayFilename = language === 'auto' && autoDetectedLang
    ? getFileName(autoDetectedLang)
    : language === 'auto'
      ? 'untitled'
      : getFileName(language)

  // Run auto-detection on initial mount if language is 'auto'
  useEffect(() => {
    if (language === 'auto' && code.trim().length >= 10) {
      try {
        const result = lowlight.highlightAuto(code)
        const detected = (result.data as any)?.language
        if (detected) setAutoDetectedLang(toMonacoLang(detected))
      } catch {
        // intentional: ignore detection errors
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Sync Tiptap → Monaco on external changes (undo/redo)
  useEffect(() => {
    const ed = monacoRef.current
    if (!ed) return
    if (ed.getValue() !== node.textContent) {
      isUpdatingRef.current = true
      ed.setValue(node.textContent)
      isUpdatingRef.current = false
    }
  }, [node.textContent])

  const handleBeforeMount = useCallback((monaco: any) => {
    registerMatlab(monaco)
    defineThemes(monaco)
  }, [])

  const handleMount = useCallback((ed: any) => {
    monacoRef.current = ed

    const baseHeight = { current: 50 }

    const syncHeight = () => {
      const next = Math.min(600, Math.max(40, ed.getContentHeight()))
      baseHeight.current = next
    }

    ed.onDidContentSizeChange(syncHeight)
    requestAnimationFrame(() => {
      syncHeight()
      setEditorHeight(baseHeight.current)
    })

    // Expand on focus so there's room to write + see autocomplete
    ed.onDidFocusEditorWidget(() => {
      setEditorHeight(Math.max(baseHeight.current + 260, 300))
    })

    // Collapse back to content size on blur
    ed.onDidBlurEditorWidget(() => {
      syncHeight()
      setEditorHeight(baseHeight.current)
    })
  }, [])

  const handleChange = useCallback((value: string | undefined) => {
    if (isUpdatingRef.current) return
    const newCode = value ?? ''
    setCode(newCode)
    const pos = getPos()
    if (typeof pos !== 'number') return
    const { tr, schema } = editor.state
    const start = pos + 1
    const end = pos + node.nodeSize - 1
    if (newCode === '') {
      if (start < end) tr.delete(start, end)
    } else {
      tr.replaceWith(start, end, schema.text(newCode))
    }
    editor.view.dispatch(tr)

    // Auto-detect language (debounced 600ms) when in auto mode
    if (language === 'auto' && newCode.trim().length >= 10) {
      if (autoDetectTimerRef.current) clearTimeout(autoDetectTimerRef.current)
      autoDetectTimerRef.current = setTimeout(() => {
        try {
          const result = lowlight.highlightAuto(newCode)
          const detected = (result.data as any)?.language
          if (detected) setAutoDetectedLang(toMonacoLang(detected))
        } catch {
          // intentional: ignore detection errors
        }
      }, 600)
    } else if (newCode.trim().length < 10) {
      setAutoDetectedLang('')
    }
  }, [editor, getPos, node.nodeSize, language])

  const handleLanguageChange = useCallback((lang: string) => {
    setLanguage(lang)
    updateAttributes({ language: lang })
    if (lang !== 'auto') setAutoDetectedLang('') // clear detection when picking manual lang
    if (previewOpen && lang !== 'html') setPreviewOpen(false)
  }, [updateAttributes, previewOpen])

  return (
    <NodeViewWrapper>
      <div contentEditable={false} style={{ margin: '1.5rem 0' }}>

        {/* Editor wrapper */}
        <div style={{
          borderRadius: '12px',
          overflow: 'hidden',
          border: `1px solid ${v('--border')}`,
          boxShadow: `0 4px 24px ${v('--foreground', 0.06)}, 0 0 0 1px ${v('--primary', 0.08)}`,
          background: editorBg,
        }}>
          {/* Top bar */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.6rem 1rem',
            background: v('--muted'),
            borderBottom: `1px solid ${v('--border')}`,
            gap: '1rem',
          }}>
            {/* Left: single dot + filename */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div style={{
                width: 10, height: 10, borderRadius: '50%',
                background: v('--primary'),
                boxShadow: `0 0 0 2px ${v('--primary', 0.2)}`,
              }} />
              <span style={{
                fontFamily: "'DM Sans', system-ui, sans-serif",
                fontSize: '0.875rem',
                color: v('--muted-foreground'),
                letterSpacing: '0.02em',
              }}>
                {displayFilename}
              </span>
            </div>

            {/* Right: language select + preview */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <select
                value={language}
                onChange={e => handleLanguageChange(e.target.value)}
                style={{
                  appearance: 'none',
                  background: v('--background'),
                  border: `1px solid ${v('--border')}`,
                  color: v('--foreground'),
                  fontFamily: "'DM Sans', system-ui, sans-serif",
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  letterSpacing: '0.05em',
                  padding: '0.3rem 0.65rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                <option value="auto">
                  {autoDetectedLang ? `AUTO · ${autoDetectedLang.toUpperCase()}` : 'AUTO'}
                </option>
                {LANGUAGES.map(l => (
                  <option key={l} value={l}>
                    {LANGUAGE_LABELS[l] ?? l.toUpperCase()}
                  </option>
                ))}
              </select>

              {monacoLang === 'html' && (
                <button
                  onClick={() => { setPreviewKey(k => k + 1); setPreviewOpen(true) }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    background: v('--primary'),
                    color: v('--primary-foreground'),
                    border: 'none',
                    borderRadius: '6px',
                    padding: '0.3rem 0.75rem',
                    fontFamily: 'inherit',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    letterSpacing: '0.02em',
                    boxShadow: `0 2px 10px ${v('--primary', 0.35)}`,
                  }}
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                  Preview
                </button>
              )}
            </div>
          </div>

          {/* Monaco Editor — height is driven by content */}
          <Editor
            height={editorHeight}
            language={monacoLang}
            defaultValue={node.textContent || ''}
            beforeMount={handleBeforeMount}
            onMount={handleMount}
            onChange={handleChange}
            theme={isDark ? 'unidesk-dark' : 'unidesk-light'}
            options={{
              fontSize: 15,
              fontFamily: "'Menlo', 'Monaco', 'Consolas', 'Courier New', monospace",
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              lineNumbers: 'on',
              roundedSelection: true,
              automaticLayout: true,
              padding: { top: 14, bottom: 14 },
              smoothScrolling: true,
              cursorSmoothCaretAnimation: 'on',
              overviewRulerLanes: 0,
              // Fixes autocomplete popup being clipped by overflow containers
              fixedOverflowWidgets: true,
              quickSuggestions: { other: true, comments: false, strings: true },
              suggestOnTriggerCharacters: true,
              acceptSuggestionOnEnter: 'on',
              tabCompletion: 'on',
              wordBasedSuggestions: 'currentDocument',
              scrollbar: {
                vertical: 'hidden',
                alwaysConsumeMouseWheel: false,
              },
            }}
          />
        </div>

        {/* Preview overlay */}
        {previewOpen && createPortal(
          <div
            style={{
              position: 'fixed', inset: 0,
              background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(6px)',
              zIndex: 9999,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
            onClick={e => { if (e.target === e.currentTarget) setPreviewOpen(false) }}
          >
            <div style={{
              width: 'min(900px, 92vw)',
              height: 'min(640px, 88vh)',
              background: v('--card'),
              borderRadius: '16px',
              overflow: 'hidden',
              border: `1px solid ${v('--border')}`,
              boxShadow: `0 40px 100px rgba(0,0,0,0.4)`,
              display: 'flex', flexDirection: 'column',
            }}>
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '0.65rem 1rem',
                borderBottom: `1px solid ${v('--border')}`,
                background: v('--muted'),
              }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  fontSize: '0.78rem', fontWeight: 600, color: v('--muted-foreground'),
                  letterSpacing: '0.06em', textTransform: 'uppercase',
                }}>
                  <div style={{ width: 7, height: 7, borderRadius: '50%', background: v('--primary') }} />
                  Live Preview
                </div>
                <button
                  onClick={() => setPreviewOpen(false)}
                  style={{
                    background: v('--secondary'),
                    border: `1px solid ${v('--border')}`,
                    color: v('--muted-foreground'),
                    width: 26, height: 26, borderRadius: '6px',
                    cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.9rem',
                  }}
                >✕</button>
              </div>
              <iframe
                key={previewKey}
                style={{ flex: 1, width: '100%', border: 'none', background: '#fff' }}
                srcDoc={code}
                sandbox="allow-scripts allow-same-origin"
                title="HTML Preview"
              />
            </div>
          </div>,
          document.body
        )}
      </div>
    </NodeViewWrapper>
  )
}
