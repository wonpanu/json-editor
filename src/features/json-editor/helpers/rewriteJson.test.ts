import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { rewriteJson } from './rewriteJson'

function readFixture(fileName: string): string {
  return readFileSync(new URL(`./fixtures/${fileName}`, import.meta.url), 'utf8').trimEnd()
}

describe('rewriteJson', () => {
  it('should format with two spaces', () => {
    // Arrange
    const text = '{"name":"Ada","tags":["x",{"y":null}]}'

    // Act
    const formatted = rewriteJson(text, { layout: 'expanded', shouldSortKeys: false })

    // Assert
    expect(formatted).toBe(
      '{\n  "name": "Ada",\n  "tags": [\n    "x",\n    {\n      "y": null\n    }\n  ]\n}',
    )
  })

  it('should keep empty objects and arrays on one line', () => {
    // Arrange
    const text = '{"a":{ },"b":[\n]}'

    // Act
    const formatted = rewriteJson(text, { layout: 'expanded', shouldSortKeys: false })

    // Assert
    expect(formatted).toBe('{\n  "a": {},\n  "b": []\n}')
  })

  it('should keep every digit of large and unusual numbers', () => {
    // Arrange
    const text = '[12345678901234567890, 0.1000, 1e400, -0]'

    // Act
    const minified = rewriteJson(text, { layout: 'minified', shouldSortKeys: false })

    // Assert
    expect(minified).toBe('[12345678901234567890,0.1000,1e400,-0]')
  })

  it('should keep number-like keys in their written order', () => {
    // Arrange
    const text = '{"b": 1, "10": 2, "2": 3}'

    // Act
    const minified = rewriteJson(text, { layout: 'minified', shouldSortKeys: false })

    // Assert
    expect(minified).toBe('{"b":1,"10":2,"2":3}')
  })

  it('should keep escapes and spaces inside strings', () => {
    // Arrange
    const text = String.raw`{ "a b" : "caf\u00e9 \" { , } \n" }`

    // Act
    const minified = rewriteJson(text, { layout: 'minified', shouldSortKeys: false })

    // Assert
    expect(minified).toBe(String.raw`{"a b":"caf\u00e9 \" { , } \n"}`)
  })

  it('should sort keys at every level and leave array order alone', () => {
    // Arrange
    const text = '{"b":[{"d":1,"c":2},3,1],"a":0}'

    // Act
    const sorted = rewriteJson(text, { layout: 'expanded', shouldSortKeys: true })

    // Assert
    expect(sorted).toBe(
      '{\n  "a": 0,\n  "b": [\n    {\n      "c": 2,\n      "d": 1\n    },\n    3,\n    1\n  ]\n}',
    )
  })

  it('should print a document that is a single value', () => {
    // Arrange
    const text = '  "hello"\n'

    // Act
    const formatted = rewriteJson(text, { layout: 'expanded', shouldSortKeys: false })

    // Assert
    expect(formatted).toBe('"hello"')
  })
})

describe('rewriteJson in the compact style', () => {
  it('should give a compact file back after it was expanded', () => {
    // Arrange
    const compactText = readFixture('compact-order.json')
    const expandedText = rewriteJson(compactText, { layout: 'expanded', shouldSortKeys: false })

    // Act
    const formatted = rewriteJson(expandedText, { layout: 'compact', shouldSortKeys: false })

    // Assert
    expect(expandedText).toContain('"tags": [\n    "new",\n    "online"\n  ]')
    expect(formatted).toBe(compactText)
  })

  it('should give a compact file with a nested one-line object back after it was expanded', () => {
    // Arrange
    const compactText = readFixture('compact-order-edited.json')
    const expandedText = rewriteJson(compactText, { layout: 'expanded', shouldSortKeys: false })

    // Act
    const formatted = rewriteJson(expandedText, { layout: 'compact', shouldSortKeys: false })

    // Assert
    expect(expandedText).toContain('"address": {\n      "city": "กรุงเทพ",')
    expect(formatted).toBe(compactText)
  })

  it('should keep a line of exactly 80 characters whole and break one of 81', () => {
    // Arrange
    const fitting = `{ "key": "${'x'.repeat(63)}" }`
    const tooLong = `{ "key": "${'x'.repeat(64)}" }`

    // Act
    const formatted = rewriteJson(`[[${fitting}],[${tooLong}]]`, {
      layout: 'compact',
      shouldSortKeys: false,
    })

    // Assert
    expect(formatted.split('\n')).toEqual([
      '[',
      '  [',
      `    ${fitting}`,
      '  ],',
      '  [',
      '    {',
      `      "key": "${'x'.repeat(64)}"`,
      '    }',
      '  ]',
      ']',
    ])
  })

  it('should count the key and the trailing comma', () => {
    // Arrange
    const value = `["${'x'.repeat(69)}"]`

    // Act
    const formatted = rewriteJson(`{"a":${value},"b":${value}}`, {
      layout: 'compact',
      shouldSortKeys: false,
    })

    // Assert
    expect(formatted).toBe(`{\n  "a": [\n    "${'x'.repeat(69)}"\n  ],\n  "b": ${value}\n}`)
  })

  it('should always break the top level unless it is empty', () => {
    // Arrange
    const texts = ['{"a":1}', '[1,2]', '{ }', '[ ]']

    // Act
    const formatted = texts.map((text) =>
      rewriteJson(text, { layout: 'compact', shouldSortKeys: false }),
    )

    // Assert
    expect(formatted).toEqual(['{\n  "a": 1\n}', '[\n  1,\n  2\n]', '{}', '[]'])
  })

  it('should keep numbers, escapes and key order in a line with nested values', () => {
    // Arrange
    const text = String.raw`{"r":{"b":12345678901234567890,"10":[1.0,{}],"2":{"c":"\u00e9"}}}`

    // Act
    const formatted = rewriteJson(text, { layout: 'compact', shouldSortKeys: false })

    // Assert
    expect(formatted).toBe(
      String.raw`{
  "r": { "b": 12345678901234567890, "10": [1.0, {}], "2": { "c": "\u00e9" } }
}`,
    )
  })

  it('should sort keys in the compact style', () => {
    // Arrange
    const text = '{"b":[{"d":1,"c":2},3],"a":0}'

    // Act
    const sorted = rewriteJson(text, { layout: 'compact', shouldSortKeys: true })

    // Assert
    expect(sorted).toBe('{\n  "a": 0,\n  "b": [{ "c": 2, "d": 1 }, 3]\n}')
  })
})
