import { CodeBlock } from '@tiptap/extension-code-block'
import { ReactNodeViewRenderer } from '@tiptap/react'
import { MonacoCodeBlockView } from './MonacoCodeBlock'

export const MonacoCodeBlock = CodeBlock.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      language: {
        default: 'auto',
        parseHTML: el =>
          el.getAttribute('data-language') ||
          (el.querySelector('code')?.className || '').replace('language-', '') ||
          'auto',
        renderHTML: attrs => ({ 'data-language': attrs.language }),
      },
    }
  },

  addNodeView() {
    return ReactNodeViewRenderer(MonacoCodeBlockView)
  },
})
