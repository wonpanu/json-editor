export const PANEL_ID = { LEFT: 'left', RIGHT: 'right' } as const
export type PanelId = (typeof PANEL_ID)[keyof typeof PANEL_ID]

export const PANEL_LABELS: Record<PanelId, string> = { left: 'Left', right: 'Right' }

export const VIEW_MODE = { TEXT: 'text', TREE: 'tree' } as const
export type ViewMode = (typeof VIEW_MODE)[keyof typeof VIEW_MODE]

export const REWRITE_ACTION = {
  FORMAT: 'format',
  MINIFY: 'minify',
  SORT_KEYS: 'sort_keys',
} as const
export type RewriteAction = (typeof REWRITE_ACTION)[keyof typeof REWRITE_ACTION]

export const FORMAT_STYLE = { EXPANDED: 'expanded', COMPACT: 'compact' } as const
export type FormatStyle = (typeof FORMAT_STYLE)[keyof typeof FORMAT_STYLE]

export const INDENTATION = '  '
export const COMPACT_LINE_LIMIT = 80
