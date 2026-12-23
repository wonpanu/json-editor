'use client'

import { ThemeProvider } from 'next-themes'
import { Tooltip } from 'radix-ui'
import { Toaster } from '@/components/ui/sonner'

interface ProvidersProps {
  children: React.ReactNode
}

export default function Providers({ children }: ProvidersProps) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <Tooltip.Provider delayDuration={400}>{children}</Tooltip.Provider>
      <Toaster />
    </ThemeProvider>
  )
}
