import { describe, expect, it } from 'vitest'
import { compareJson, MAX_LISTED_DIFFERENCES, type Difference } from './compareJson'

function summarize({ kind, left, right }: Difference) {
  return `${kind} ${left.path.join('.')} | ${right.path.join('.')}`
}

describe('compareJson', () => {
  it('should ignore key order and whitespace', () => {
    // Arrange
    const left = '{"a": 1, "b": {"c": [1, 2], "d": null}}'
    const right = '{"b":{"d":null,"c":[1,2]},"a":1}'

    // Act
    const { differences } = compareJson(left, right)

    // Assert
    expect(differences).toEqual([])
  })

  it('should list added, removed and changed values with their paths', () => {
    // Arrange
    const left = '{"same": 1, "gone": true, "deep": {"city": "Oslo"}}'
    const right = '{"same": 1, "deep": {"city": "Bergen"}, "fresh": []}'

    // Act
    const { differences, counts } = compareJson(left, right)

    // Assert
    expect(differences.map(summarize)).toEqual([
      'removed gone | ',
      'changed deep.city | deep.city',
      'added  | fresh',
    ])
    expect(counts).toEqual({ added: 1, removed: 1, changed: 1 })
  })

  it('should give text ranges that cover the key and the value', () => {
    // Arrange
    const left = '{"a": 1, "b": 2}'
    const right = '{"a": 1, "b": 30}'

    // Act
    const [difference] = compareJson(left, right).differences

    // Assert
    expect(difference?.left).toEqual({ path: ['b'], from: 9, to: 15, isPresent: true })
    expect(difference?.right).toEqual({ path: ['b'], from: 9, to: 16, isPresent: true })
  })

  it('should report one added item when an item is inserted at the start of an array', () => {
    // Arrange
    const left = '[1, 2, 3]'
    const right = '[0, 1, 2, 3]'

    // Act
    const { differences } = compareJson(left, right)

    // Assert
    expect(differences.map(summarize)).toEqual(['added  | 0'])
  })

  it('should look inside an edited array item when another item was removed', () => {
    // Arrange
    const left = '[{"id": 1}, {"id": 2}, {"id": 3, "n": "x"}]'
    const right = '[{"id": 2}, {"id": 3, "n": "y"}]'

    // Act
    const { differences } = compareJson(left, right)

    // Assert
    expect(differences.map(summarize)).toEqual(['removed 0 | ', 'changed 2.n | 1.n'])
  })

  it('should pair an edited item with the most similar one, not the one at the same place', () => {
    // Arrange
    const left = `[{"sku":"PEN","title":"Pen","price":1},{"sku":"BAG","title":"Bag","price":24}]`
    const right = `[{"sku":"BAG","title":"Bag","price":30},{"sku":"CAP","title":"Cap","price":18}]`

    // Act
    const { differences } = compareJson(left, right)

    // Assert
    expect(differences.map(summarize)).toEqual([
      'removed 0 | ',
      'changed 1.price | 0.price',
      'added  | 1',
    ])
  })

  it('should see a difference between large numbers that JavaScript would round together', () => {
    // Arrange
    const left = '{"id": 12345678901234567890}'
    const right = '{"id": 12345678901234567891}'

    // Act
    const { counts } = compareJson(left, right)

    // Assert
    expect(counts.changed).toBe(1)
  })

  it('should treat a changed type as one change', () => {
    // Arrange
    const left = '{"a": [1]}'
    const right = '{"a": {"0": 1}}'

    // Act
    const { differences } = compareJson(left, right)

    // Assert
    expect(differences.map(summarize)).toEqual(['changed a | a'])
  })

  it('should tell the string "1" from the number 1', () => {
    // Act
    const { counts } = compareJson('["1", true]', '[1, "true"]')

    // Assert
    expect(counts.changed).toBe(2)
  })

  it('should count every difference but list only the first ones', () => {
    // Arrange
    const left = JSON.stringify(Array.from({ length: 10_050 }, () => 'a'))
    const right = JSON.stringify(Array.from({ length: 10_050 }, () => 'b'))

    // Act
    const { differences, counts } = compareJson(left, right)

    // Assert
    expect(counts.changed).toBe(10_050)
    expect(differences).toHaveLength(MAX_LISTED_DIFFERENCES)
  })
})
