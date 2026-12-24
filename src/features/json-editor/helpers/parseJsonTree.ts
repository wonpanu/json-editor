import { parseTree, type Node } from 'jsonc-parser'

export type JsonNode = Node

export interface JsonProperty {
  key: string
  keyNode: JsonNode
  valueNode: JsonNode
}

/** Expects valid JSON: run `findJsonError` first. Nodes keep offsets into the text, so no value is converted. */
export function parseJsonTree(text: string): JsonNode {
  const root = parseTree(text, [], { disallowComments: true })
  if (root === undefined) {
    throw new Error('The JSON has no value')
  }
  return root
}

export function getProperties(objectNode: JsonNode): JsonProperty[] {
  return (objectNode.children ?? []).flatMap((propertyNode) => {
    const [keyNode, valueNode] = propertyNode.children ?? []
    if (keyNode === undefined || valueNode === undefined) {
      return []
    }
    return [{ key: String(keyNode.value), keyNode, valueNode }]
  })
}

export function getSourceText(text: string, node: JsonNode): string {
  return text.slice(node.offset, node.offset + node.length)
}
