import { measureOneLine } from './measureOneLine'
import {
  getProperties,
  getSourceText,
  parseJsonTree,
  type JsonNode,
  type JsonProperty,
} from './parseJsonTree'

export interface PrintJsonOptions {
  /** An empty string prints the whole document without any spacing. */
  indentation: string
  /** Objects and arrays below the top level stay on one line when that line is at most this long. */
  oneLineLimit?: number
  shouldSortKeys: boolean
}

interface PrintItem {
  /** The key and colon of a property. Empty for an array item. */
  prefix: string
  node: JsonNode
}

interface Spacing {
  start: string
  between: string
  end: string
}

const NO_SPACING: Spacing = { start: '', between: ',', end: '' }
const ONE_LINE_ARRAY_SPACING: Spacing = { start: '', between: ', ', end: '' }
const ONE_LINE_OBJECT_SPACING: Spacing = { start: ' ', between: ', ', end: ' ' }

/** Copies every key and value from the source text as written, so large numbers and key order survive. */
export function printJson(
  text: string,
  { indentation, oneLineLimit = 0, shouldSortKeys }: PrintJsonOptions,
): string {
  const root = parseJsonTree(text)
  const oneLineLengths = oneLineLimit > 0 ? measureOneLine(root) : null
  const isMinified = indentation === ''
  const colon = isMinified ? ':' : ': '
  const parts: string[] = []

  function toPrintItems(node: JsonNode): PrintItem[] {
    if (node.type === 'array') {
      return (node.children ?? []).map((item) => ({ prefix: '', node: item }))
    }
    const properties = getProperties(node)
    const orderedProperties = shouldSortKeys ? properties.toSorted(compareKeys) : properties
    return orderedProperties.map(({ keyNode, valueNode }) => ({
      prefix: getSourceText(text, keyNode) + colon,
      node: valueNode,
    }))
  }

  function getSpacing(node: JsonNode, lineStart: string, isOnOneLine: boolean): Spacing {
    if (isMinified) return NO_SPACING
    if (isOnOneLine) {
      return node.type === 'array' ? ONE_LINE_ARRAY_SPACING : ONE_LINE_OBJECT_SPACING
    }
    const itemStart = `\n${lineStart}${indentation}`
    return { start: itemStart, between: `,${itemStart}`, end: `\n${lineStart}` }
  }

  function fitsOnOneLine(node: JsonNode, usedLength: number): boolean {
    const oneLineLength = oneLineLengths?.get(node)
    return oneLineLength !== undefined && usedLength + oneLineLength <= oneLineLimit
  }

  function printNode(node: JsonNode, lineStart: string, isOnOneLine: boolean) {
    if (node.type !== 'array' && node.type !== 'object') {
      parts.push(getSourceText(text, node))
      return
    }
    const brackets = node.type === 'array' ? '[]' : '{}'
    const items = toPrintItems(node)
    if (items.length === 0) {
      parts.push(brackets)
      return
    }
    const spacing = getSpacing(node, lineStart, isOnOneLine)
    const itemLineStart = lineStart + indentation
    parts.push(brackets.charAt(0), spacing.start)
    items.forEach((item, itemIndex) => {
      const commaLength = itemIndex < items.length - 1 ? 1 : 0
      const usedLength = itemLineStart.length + item.prefix.length + commaLength
      if (itemIndex > 0) parts.push(spacing.between)
      parts.push(item.prefix)
      printNode(item.node, itemLineStart, isOnOneLine || fitsOnOneLine(item.node, usedLength))
    })
    parts.push(spacing.end, brackets.charAt(1))
  }

  printNode(root, '', false)
  return parts.join('')
}

function compareKeys(first: JsonProperty, second: JsonProperty): number {
  if (first.key === second.key) return 0
  return first.key < second.key ? -1 : 1
}
