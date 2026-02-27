"use client"

import React, { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { EditorContent, EditorContext, useEditor, useCurrentEditor } from "@tiptap/react"
import "katex/dist/katex.min.css"

// --- Tiptap Core Extensions ---
import { StarterKit } from "@tiptap/starter-kit"
import { Mathematics, migrateMathStrings } from "@tiptap/extension-mathematics"
import { TableKit } from "@tiptap/extension-table"
import { ResizableImage } from "@/components/tiptap-node/image-node/resizable-image-extension"
import { TaskItem, TaskList } from "@tiptap/extension-list"
import { TextAlign } from "@tiptap/extension-text-align"
import { Typography } from "@tiptap/extension-typography"
import { Highlight } from "@tiptap/extension-highlight"
import { Subscript } from "@tiptap/extension-subscript"
import { Superscript } from "@tiptap/extension-superscript"
import { Underline } from "@tiptap/extension-underline"
import { Selection } from "@tiptap/extensions"
import Placeholder from "@tiptap/extension-placeholder"

// --- UI Primitives ---
import { Button } from "@/components/tiptap-ui-primitive/button"
import { Spacer } from "@/components/tiptap-ui-primitive/spacer"
import {
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
} from "@/components/tiptap-ui-primitive/toolbar"

// --- Tiptap Node ---
import { ImageUploadNode } from "@/components/tiptap-node/image-upload-node/image-upload-node-extension"
import { HorizontalRule } from "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node-extension"
import { MonacoCodeBlock } from "@/components/tiptap-node/code-block-node/monaco-code-block-extension"
import { Column, Columns } from "@/components/tiptap-node/column-node/column-node-extension"
import "@/components/tiptap-node/blockquote-node/blockquote-node.scss"
import "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node.scss"
import "@/components/tiptap-node/list-node/list-node.scss"
import "@/components/tiptap-node/image-node/image-node.scss"
import "@/components/tiptap-node/heading-node/heading-node.scss"
import "@/components/tiptap-node/paragraph-node/paragraph-node.scss"

// --- Tiptap UI ---
import { HeadingDropdownMenu } from "@/components/tiptap-ui/heading-dropdown-menu"
import { ImageUploadButton } from "@/components/tiptap-ui/image-upload-button"
import { ListDropdownMenu } from "@/components/tiptap-ui/list-dropdown-menu"
import { BlockquoteButton } from "@/components/tiptap-ui/blockquote-button"
import { CodeBlockButton } from "@/components/tiptap-ui/code-block-button"
import {
  ColorHighlightPopover,
  ColorHighlightPopoverContent,
  ColorHighlightPopoverButton,
} from "@/components/tiptap-ui/color-highlight-popover"
import {
  LinkPopover,
  LinkContent,
  LinkButton,
} from "@/components/tiptap-ui/link-popover"
import { MarkButton } from "@/components/tiptap-ui/mark-button"
import { TextAlignButton } from "@/components/tiptap-ui/text-align-button"
import { UndoRedoButton } from "@/components/tiptap-ui/undo-redo-button"

// --- Icons ---
import { ArrowLeftIcon } from "@/components/tiptap-icons/arrow-left-icon"
import { HighlighterIcon } from "@/components/tiptap-icons/highlighter-icon"
import { LinkIcon } from "@/components/tiptap-icons/link-icon"
import { Sigma, Table2 } from "lucide-react"

// --- Hooks ---
import { useIsBreakpoint } from "@/hooks/use-is-breakpoint"
import { useWindowSize } from "@/hooks/use-window-size"
import { useCursorVisibility } from "@/hooks/use-cursor-visibility"

// --- Lib ---
import { handleImageUpload, MAX_FILE_SIZE } from "@/lib/tiptap-utils"
import {
  normalizeToTiptap,
  extractHeadingsFromTiptap,
  SlashCommandExtension,
} from "@/components/editor/RichEditor"
import type { HeadingItem } from "@/components/editor/RichEditor"
import type { Json } from "@/integrations/supabase/types"
import { pickHighlightColorsByValue } from "@/components/tiptap-ui/color-highlight-button"

// --- Styles ---
import "@/components/tiptap-templates/simple/simple-editor.scss"
import "@/components/tiptap-node/column-node/column-node.scss"

export interface SimpleEditorProps {
  content?: Json
  onChange?: (content: Json) => void
  readOnly?: boolean
  onHeadingsChange?: (headings: HeadingItem[]) => void
  /** Rendered between toolbar and editor content (e.g. note title input) */
  titleSlot?: React.ReactNode
  /** When provided, toolbar is portaled into this element (fixes scroll z-index) */
  toolbarPortalTarget?: HTMLElement | null
}

const HIGHLIGHT_COLORS = pickHighlightColorsByValue([
  "var(--tt-color-highlight-primary)",
  "var(--tt-color-highlight-green)",
  "var(--tt-color-highlight-blue)",
  "var(--tt-color-highlight-red)",
  "var(--tt-color-highlight-purple)",
  "var(--tt-color-highlight-yellow)",
])

function MathInsertButton() {
  const { editor } = useCurrentEditor()
  const [open, setOpen] = useState(false)
  const [latex, setLatex] = useState("")
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handleClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [open])

  const handleInsert = () => {
    if (!editor || !latex.trim()) return
    editor.chain().focus().insertBlockMath({ latex: latex.trim() }).run()
    setLatex("")
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative">
      <Button
        type="button"
        variant="ghost"
        data-active-state={open ? "on" : "off"}
        onClick={() => setOpen(!open)}
        tooltip="Fórmula matemática"
        tabIndex={-1}
      >
        <Sigma className="tiptap-button-icon" />
      </Button>
      {open && (
        <div className="absolute top-full left-0 mt-1 z-50 bg-card border border-border rounded-lg shadow-lg p-3 w-60">
          <p className="text-xs text-muted-foreground mb-2 font-medium">LaTeX</p>
          <input
            className="w-full text-sm border border-border rounded-md px-2.5 py-1.5 bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/50"
            placeholder="E = mc^2"
            value={latex}
            onChange={e => setLatex(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); handleInsert() } if (e.key === "Escape") setOpen(false) }}
            autoFocus
          />
          <div className="flex justify-end gap-1.5 mt-2.5">
            <button
              className="text-xs px-2.5 py-1 rounded-md hover:bg-secondary text-muted-foreground transition-colors"
              onClick={() => setOpen(false)}
            >
              Cancelar
            </button>
            <button
              className="text-xs px-2.5 py-1 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              onClick={handleInsert}
            >
              Inserir
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function InsertTableButton() {
  const { editor } = useCurrentEditor()

  const handleInsert = () => {
    editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
  }

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={handleInsert}
      tooltip="Inserir tabela"
      tabIndex={-1}
    >
      <Table2 className="tiptap-button-icon" />
    </Button>
  )
}

const MainToolbarContent = ({
  onHighlighterClick,
  onLinkClick,
  isMobile,
}: {
  onHighlighterClick: () => void
  onLinkClick: () => void
  isMobile: boolean
}) => {
  return (
    <>
      <Spacer />

      <ToolbarGroup>
        <UndoRedoButton action="undo" />
        <UndoRedoButton action="redo" />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <HeadingDropdownMenu levels={[1, 2, 3, 4]} portal={isMobile} />
        <ListDropdownMenu
          types={["bulletList", "orderedList", "taskList"]}
          portal={isMobile}
        />
        <BlockquoteButton />
        <CodeBlockButton />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <MarkButton type="bold" />
        <MarkButton type="italic" />
        <MarkButton type="strike" />
        <MarkButton type="code" />
        <MarkButton type="underline" />
        {!isMobile ? (
          <ColorHighlightPopover colors={HIGHLIGHT_COLORS} />
        ) : (
          <ColorHighlightPopoverButton onClick={onHighlighterClick} />
        )}
        {!isMobile ? <LinkPopover /> : <LinkButton onClick={onLinkClick} />}
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <MarkButton type="superscript" />
        <MarkButton type="subscript" />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <TextAlignButton align="left" />
        <TextAlignButton align="center" />
        <TextAlignButton align="right" />
        <TextAlignButton align="justify" />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <ImageUploadButton text="Add" />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <MathInsertButton />
        <InsertTableButton />
      </ToolbarGroup>

      <Spacer />
    </>
  )
}

const MobileToolbarContent = ({
  type,
  onBack,
}: {
  type: "highlighter" | "link"
  onBack: () => void
}) => (
  <>
    <ToolbarGroup>
      <Button variant="ghost" onClick={onBack}>
        <ArrowLeftIcon className="tiptap-button-icon" />
        {type === "highlighter" ? (
          <HighlighterIcon className="tiptap-button-icon" />
        ) : (
          <LinkIcon className="tiptap-button-icon" />
        )}
      </Button>
    </ToolbarGroup>

    <ToolbarSeparator />

    {type === "highlighter" ? (
      <ColorHighlightPopoverContent colors={HIGHLIGHT_COLORS} />
    ) : (
      <LinkContent />
    )}
  </>
)

export function SimpleEditor({
  content,
  onChange,
  readOnly = false,
  onHeadingsChange,
  titleSlot,
  toolbarPortalTarget,
}: SimpleEditorProps) {
  const isMobile = useIsBreakpoint()
  const { height } = useWindowSize()
  const [mobileView, setMobileView] = useState<"main" | "highlighter" | "link">(
    "main"
  )
  const toolbarRef = useRef<HTMLDivElement>(null)

  // Stable refs so onUpdate closure never goes stale
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange
  const onHeadingsChangeRef = useRef(onHeadingsChange)
  onHeadingsChangeRef.current = onHeadingsChange

  const saveTimerRef = useRef<ReturnType<typeof setTimeout>>()
  const headingsTimerRef = useRef<ReturnType<typeof setTimeout>>()

  // Normalize once on mount (component is re-keyed when note switches)
  const [initialContent] = useState(() => normalizeToTiptap(content as Json))

  const editor = useEditor({
    immediatelyRender: false,
    editorProps: {
      attributes: {
        autocomplete: "off",
        autocorrect: "off",
        autocapitalize: "off",
        "aria-label": "Main content area, start typing to enter text.",
        class: "simple-editor",
      },
      handlePaste(view, event) {
        const items = Array.from(event.clipboardData?.items ?? [])
        const imageItem = items.find(item => item.type.startsWith("image/"))
        if (!imageItem) return false
        const file = imageItem.getAsFile()
        if (!file) return false
        event.preventDefault()
        handleImageUpload(file)
          .then(url => {
            const node = view.state.schema.nodes.image.create({ src: url })
            view.dispatch(view.state.tr.replaceSelectionWith(node))
          })
          .catch(err => console.error("Image paste upload failed:", err))
        return true
      },
      handleDrop(view, event, _slice, moved) {
        if (moved) return false
        const files = Array.from(event.dataTransfer?.files ?? [])
        const imageFile = files.find(f => f.type.startsWith("image/"))
        if (!imageFile) return false
        event.preventDefault()
        const coords = { left: event.clientX, top: event.clientY }
        const pos = view.posAtCoords(coords)?.pos ?? view.state.selection.from
        handleImageUpload(imageFile)
          .then(url => {
            const node = view.state.schema.nodes.image.create({ src: url })
            view.dispatch(view.state.tr.insert(pos, node))
          })
          .catch(err => console.error("Image drop upload failed:", err))
        return true
      },
    },
    extensions: [
      StarterKit.configure({
        horizontalRule: false,
        codeBlock: false,
        link: {
          openOnClick: false,
          enableClickSelection: true,
        },
      }),
      Placeholder.configure({
        placeholder: "Escreve aqui...",
        showOnlyCurrent: true,
      }),
      Underline,
      HorizontalRule,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Highlight.configure({ multicolor: true }),
      ResizableImage,
      Typography,
      Superscript,
      Subscript,
      Selection,
      MonacoCodeBlock,
      ImageUploadNode.configure({
        accept: "image/*",
        maxSize: MAX_FILE_SIZE,
        limit: 3,
        upload: handleImageUpload,
        onError: (error) => console.error("Upload failed:", error),
      }),
      Mathematics.configure({ katexOptions: { throwOnError: false } }),
      TableKit.configure({ resizable: true }),
      Column,
      Columns,
      SlashCommandExtension,
    ],
    content: initialContent,
    editable: !readOnly,
    onCreate: ({ editor: e }) => {
      migrateMathStrings(e)
    },
    onUpdate: ({ editor: e }) => {
      const json = e.getJSON()
      clearTimeout(saveTimerRef.current)
      saveTimerRef.current = setTimeout(() => {
        onChangeRef.current?.(json as Json)
      }, 800)
      clearTimeout(headingsTimerRef.current)
      headingsTimerRef.current = setTimeout(() => {
        onHeadingsChangeRef.current?.(extractHeadingsFromTiptap(json))
      }, 500)
    },
  })

  // Extract headings on mount + flush pending save on unmount
  useEffect(() => {
    if (!editor) return
    const json = editor.getJSON()
    onHeadingsChangeRef.current?.(extractHeadingsFromTiptap(json))
    return () => {
      clearTimeout(saveTimerRef.current)
      clearTimeout(headingsTimerRef.current)
      if (!editor.isDestroyed) onChangeRef.current?.(editor.getJSON() as Json)
    }
  }, [editor])

  // Sync readOnly prop
  useEffect(() => {
    if (!editor) return
    editor.setEditable(!readOnly)
  }, [editor, readOnly])

  const rect = useCursorVisibility({
    editor,
    overlayHeight: toolbarRef.current?.getBoundingClientRect().height ?? 0,
  })

  useEffect(() => {
    if (!isMobile && mobileView !== "main") {
      setMobileView("main")
    }
  }, [isMobile, mobileView])

  const toolbarNode = (
    <Toolbar
      ref={toolbarRef}
      style={{
        ...(isMobile
          ? {
              bottom: `calc(100% - ${height - rect.y}px)`,
            }
          : {}),
      }}
    >
      {mobileView === "main" ? (
        <MainToolbarContent
          onHighlighterClick={() => setMobileView("highlighter")}
          onLinkClick={() => setMobileView("link")}
          isMobile={isMobile}
        />
      ) : (
        <MobileToolbarContent
          type={mobileView === "highlighter" ? "highlighter" : "link"}
          onBack={() => setMobileView("main")}
        />
      )}
    </Toolbar>
  )

  return (
    <div className="simple-editor-embed">
      <EditorContext.Provider value={{ editor }}>
        {toolbarPortalTarget
          ? createPortal(toolbarNode, toolbarPortalTarget)
          : toolbarNode}

        {titleSlot}

        <EditorContent
          editor={editor}
          role="presentation"
          className="simple-editor-content"
        />
      </EditorContext.Provider>
    </div>
  )
}
