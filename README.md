# Znode

**Znode** interactive chat UI — Tailwind 4 styling ported from [design-ValyxApp](https://github.com/ValyxGit/design-ValyxApp), documented in Storybook, built as a Module Federation remote for the Valyx app host.

## Requirements

- Node **22.12+** (Storybook 11)
- npm 10+

TypeScript **7** for `npm run build:types` / `npm run typecheck` (`@typescript/native`). ESLint uses TypeScript 6 API via `typescript` → `@typescript/typescript6` (see [TS 7 side-by-side](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-60)).

## Scripts

```bash
npm install          # runs prepare → emits dist/*.d.ts for consumers
npm run check        # typecheck (TS7) + lint (zero warnings)
npm run storybook    # master card, pattern molecules, blocks, atoms (no full threads)
npm run build-storybook  # static output for Vercel (`storybook-static/`)
npm run build        # declaration emit + Vite ESM + remoteEntry.js
npm run preview      # serve federated remote locally
npm run verify -- /path/to/design-ValyxApp
```

## Types for hosts (e.g. zoolander)

Install from a git tag (or `file:` path). `prepare` runs `build:types`, so `dist/index.d.ts` is present after install.

```json
"dependencies": {
  "@valyx/znode": "github:ValyxGit/znode#v0.1.0"
}
```

```ts
import type { Button } from '@valyx/znode';
// or MF: await import("znode/ChatUI")
```

Package exports: `"."`, `"./ChatUI"` (types + ESM), `"./remote"` (federation entry types).

## Module Federation (host contract)

Remote name: `znode`  
Artifacts: `dist/remoteEntry.js` + JS/CSS chunks.

Expose map:

| Import path    | Description                              |
| -------------- | ---------------------------------------- |
| `znode/ChatUI` | Full public API + global CSS side effect |
| `znode/styles` | Styles entry only                        |

Host Vite config (conceptual):

```ts
federation({
  name: 'znode_host',
  remotes: {
    znode: 'http://localhost:4173/remoteEntry.js',
  },
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true },
  },
});
```

Load components:

```ts
const { TabbedMultiSelect, Button } = await import('znode/ChatUI');
```

## Icons

When `@hugeicons-pro/*` is not licensed, Vite/TS alias those packages to small generated shims ([`src/shims/hugeicons-pro-stroke.ts`](src/shims/hugeicons-pro-stroke.ts)) that export placeholder icon data for every Pro icon **this repo imports**. After adding a new Pro icon import, run `npm run hugeicons-shim:sync`. Install the real Pro packages and drop the aliases for production parity with design-ValyxApp.

## Interactive chat (agents)

**Blocks + registries** in znode; **master card** (`ChatInteractionCard`) in zoolander.

| Role                        | Doc section                                                  |
| --------------------------- | ------------------------------------------------------------ |
| Backend / agent             | [chat-interactive-ui.md](./docs/chat-interactive-ui.md) §1–2 |
| FE contributor (znode)      | §3                                                           |
| Host integrator (zoolander) | [zoolander-master-card-integration.md](./docs/zoolander-master-card-integration.md) |

Storybook: [docs/STORYBOOK.md](./docs/STORYBOOK.md).

## Design parity

CSS is copied from `design-ValyxApp/apps/web/src/styles`. Pin a source commit SHA in release notes when you upgrade. See [docs/inventory.md](./docs/inventory.md).
