# json-editor

A browser JSON editor: two panels, text and tree views, format, validate and compare. Static Next.js export with no backend.

Stack: Next.js 16 (App Router, `output: 'export'`), React 19, TypeScript strict, Tailwind CSS v4, shadcn-style components on Radix, vanilla-jsoneditor, Lucide, vitest, Playwright.

## Commands

```bash
npm run dev         # port 3200
npm run validate    # typecheck + lint with no warnings
npm test            # unit tests
npm run build       # static export to out/
npm run preview     # serves out/ with Cloudflare's local preview
npm run test:e2e    # browser tests, needs a build first
```

Before you report a change done, all of them pass.

## Rules a change must keep

- User content never leaves the browser. Add no request, analytics or remote asset. The CSP in `public/_headers` blocks them too.
- Never convert a JSON number to a JavaScript number. Rewriting copies the source text (`helpers/printJson.ts`), and the editor parses with `lossless-json`.
- Work on a whole document (check, rewrite, compare) runs in `worker/json.worker.ts`, not on the main thread.
- Every programmatic text change goes through `PanelEditor.replaceText`, so undo covers it.

## Structure

| `src/` path                        | Holds                                                                                                          |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `app/`                             | layout, page, providers, `globals.css` (color tokens), `json-view.css` (maps the editor library to the tokens) |
| `components/`                      | shared components, `ui/` for primitives                                                                        |
| `features/json-editor/`            | the editor: `JsonEditor.tsx` composes hooks and components                                                     |
| `features/json-editor/components/` | render only, take data and callbacks                                                                           |
| `features/json-editor/hooks/`      | state                                                                                                          |
| `features/json-editor/helpers/`    | pure functions with a test next to each                                                                        |
| `features/json-editor/editor/`     | the only code that touches vanilla-jsoneditor and CodeMirror                                                   |
| `features/json-editor/worker/`     | the web worker, its message types and its client                                                               |
| `hooks/`, `utils/`                 | shared, domain-free                                                                                            |

- One component per file, named after it. No barrel `index.ts` files.
- Closed string sets are `as const` objects with a derived type.
- Build class names with `cn()`. Use the color tokens, never raw palette classes. Every token has a light and a dark value.
- Unit tests run in Node without jsdom, so they target pure functions. Browser behavior is tested in `e2e/`.
- Test names start with `should`. Test bodies are marked `// Arrange`, `// Act`, `// Assert`.
