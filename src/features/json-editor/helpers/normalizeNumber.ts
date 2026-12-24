const NUMBER_PARTS = /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/

/** Gives equal numbers one spelling (`1.0`, `1`, `10e-1`) without converting to a lossy JavaScript number. */
export function normalizeNumber(source: string): string {
  const match = NUMBER_PARTS.exec(source)
  if (match === null) {
    return source
  }

  const [, sign = '', integerDigits = '', fractionDigits = '', exponent = '0'] = match
  const digits = (integerDigits + fractionDigits).replace(/^0+/, '')
  if (digits === '') {
    return '0'
  }

  const significantDigits = digits.replace(/0+$/, '')
  const removedZeros = digits.length - significantDigits.length
  const normalizedExponent = BigInt(exponent) - BigInt(fractionDigits.length) + BigInt(removedZeros)
  return `${sign}${significantDigits}e${normalizedExponent}`
}
