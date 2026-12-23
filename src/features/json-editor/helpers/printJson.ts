import {
  getProperties,
  getSourceText,
  parseJsonTree,
  type JsonNode,
  type JsonProperty,
} from './parseJsonTree'

export interface PrintJsonOptions {
  indentation: string
  shouldSortKeys: boolean
}

/** Copies every key and value from the source text as written, so large numbers and key order survive. */
export function printJson(text: string, { indentation, shouldSortKeys }: PrintJsonOptions): string {
  const isMinified = indentation === ''
  const parts: string[] = []

  function printItems(brackets: string, printers: (() => void)[], lineStart: string) {
    const itemLineStart = lineStart + indentation
    parts.push(brackets.charAt(0))
    printers.forEach((printItem, itemIndex) => {
      if (itemIndex > 0) parts.push(',')
      if (!isMinified) parts.push('\n', itemLineStart)
      printItem()
    })
    if (printers.length > 0 && !isMinified) parts.push('\n', lineStart)
    parts.push(brackets.charAt(1))
  }

  function printNode(node: JsonNode, lineStart: string) {
    const childLineStart = lineStart + indentation

    if (node.type === 'array') {
      const items = node.children ?? []
      printItems(
        '[]',
        items.map((item) => () => printNode(item, childLineStart)),
        lineStart,
      )
      return
    }
    if (node.type === 'object') {
      const properties = getProperties(node)
      const orderedProperties = shouldSortKeys ? properties.toSorted(compareKeys) : properties
      const printers = orderedProperties.map(({ keyNode, valueNode }) => () => {
        parts.push(getSourceText(text, keyNode), isMinified ? ':' : ': ')
        printNode(valueNode, childLineStart)
      })
      printItems('{}', printers, lineStart)
      return
    }
    parts.push(getSourceText(text, node))
  }

  printNode(parseJsonTree(text), '')
  return parts.join('')
}

function compareKeys(first: JsonProperty, second: JsonProperty): number {
  if (first.key === second.key) return 0
  return first.key < second.key ? -1 : 1
}
