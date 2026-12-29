# json-api-builder-run

[![npm version](https://img.shields.io/npm/v/json-api-builder-run.svg)](https://www.npmjs.com/package/json-api-builder-run)
[![node](https://img.shields.io/node/v/json-api-builder-run.svg)](https://nodejs.org/)
[![GitHub Pages](https://img.shields.io/badge/docs-GitHub%20Pages-0f52ba)](https://keshavsoft.github.io/json-api-builder-run/)
[![GitHub](https://img.shields.io/badge/repo-GitHub-181717)](https://github.com/keshavsoft/json-api-builder-run)

One command to run the entire **KeshavSoft JSON API Builder** workflow for **`hono`** or zero-dependency **`node:http`** — driven externally by [`json-api-builder-input`](https://www.npmjs.com/package/json-api-builder-input) `steps[runtime]` (or any custom `--steps <file.json>`).

**[Docs (GitHub Pages)](https://keshavsoft.github.io/json-api-builder-run/)** · **[Local Docs](./docs/index.html)** · **[npm](https://www.npmjs.com/package/json-api-builder-run)** · **[GitHub](https://github.com/keshavsoft/json-api-builder-run)**

## Quick Start (`npx`)

```bash
# Default Hono workflow (5 steps, ends with npm install)
npx json-api-builder-run --target my-hono-api

# Zero-dependency native node:http workflow (4 steps, no npm install)
npx json-api-builder-run --target my-node-api --node
# (or: --runtime node)

# Custom external steps JSON
npx json-api-builder-run --steps ./my-steps.json

# Inspect or step through
npx json-api-builder-run list --runtime node
npx json-api-builder-run --node --dry-run
npx json-api-builder-run --node --pause
```

## Schema Discovery (Zero Flags)

- **`./schemas/<table>.json`** (preferred) — generates per-table CRUD handlers (`<table>/{create,read,update,delete}.js`), seeds `data/<table>.json`, hooks `/<table>/*` routes into `app.js`, and builds `public/index.html` + `public/<table>/{create.html, create.js, show/*}`.
- **`./schema.json`** — single-table fallback for `public/show/columns.json` and static `table.simple` headers.

## How `src/v3/` Works (`1.3.1`)

1. **`loadSteps`** — resolves steps from inline array → `--steps <file>` → `input.steps[runtime]` (default `"hono"`), then applies `--from` / `--only`.
2. **`runStep`** — runs each command via `spawnSync` inside `cwd` (or simulates in `--dry-run`), stopping on first failure.
3. **`pausePrompt`** — optional Enter prompt between steps (`--pause`).

Adding a new runtime later only requires adding `steps/<runtime>.json` in `json-api-builder-input` — zero changes here.

## Flags

| Flag | Purpose |
| :--- | :--- |
| `--runtime <name>` | Select runtime from `input.steps` (default: `hono`) |
| `--node` | Shorthand for `--runtime node` |
| `--steps <file>` | Load custom step array JSON from disk |
| `--target <dir>` | Target folder (defaults to `process.cwd()`) |
| `--pause` / `--dry-run` / `--json` | Interactive pause / preview / JSON summary |
| `--from <id>` / `--only <id>` | Resume from or run a single step |

## Ecosystem

- [`json-api-builder-input`](https://www.npmjs.com/package/json-api-builder-input) (`v24+`) · [Docs](https://keshavsoft.github.io/json-api-builder-input/)
- [`json-api-builder-init`](https://www.npmjs.com/package/json-api-builder-init) (`v4+`) · [Docs](https://keshavsoft.github.io/json-api-builder-init/)
- [`json-api-builder-templates-app-crud`](https://www.npmjs.com/package/json-api-builder-templates-app-crud) (`v5+`) · [Docs](https://keshavsoft.github.io/json-api-builder-templates-app-crud/)
- [`js-hook-files`](https://www.npmjs.com/package/js-hook-files) (`v2+`) · [Docs](https://keshavsoft.github.io/js-hook-files/)
- [`json-api-builder-templates-public`](https://www.npmjs.com/package/json-api-builder-templates-public) (`v4+`) · [Docs](https://keshavsoft.github.io/json-api-builder-templates-public/)

## License

MIT © [KeshavSoft](https://github.com/keshavsoft)
