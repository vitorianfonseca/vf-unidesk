import { Image } from "@tiptap/extension-image"
import { ReactNodeViewRenderer } from "@tiptap/react"
import { ResizableImageView } from "./ResizableImage"

export const ResizableImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: (el) => {
          const w = el.getAttribute("width")
          return w ? parseInt(w, 10) : null
        },
        renderHTML: (attrs) => {
          if (!attrs.width) return {}
          return {
            width: attrs.width,
            style: `width: ${attrs.width}px`,
          }
        },
      },
    }
  },

  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageView)
  },
})
