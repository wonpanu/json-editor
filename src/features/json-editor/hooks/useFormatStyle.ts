import { useState } from 'react'
import { FORMAT_STYLE, type FormatStyle } from '../constants'
import { readFormatStyle, saveFormatStyle } from '../helpers/savedFormatStyle'

export function useFormatStyle() {
  // The style only shows in menus and tooltips, which are closed in the exported HTML, so hydration still matches.
  const [formatStyle, setFormatStyle] = useState<FormatStyle>(() =>
    typeof window === 'undefined' ? FORMAT_STYLE.EXPANDED : readFormatStyle(window.localStorage),
  )

  function handleFormatStyleChange(newStyle: FormatStyle) {
    setFormatStyle(newStyle)
    saveFormatStyle(window.localStorage, newStyle)
  }

  return { formatStyle, handleFormatStyleChange }
}
