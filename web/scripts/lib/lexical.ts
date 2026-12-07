/**
 * Kleine Helfer, um Lexical-Rich-Text (das Format des Payload-Editors) per Skript zu erzeugen.
 * Text mit **fett** wird als fett formatiert.
 */
type Node = Record<string, unknown>

const textNodes = (text: string): Node[] =>
  text
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((part) => {
      const bold = part.startsWith('**') && part.endsWith('**')
      return {
        type: 'text',
        text: bold ? part.slice(2, -2) : part,
        format: bold ? 1 : 0,
        detail: 0,
        mode: 'normal',
        style: '',
        version: 1,
      }
    })

export const p = (text: string): Node => ({
  type: 'paragraph',
  children: textNodes(text),
  direction: 'ltr',
  format: '',
  indent: 0,
  textFormat: 0,
  version: 1,
})

export const h = (tag: 'h1' | 'h2' | 'h3' | 'h4', text: string): Node => ({
  type: 'heading',
  tag,
  children: textNodes(text),
  direction: 'ltr',
  format: '',
  indent: 0,
  version: 1,
})

export const root = (...children: Node[]) => ({
  root: {
    type: 'root',
    children,
    direction: 'ltr' as const,
    format: '' as const,
    indent: 0,
    version: 1,
  },
})
