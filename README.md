# @valyx/chat-ui

Valyx interactive **chat session** component library — Tailwind 4 styling ported from [design-ValyxApp](https://github.com/ValyxGit/design-ValyxApp), documented in Storybook, built as a **Module Federation remote** for future [Znode](https://github.com/ValyxGit/Znode) integration.

## Requirements

- Node 20+
- npm 10+ (or pnpm if you add a `packageManager` field)

## Scripts

```bash
npm install
npm run storybook    # local atoms catalog (same set as Vercel)
npm run build-storybook  # static output for Vercel (`storybook-static/`)
npm run build        # ESM build + remoteEntry.js
npm run preview      # serve federated remote locally
npm run verify -- /path/to/design-ValyxApp
```

## Module Federation (host contract)

Remote name: `valyx_chat_ui`  
Artifacts: `dist/remoteEntry.js` + JS/CSS chunks.

Expose map:

| Import path | Description |
| ----------- | ----------- |
| `valyx_chat_ui/ChatUI` | Full public API + global CSS side effect |
| `valyx_chat_ui/styles` | Styles entry only |

Host Vite config (conceptual):

```ts
federation({
  name: "znode_host",
  remotes: {
    valyx_chat_ui: "http://localhost:4173/remoteEntry.js",
  },
  shared: {
    react: { singleton: true },
    "react-dom": { singleton: true },
  },
});
```

Load components:

```ts
const { AgentConversationLayout, Button } = await import("valyx_chat_ui/ChatUI");
```

## Icons

When `@hugeicons-pro/*` is not licensed in your environment, Vite/TS resolve to [`src/shims/hugeicons-pro-*.ts`](src/shims/) stub icons so builds and Storybook still run. Install the Pro packages and remove those aliases for production pixel parity with design-ValyxApp.

## Design parity

CSS is copied from `design-ValyxApp/apps/web/src/styles`. Pin a source commit SHA in release notes when you upgrade. See [docs/inventory.md](./docs/inventory.md).