import { describe, expect, it } from 'vitest'
import { rewriteJson } from './rewriteJson'

describe('rewriteJson', () => {
  it('should format with two spaces', () => {
    // Arrange
    const text = '{"name":"Ada","tags":["x",{"y":null}]}'

    // Act
    const formatted = rewriteJson(text, 'format')

    // Assert
    expect(formatted).toBe(
      '{\n  "name": "Ada",\n  "tags": [\n    "x",\n    {\n      "y": null\n    }\n  ]\n}',
    )
  })

  it('should keep empty objects and arrays on one line', () => {
    // Arrange
    const text = '{"a":{ },"b":[\n]}'

    // Act
    const formatted = rewriteJson(text, 'format')

    // Assert
    expect(formatted).toBe('{\n  "a": {},\n  "b": []\n}')
  })

  it('should keep every digit of large and unusual numbers', () => {
    // Arrange
    const text = '[12345678901234567890, 0.1000, 1e400, -0]'

    // Act
    const minified = rewriteJson(text, 'minify')

    // Assert
    expect(minified).toBe('[12345678901234567890,0.1000,1e400,-0]')
  })

  it('should keep number-like keys in their written order', () => {
    // Arrange
    const text = '{"b": 1, "10": 2, "2": 3}'

    // Act
    const minified = rewriteJson(text, 'minify')

    // Assert
    expect(minified).toBe('{"b":1,"10":2,"2":3}')
  })

  it('should keep escapes and spaces inside strings', () => {
    // Arrange
    const text = String.raw`{ "a b" : "caf\u00e9 \" { , } \n" }`

    // Act
    const minified = rewriteJson(text, 'minify')

    // Assert
    expect(minified).toBe(String.raw`{"a b":"caf\u00e9 \" { , } \n"}`)
  })

  it('should sort keys at every level and leave array order alone', () => {
    // Arrange
    const text = '{"b":[{"d":1,"c":2},3,1],"a":0}'

    // Act
    const sorted = rewriteJson(text, 'sort_keys')

    // Assert
    expect(sorted).toBe(
      '{\n  "a": 0,\n  "b": [\n    {\n      "c": 2,\n      "d": 1\n    },\n    3,\n    1\n  ]\n}',
    )
  })

  it('should print a document that is a single value', () => {
    // Arrange
    const text = '  "hello"\n'

    // Act
    const formatted = rewriteJson(text, 'format')

    // Assert
    expect(formatted).toBe('"hello"')
  })
})
