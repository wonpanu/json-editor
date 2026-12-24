export const BUY_ME_A_COFFEE_URL = 'https://buymeacoffee.com/wonpanu'

export const PANEL_ID = { LEFT: 'left', RIGHT: 'right' } as const
export type PanelId = (typeof PANEL_ID)[keyof typeof PANEL_ID]

export const PANEL_LABELS: Record<PanelId, string> = { left: 'Left', right: 'Right' }

export const VIEW_MODE = { TEXT: 'text', TREE: 'tree' } as const
export type ViewMode = (typeof VIEW_MODE)[keyof typeof VIEW_MODE]

export const JSON_LAYOUT = {
  EXPANDED: 'expanded',
  COMPACT: 'compact',
  MINIFIED: 'minified',
} as const
export type JsonLayout = (typeof JSON_LAYOUT)[keyof typeof JSON_LAYOUT]
export type SpacedLayout = Exclude<JsonLayout, typeof JSON_LAYOUT.MINIFIED>

export const INDENTATION = '  '
export const COMPACT_LINE_LIMIT = 80
