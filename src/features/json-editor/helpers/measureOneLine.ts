import { getProperties, type JsonNode } from './parseJsonTree'

/** Characters each node takes when printed on one line, brackets and spaces included. Visits every node once. */
export function measureOneLine(root: JsonNode): Map<JsonNode, number> {
  const lengths = new Map<JsonNode, number>()

  function measure(node: JsonNode): number {
    const length = measureNode(node)
    lengths.set(node, length)
    return length
  }

  function measureNode(node: JsonNode): number {
    const itemCount = node.children?.length ?? 0
    const separatorsLength = Math.max(0, itemCount - 1) * ', '.length

    if (node.type === 'array') {
      let length = '[]'.length + separatorsLength
      for (const item of node.children ?? []) length += measure(item)
      return length
    }
    if (node.type === 'object') {
      let length = (itemCount === 0 ? '{}' : '{  }').length + separatorsLength
      for (const { keyNode, valueNode } of getProperties(node)) {
        length += keyNode.length + ': '.length + measure(valueNode)
      }
      return length
    }
    return node.length
  }

  measure(root)
  return lengths
}
