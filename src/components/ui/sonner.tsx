'use client'

import { Toaster as Sonner } from 'sonner'
import type { CSSProperties } from 'react'

const TOAST_COLORS = {
  '--normal-bg': 'var(--popover)',
  '--normal-text': 'var(--foreground)',
  '--normal-border': 'var(--border)',
} as CSSProperties

export function Toaster() {
  return <Sonner position="bottom-center" style={TOAST_COLORS} />
}
