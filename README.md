# json-api-builder-run

[![npm version](https://img.shields.io/npm/v/json-api-builder-run.svg)](https://www.npmjs.com/package/json-api-builder-run)
[![node](https://img.shields.io/node/v/json-api-builder-run.svg)](https://nodejs.org/)
[![GitHub Pages](https://img.shields.io/badge/docs-GitHub%20Pages-0f52ba)](https://keshavsoft.github.io/json-api-builder-run/)
[![GitHub](https://img.shields.io/badge/repo-GitHub-181717)](https://github.com/keshavsoft/json-api-builder-run)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](./package.json)

One command to run the entire **KeshavSoft JSON API Builder** workflow in order — zero commands to memorize, zero runtime dependencies, driven entirely by [`src/v1/steps.json`](./src/v1/steps.json).

**[Docs (GitHub Pages)](https://keshavsoft.github.io/json-api-builder-run/)** · **[Local Docs](./docs/index.html)** · **[npm](https://www.npmjs.com/package/json-api-builder-run)** · **[GitHub](https://github.com/keshavsoft/json-api-builder-run)**

---

## The Story

Building a working Hono API + browser UI from KeshavSoft's small, focused packages used to mean remembering **six separate commands** in the right sequence (`init` → place CRUD handlers → hook `read` → hook `createAndRedirect` → compile `public/` → `npm install`).

**`json-api-builder-run` removes the memory work without hiding how the system works:**

1. **Pure orchestrator, zero magic:** It contains no templates, no AST logic, and no HTML generators. It reads an ordered JSON list ([`src/v1/steps.json`](./src/v1/steps.json)) and invokes each single-purpose CLI inside your target folder.
2. **Optional `./schema.json` — zero flags:** Drop a plain JSON columns array named `schema.json` into your empty folder before running. During step 5 (`public`), [`json-api-builder-templates-public`](https://www.npmjs.com/package/json-api-builder-templates-public) (`v3+`) automatically detects `./schema.json` (no flags needed), copies it to `public/show/columns.json`, and calls [`json-renderers-run-instructions`](https://www.npmjs.com/package/json-renderers-run-instructions) (`table.simple` with `data: []`) to bake static `<colgroup>`, `<thead>`, and an empty `<tbody id="table-body-id">` right into `public/show/index.html`.
3. **Static shell + dynamic rows at runtime:** When the server runs, `public/show/index.js` fetches `/read` and `./columns.json`, calls `table.bodyOnlyNoBase` (`json-renderers-run-instructions` `v25+`), and mounts `<tr>[]` rows directly into `#table-body-id` via [`@keshavsoft/json-to-dom`](https://www.npmjs.com/package/@keshavsoft/json-to-dom) (`v42`).
4. **Learn step-by-step with `--pause`:** Run with `--pause` to press Enter between steps and watch each folder and file appear in real time — or stop/resume anywhere with `--from <id>` and `--only <id>`.

```text
Empty folder (+ optional schema.json)
  │
  ├─ 1. init                 → package.json, .env, .env.local, README.md, app.js, data/, dataStore/
  ├─ 2. crud                 → create.js, read.js, update.js, delete.js, createAndRedirect.js
  ├─ 3. hook-read            → imports & mounts GET /read in app.js (AST hook)
  ├─ 4. hook-create-redirect → imports & mounts POST /createAndRedirect in app.js (AST hook)
  ├─ 5. public               → public/create.html + public/show/{index.html, index.js, columns.json}
  └─ 6. install              → npm install (ready to run)
```

---

## Quick Start (`npx`)

```bash
# Run all 6 steps in a new folder (my-api/)
npx json-api-builder-run --target my-api

# Wait for Enter between steps so you can inspect every file as it lands
npx json-api-builder-run --target my-api --pause

# Run inside the current folder (great when ./schema.json is already there)
npx json-api-builder-run

# Preview planned steps without touching disk
npx json-api-builder-run --dry-run

# Resume from a step or rerun just one step
npx json-api-builder-run --from hook-read
npx json-api-builder-run --only public

# List configured step IDs and commands
npx json-api-builder-run list
```

### Optional `./schema.json`

Create `schema.json` in your target folder before running (same plain-array shape as `columns.json`):

```json
[
  { "columnName": "date", "label": "Date", "type": "date", "width": "140px", "required": true },
  { "columnName": "patientName", "label": "Patient Name", "type": "text", "width": "260px", "required": true },
  { "columnName": "mobile", "label": "Mobile", "type": "tel", "width": "160px" }
]
```

If `./schema.json` is omitted, step 5 falls back cleanly to the default `show/columns.json` shipped in [`json-api-builder-input`](https://www.npmjs.com/package/json-api-builder-input).

---

## Configured Steps (`src/v1/steps.json`)

| # | ID | Command | What It Produces |
|---:|---|---|---|
| 1 | `init` | `npx --yes json-api-builder-init` | Starter `package.json`, `.env`, `.env.local`, `README.md`, `app.js`, `data/`, `dataStore/` |
| 2 | `crud` | `npx --yes json-api-builder-templates-app-crud` | Hono CRUD handler files (`create`, `read`, `update`, `delete`, `createAndRedirect`) |
| 3 | `hook-read` | `npx --yes js-hook-file read app` | AST-wires `read.js` (`import` + `app.get("/read", read)`) into `app.js` |
| 4 | `hook-create-redirect` | `npx --yes js-hook-file createAndRedirect app` | AST-wires `createAndRedirect.js` (`import` + `app.post("/createAndRedirect", createAndRedirect)`) into `app.js` |
| 5 | `public` | `npx --yes json-api-builder-templates-public` | Compiles pure JSON specs into `public/` (`create.html`, `show/index.html` with static `table.simple`, `show/index.js`, `show/columns.json`) |
| 6 | `install` | `npm install` | Installs runtime dependencies for the scaffolded app |

Stops immediately on the first non-zero exit code.

---

## Flags

| Flag | Purpose |
|---|---|
| `--target <dir>` | Target folder (defaults to `process.cwd()`, created if missing unless `--dry-run`) |
| `--pause` | Wait for Enter between steps (interactive TTY only) |
| `--dry-run` | Print planned steps without creating folders or running commands |
| `--from <id>` | Start executing from step `<id>` |
| `--only <id>` | Run a single step `<id>` |
| `--json` | Emit a machine-readable JSON summary report |
| `list`, `help`, `-h`, `--help` | Show step list and usage |

---

## Architecture (`src/v1/`)

```text
json-api-builder-run/
├── bin/cli.js                    # Thin CLI wrapper (flags, help, list, exit codes)
├── src/
│   ├── index.js                  # Re-exports ./v1/index.js
│   └── v1/
│       ├── index.js              # 3-stage orchestrator (runPipeline)
│       ├── steps.json            # Declarative ordered step list
│       ├── loadSteps/index.js    # Stage 1: load & filter (--from / --only)
│       ├── runStep/index.js      # Stage 2: run one step via spawnSync (or dry-run)
│       └── pausePrompt/index.js  # Stage 3: optional Enter prompt (--pause)
├── docs/index.html               # GitHub Pages landing page
└── package.json
```

---

## Programmatic Usage

```javascript
import { runPipeline } from "json-api-builder-run";

const report = await runPipeline({
  cwd: "./my-api",
  pause: false,
  dryRun: true
});

console.log(report.ok, report.results);
```

---

## Connected Ecosystem

| Package | Role in the Story |
|---|---|
| [`json-api-builder-input`](https://www.npmjs.com/package/json-api-builder-input) | Single source of truth: pure JSON templates, AST snippets, starter files, and `public/` specs (`v21+`) |
| [`json-api-builder-init`](https://www.npmjs.com/package/json-api-builder-init) | Backend boilerplate (excludes `public/`, keeps `app.js` clean) (`1.3.2+`) |
| [`json-api-builder-templates-app-crud`](https://www.npmjs.com/package/json-api-builder-templates-app-crud) | Places CRUD handler files from `input` (`1.3.3+`) |
| [`js-hook-file`](https://www.npmjs.com/package/js-hook-file) | Pure AST wiring of `raka` handlers into `poka` hosts (`1.7.3+`) |
| [`json-api-builder-templates-public`](https://www.npmjs.com/package/json-api-builder-templates-public) | Zero-flag `./schema.json` → static `table.simple` + `public/show/columns.json` + compiled `.html`/`.js`/`.json` (`1.3.1+`) |
| [`json-renderers-run-instructions`](https://www.npmjs.com/package/json-renderers-run-instructions) | Generates static `table.simple` (empty `<tbody>`) at scaffold time and `table.bodyOnlyNoBase` rows at runtime (`1.25.1+`) |
| [`@keshavsoft/json-to-dom`](https://www.npmjs.com/package/@keshavsoft/json-to-dom) | Mounts runtime row specs into `#table-body-id` in the browser (`v42`) |

---

## License

MIT © [KeshavSoft](https://github.com/keshavsoft)
