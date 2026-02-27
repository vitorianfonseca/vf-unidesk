import { mergeAttributes, Node } from "@tiptap/core"

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    columns: {
      /**
       * Insert a multi-column layout block
       * @param count Number of columns (default: 2)
       */
      insertColumns: (count?: number) => ReturnType
    }
  }
}

/**
 * Inner column node — holds block content within a columns layout.
 * Not directly insertable by the user; always created inside a `columns` node.
 */
export const Column = Node.create({
  name: "column",

  group: "column",

  content: "block+",

  defining: true,

  parseHTML() {
    return [{ tag: 'div[data-type="column"]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "column",
        class: "tiptap-column",
      }),
      0,
    ]
  },
})

/**
 * Outer columns container — wraps two or more `column` nodes in a flex layout.
 * Insert via slash command or `editor.commands.insertColumns(2)`.
 */
export const Columns = Node.create({
  name: "columns",

  group: "block",

  content: "column{2,}",

  defining: true,

  parseHTML() {
    return [{ tag: 'div[data-type="columns"]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "columns",
        class: "tiptap-columns",
      }),
      0,
    ]
  },

  addCommands() {
    return {
      insertColumns:
        (count = 2) =>
        ({ commands }) =>
          commands.insertContent({
            type: this.name,
            content: Array.from({ length: count }, () => ({
              type: "column",
              content: [{ type: "paragraph" }],
            })),
          }),
    }
  },
})
