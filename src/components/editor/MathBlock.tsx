import { useState, useEffect, useRef } from 'react';
import { createReactBlockSpec } from '@blocknote/react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

function renderKatex(tex: string): string {
  if (!tex.trim()) return '';
  try {
    return katex.renderToString(tex, {
      throwOnError: false,
      displayMode: true,
      trust: false,
    });
  } catch {
    return '';
  }
}

const MathBlockRenderer = ({
  block,
  editor,
}: {
  block: { props: { formula: string }; id: string };
  editor: { isEditable: boolean; updateBlock: (block: any, update: any) => void };
  contentRef?: (node: HTMLElement | null) => void;
}) => {
  const [isEditing, setIsEditing] = useState(!block.props.formula);
  const [localFormula, setLocalFormula] = useState(block.props.formula || '');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Sync with external changes (undo/redo)
  useEffect(() => {
    if (!isEditing) {
      setLocalFormula(block.props.formula || '');
    }
  }, [block.props.formula, isEditing]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      const len = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(len, len);
    }
  }, [isEditing]);

  const save = () => {
    editor.updateBlock(block, { props: { formula: localFormula } });
    setIsEditing(false);
  };

  const cancel = () => {
    setLocalFormula(block.props.formula || '');
    setIsEditing(false);
  };

  const html = renderKatex(localFormula);

  return (
    <div className={`math-block${isEditing ? ' math-block--editing' : ''}`}>
      {isEditing ? (
        <div className="math-block-editor">
          <div className="math-block-editor-header">
            <span className="math-block-label">LaTeX</span>
            <span className="math-block-hint">⌘↵ guardar · Esc cancelar</span>
          </div>
          <textarea
            ref={textareaRef}
            value={localFormula}
            onChange={(e) => setLocalFormula(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                save();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                cancel();
              }
            }}
            className="math-block-textarea"
            placeholder="Ex: \int_0^\infty e^{-x^2}\,dx"
            rows={2}
            spellCheck={false}
          />
          {html && (
            <div className="math-block-live-preview">
              <div dangerouslySetInnerHTML={{ __html: html }} />
            </div>
          )}
          <div className="math-block-actions">
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                save();
              }}
              className="math-block-btn-save"
            >
              Guardar
            </button>
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                cancel();
              }}
              className="math-block-btn-cancel"
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`math-block-display${!html ? ' math-block-empty' : ''}`}
          onClick={() => editor.isEditable && setIsEditing(true)}
          title={editor.isEditable ? 'Clica para editar a fórmula' : undefined}
        >
          {html ? (
            <div dangerouslySetInnerHTML={{ __html: html }} />
          ) : (
            <span className="math-block-placeholder">Clica para adicionar uma fórmula LaTeX</span>
          )}
        </div>
      )}
    </div>
  );
};

export const MathBlock = createReactBlockSpec(
  {
    type: 'math' as const,
    propSchema: {
      formula: { default: '' },
    },
    content: 'none' as const,
  },
  {
    render: MathBlockRenderer as any,
  }
)();
