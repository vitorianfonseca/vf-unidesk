import { useEffect, useRef, useState } from "react"
import type { NodeViewProps } from "@tiptap/react"
import { NodeViewWrapper } from "@tiptap/react"

export const ResizableImageView: React.FC<NodeViewProps> = ({
  node,
  updateAttributes,
  selected,
  editor,
}) => {
  const { src, alt, title, width } = node.attrs as {
    src: string
    alt?: string
    title?: string
    width?: number | null
  }

  const imageRef = useRef<HTMLImageElement>(null)
  const [isResizing, setIsResizing] = useState(false)
  const startX = useRef(0)
  const startWidth = useRef(0)
  const isEditable = editor.isEditable

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    startX.current = e.clientX
    startWidth.current = imageRef.current?.offsetWidth ?? (width as number) ?? 300
    setIsResizing(true)
  }

  useEffect(() => {
    if (!isResizing) return

    const handleMouseMove = (e: MouseEvent) => {
      const delta = e.clientX - startX.current
      const newWidth = Math.max(80, Math.min(startWidth.current + delta, 900))
      updateAttributes({ width: Math.round(newWidth) })
    }

    const handleMouseUp = () => {
      setIsResizing(false)
    }

    document.addEventListener("mousemove", handleMouseMove)
    document.addEventListener("mouseup", handleMouseUp)

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isResizing, updateAttributes])

  return (
    <NodeViewWrapper
      as="div"
      className={`resizable-image-wrapper${selected ? " selected" : ""}${isResizing ? " resizing" : ""}`}
    >
      <img
        ref={imageRef}
        src={src}
        alt={alt ?? ""}
        title={title ?? ""}
        style={width ? { width: `${width}px` } : undefined}
        draggable={false}
      />
      {selected && isEditable && (
        <div
          className="resize-handle"
          onMouseDown={handleMouseDown}
          title="Arrastar para redimensionar"
        />
      )}
    </NodeViewWrapper>
  )
}
