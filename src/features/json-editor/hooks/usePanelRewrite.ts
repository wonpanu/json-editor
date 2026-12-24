import { useCallback, useRef, useState } from 'react'
import { toast } from 'sonner'
import { JSON_LAYOUT, type JsonLayout } from '../constants'
import type { RewriteOptions } from '../helpers/rewriteJson'
import { readSpacedLayout, saveSpacedLayout } from '../helpers/savedLayout'
import { jsonWorkerClient } from '../worker/jsonWorkerClient'

interface UsePanelRewriteOptions {
  getText: () => string
  replaceText: (text: string) => void
}

interface LayoutOfText {
  layout: JsonLayout
  text: string
}

interface CheckedText {
  text: string
  isValid: boolean
}

export function usePanelRewrite({ getText, replaceText }: UsePanelRewriteOptions) {
  const checkedRef = useRef<CheckedText | null>(null)
  const requestedRef = useRef<LayoutOfText | null>(null)
  const appliedRef = useRef<LayoutOfText | null>(null)
  const isRewritingRef = useRef(false)
  const [isRewriting, setIsRewriting] = useState(false)
  const [appliedLayout, setAppliedLayout] = useState<JsonLayout | null>(null)

  const rewrite = useCallback(
    async (options: RewriteOptions) => {
      const text = getText()
      isRewritingRef.current = true
      setIsRewriting(true)
      try {
        const rewrittenText = await jsonWorkerClient.rewrite(text, options)
        if (getText() !== text) {
          toast.info('The text changed in the meantime, so nothing was rewritten. Try again.')
          return
        }
        // Set before the text changes, so `handleTextChange` can tell this change from an edit.
        appliedRef.current = { layout: options.layout, text: rewrittenText }
        if (requestedRef.current !== null) requestedRef.current.text = rewrittenText
        if (rewrittenText !== text) replaceText(rewrittenText)
        setAppliedLayout(options.layout)
      } catch (error) {
        toast.error('Could not rewrite the JSON', { description: String(error) })
      } finally {
        isRewritingRef.current = false
        setIsRewriting(false)
      }
    },
    [getText, replaceText],
  )

  /** A layout can be requested during a check or another rewrite. It then waits here for a valid text. */
  const runRequestedLayout = useCallback(async () => {
    while (requestedRef.current !== null && !isRewritingRef.current) {
      const { layout, text } = requestedRef.current
      const checked = checkedRef.current
      if (checked?.text !== text) return
      requestedRef.current = null
      if (checked.isValid) await rewrite({ layout, shouldSortKeys: false })
    }
  }, [rewrite])

  const handleTextChange = useCallback(() => {
    checkedRef.current = null
    // Reading a big text is slow, so typing skips it when there is nothing to drop.
    if (requestedRef.current === null && appliedRef.current === null) return
    const text = getText()
    if (requestedRef.current?.text !== text) requestedRef.current = null
    if (appliedRef.current?.text !== text) {
      appliedRef.current = null
      setAppliedLayout(null)
    }
  }, [getText])

  const handleTextChecked = useCallback(
    (checked: CheckedText) => {
      checkedRef.current = checked
      void runRequestedLayout()
    },
    [runRequestedLayout],
  )

  function handleLayout(layout: JsonLayout) {
    if (layout !== JSON_LAYOUT.MINIFIED) saveSpacedLayout(window.localStorage, layout)
    requestedRef.current = { layout, text: getText() }
    void runRequestedLayout()
  }

  async function handleSortKeys() {
    await rewrite({ layout: readSpacedLayout(window.localStorage), shouldSortKeys: true })
    void runRequestedLayout()
  }

  return {
    isRewriting,
    appliedLayout,
    handleLayout,
    handleSortKeys,
    handleTextChange,
    handleTextChecked,
  }
}
