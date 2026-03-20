// Monokai Pro Filter Sun — light variant of Monokai Pro
// Palette: https://monokai.pro (Filter Sun)
import type { ThemeRegistrationRaw } from 'shiki';

export const monokaiProFilterSun: ThemeRegistrationRaw = {
  name: 'monokai-pro-filter-sun',
  type: 'light',
  colors: {
    'editor.background': '#fdf6e3',
    'editor.foreground': '#534741',
    'editorCursor.foreground': '#fc618d',
    'editor.selectionBackground': '#f3e5c5',
    'editor.lineHighlightBackground': '#f8f0dc',
  },
  tokenColors: [
    {
      scope: ['comment', 'punctuation.definition.comment', 'string.comment'],
      settings: { foreground: '#bab6ae', fontStyle: 'italic' },
    },
    {
      scope: [
        'keyword',
        'keyword.control',
        'keyword.operator.new',
        'keyword.other.important',
        'storage.modifier',
        'keyword.operator.logical',
        'keyword.operator.bitwise',
        'keyword.operator.arithmetic',
        'keyword.operator.assignment',
        'keyword.operator.comparison',
        'keyword.operator.relational',
      ],
      settings: { foreground: '#fc618d' },
    },
    {
      scope: [
        'storage.type',
        'storage.type.class',
        'storage.type.function',
        'storage.type.interface',
        'storage.type.enum',
        'storage.type.arrow',
        'storage.type.async',
      ],
      settings: { foreground: '#fc618d', fontStyle: 'italic' },
    },
    {
      scope: [
        'string',
        'string.quoted',
        'string.template',
        'string.regexp',
        'punctuation.definition.string',
      ],
      settings: { foreground: '#db9c30' },
    },
    {
      scope: [
        'constant.numeric',
        'constant.language',
        'constant.character',
        'constant.other',
        'support.constant',
      ],
      settings: { foreground: '#7bd88f' },
    },
    {
      scope: [
        'entity.name.function',
        'support.function',
        'meta.function-call entity.name.function',
        'variable.function',
      ],
      settings: { foreground: '#fd9353' },
    },
    {
      scope: [
        'entity.name.type',
        'entity.name.class',
        'entity.name.tag',
        'support.class',
        'support.type',
      ],
      settings: { foreground: '#5ad4e6' },
    },
    {
      scope: [
        'entity.name.namespace',
        'entity.name.module',
        'entity.other.inherited-class',
      ],
      settings: { foreground: '#5ad4e6', fontStyle: 'italic' },
    },
    {
      scope: [
        'variable',
        'variable.other',
        'variable.language',
        'variable.other.readwrite',
      ],
      settings: { foreground: '#534741' },
    },
    {
      scope: ['variable.other.constant', 'variable.other.enummember'],
      settings: { foreground: '#7bd88f' },
    },
    {
      scope: ['entity.other.attribute-name', 'meta.tag.attributes'],
      settings: { foreground: '#fd9353' },
    },
    {
      scope: [
        'punctuation',
        'punctuation.separator',
        'punctuation.terminator',
        'punctuation.accessor',
        'meta.brace',
      ],
      settings: { foreground: '#86837e' },
    },
    {
      scope: ['markup.heading', 'entity.name.section'],
      settings: { foreground: '#fc618d', fontStyle: 'bold' },
    },
    {
      scope: ['markup.bold', 'punctuation.definition.bold'],
      settings: { fontStyle: 'bold' },
    },
    {
      scope: ['markup.italic', 'punctuation.definition.italic'],
      settings: { fontStyle: 'italic' },
    },
    {
      scope: ['markup.inline.raw', 'markup.fenced_code'],
      settings: { foreground: '#7bd88f' },
    },
    {
      scope: ['meta.import', 'keyword.control.import', 'keyword.control.export'],
      settings: { foreground: '#fc618d' },
    },
    {
      scope: ['support.type.property-name', 'support.type.vendored.property-name'],
      settings: { foreground: '#5ad4e6' },
    },
    {
      scope: ['invalid', 'invalid.illegal'],
      settings: { foreground: '#fc618d', fontStyle: 'underline' },
    },
  ],
};
