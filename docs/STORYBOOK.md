# Storybook coverage (Vercel = atoms only)

The **Vercel project** (`vercel.json` → `npm run build-storybook` → `storybook-static`) publishes **only atoms**:

| Sidebar | Source | Contents |
|---------|--------|----------|
| **Atoms / Chat tokens** | `src/tokens/` | `ChatCardSurface`, `ShimmerText`, `Disclosure`, `FormGroup`, `StatusMessage` |
| **Atoms / …** | `src/primitives/` | Every UI primitive ported from design-ValyxApp `components/ui` (Button, DataGrid, SidePanel, …) |

Higher layers (molecules, templates, organisms, composites) remain in `src/` for the Module Federation build but are **excluded** from Storybook via `.storybook/main.ts` so the deployed catalog stays atom-level only.

To preview molecules locally, temporarily add `../src/stories/**/*.stories.@(ts|tsx)` back to `stories` in `.storybook/main.ts`.

## Quality gate

```bash
npm run diagnostics
```

Runs story file coverage, atom lint, `tsc`, and `build-storybook`. Stories use `src/storybook/atomMeta.ts` for **autodocs**, **Controls** (`args` / `argTypes`), and consistent **look-and-feel** (global theme + `TooltipProvider`).

**Hugeicons:** Storybook uses the same Pro shims as the build unless you install `@hugeicons-pro/*` and remove Vite aliases in `.storybook/main.ts`. Each shim icon must be a valid `[tag, attrs][]` tuple (see `src/shims/hugeiconsStubIcon.ts`); the old `[[]]` placeholder crashes any `HugeiconsIcon` usage with `Cannot read properties of undefined (reading 'opacity')`, which broke most molecule stories.

To add a story: co-locate `Component.stories.tsx` next to the component or add under `src/stories/`.