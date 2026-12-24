# JSON editor

A JSON editor that runs in your browser. It has two panels side by side, and you can edit each one as text or as a tree.

- Three layouts, one click each. Sort keys uses the last one of Expanded and Compact that you clicked in this browser
  - **Expanded** puts every item on its own line
  - **Compact** keeps an object or array on one line when the whole line fits in 80 characters
  - **Minify** puts everything on one line
- Sort keys, search, undo and redo
- Shows the line and column of an error
- Compares the two panels and jumps between the differences. Key order does not count as a difference
- Opens and saves files, and copies one panel to the other
- Light and dark mode, and a stacked layout on a phone

Your JSON stays in the browser. There is no server, no upload and no analytics. The last text of each panel is kept in this browser's local storage, up to 2 million characters per panel. The bin button at the top clears both panels and the saved copies.

## Run it on your computer

You need Node.js 22.19 or newer. The version used in CI is in `.nvmrc` (24).

```bash
npm install
npm run dev
```

Open <http://localhost:3200>.

## Keyboard

| Keys                             | What they do                              |
| -------------------------------- | ----------------------------------------- |
| `Ctrl/Cmd+F`                     | Search in the panel you are in            |
| `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z` | Undo, redo                                |
| `F7`, `Shift+F7`                 | Next or previous difference               |
| `Esc`, then `Tab`                | Leave the text view (`Tab` alone indents) |

## Test

```bash
npm run validate   # types and lint
npm test           # unit tests for the parse, format and compare logic

npx playwright install chromium   # once
npm run build
npm run test:e2e   # browser tests on the production build
```

## Deploy to Cloudflare

The app is a static export: `npm run build` writes plain files to `out/`, and Cloudflare Workers serves them as static assets. No code runs on a server. The settings are in `wrangler.jsonc`, and the security headers are in `public/_headers`.

Try the production build on your computer first. This needs no Cloudflare account.

```bash
npm run build
npm run preview    # http://localhost:3200
```

Then deploy from your computer:

```bash
npx wrangler login    # once, opens the browser
npm run deploy
```

Wrangler prints the address when it is done. To use another name, change `name` in `wrangler.jsonc`.

To deploy on every push instead, open the Cloudflare dashboard, go to **Workers & Pages**, create an application and import this repository. Use `npm run build` as the build command and `npx wrangler deploy` as the deploy command.

## Good to know

- Numbers keep every digit. `12345678901234567890` stays the same when you format, sort, compare or edit in the tree.
- A key that appears twice in one object with different values is reported as an error, because one of the values would be lost.
- In the tree view, keys that look like whole numbers (`"10"`, `"2"`) are listed first. If you edit in the tree, the text is written in that order.
- The comparison lists the first 10,000 differences. The counts cover all of them.

## Built with

Next.js, Tailwind CSS, [vanilla-jsoneditor](https://github.com/josdejong/svelte-jsoneditor) (ISC), CodeMirror (MIT), lossless-json (MIT), jsonc-parser (MIT) and jsdiff (BSD-3-Clause).
