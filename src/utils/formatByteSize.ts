const BYTES_PER_KILOBYTE = 1000

export function formatByteSize(byteCount: number): string {
  if (byteCount < BYTES_PER_KILOBYTE) {
    return `${byteCount} B`
  }
  const kilobytes = byteCount / BYTES_PER_KILOBYTE
  if (kilobytes < BYTES_PER_KILOBYTE) {
    return `${kilobytes.toFixed(1)} KB`
  }
  return `${(kilobytes / BYTES_PER_KILOBYTE).toFixed(1)} MB`
}
