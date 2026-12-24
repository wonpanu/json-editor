import { normalizeNumber } from './normalizeNumber'
import { getProperties, getSourceText, type JsonNode } from './parseJsonTree'

export type Fingerprint = number
export type GetFingerprint = (text: string, node: JsonNode) => Fingerprint

/** Equal values get the same id, whatever their key order or whitespace. Ids are comparable across documents. */
export function createFingerprinter(): GetFingerprint {
  const idsByContent = new Map<string, Fingerprint>()
  const idsByNode = new WeakMap<JsonNode, Fingerprint>()

  function describe(text: string, node: JsonNode): string {
    switch (node.type) {
      case 'object':
        return `{${getProperties(node)
          .map(({ key, valueNode }) => `${JSON.stringify(key)}:${getFingerprint(text, valueNode)}`)
          .sort()
          .join()}`
      case 'array':
        return `[${(node.children ?? []).map((item) => getFingerprint(text, item)).join()}`
      case 'number':
        return normalizeNumber(getSourceText(text, node))
      default:
        return JSON.stringify(node.value)
    }
  }

  function getFingerprint(text: string, node: JsonNode): Fingerprint {
    const knownId = idsByNode.get(node)
    if (knownId !== undefined) {
      return knownId
    }
    const content = describe(text, node)
    const id = idsByContent.get(content) ?? idsByContent.size
    idsByContent.set(content, id)
    idsByNode.set(node, id)
    return id
  }

  return getFingerprint
}
