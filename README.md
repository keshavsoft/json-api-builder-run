# json-api-builder-run

[![npm version](https://img.shields.io/npm/v/json-api-builder-run.svg)](https://www.npmjs.com/package/json-api-builder-run)
[![node](https://img.shields.io/node/v/json-api-builder-run.svg)](https://nodejs.org/)
[![GitHub Pages](https://img.shields.io/badge/docs-GitHub%20Pages-0f52ba)](https://keshavsoft.github.io/json-api-builder-run/)
[![GitHub](https://img.shields.io/badge/repo-GitHub-181717)](https://github.com/keshavsoft/json-api-builder-run)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](./package.json)

Run the entire KeshavSoft JSON API Builder workflow **step-by-step from one command** — zero commands to memorize, zero runtime dependencies, driven by [`src/v1/steps.json`](./src/v1/steps.json).

**[Docs](./docs/index.html)** · **[npm](https://www.npmjs.com/package/json-api-builder-run)** · **[GitHub](https://github.com/keshavsoft/json-api-builder-run)**

---

## Quick Start (`npx`)

```bash
# Create my-api/ and run all steps in order
npx json-api-builder-run --target my-api

# Wait for Enter between each step (great for inspecting files as they appear)
npx json-api-builder-run --target my-api --pause

# Preview the exact command sequence without running anything
npx json-api-builder-run --dry-run

# Resume from or run a single step
npx json-api-builder-run --from hook-read
npx json-api-builder-run --only public

# List step IDs and commands
npx json-api-builder-run list
```

## Configured Steps (`src/v1/steps.json`)

| # | ID | Command |
|---:|---|---|
| 1 | `init` | `npx --yes json-api-builder-init` |
| 2 | `crud` | `npx --yes json-api-builder-templates-app-crud` |
| 3 | `hook-read` | `npx --yes js-hook-file read app` |
| 4 | `hook-create-redirect` | `npx --yes js-hook-file createAndRedirect app` |
| 5 | `public` | `npx --yes json-api-builder-templates-public` |
| 6 | `install` | `npm install` |

Stops immediately on the first non-zero exit code.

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

## Architecture (`src/v1/`)

```text
json-api-builder-run/
├── bin/cli.js                    # Thin CLI wrapper
├── src/
│   ├── index.js                  # Re-exports ./v1/index.js
│   └── v1/
│       ├── index.js              # 3-stage orchestrator (runPipeline)
│       ├── steps.json            # Pure JSON ordered step list
│       ├── loadSteps/index.js    # Stage 1: load & filter (--from / --only)
│       ├── runStep/index.js      # Stage 2: run 1 step via spawnSync (or dry-run)
│       └── pausePrompt/index.js  # Stage 3: optional Enter prompt (--pause)
├── docs/index.html               # GitHub Pages landing page
└── package.json
```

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

## Connected npm Packages

- [`json-api-builder-input`](https://www.npmjs.com/package/json-api-builder-input) — pure JSON backend + `public` specs
- [`json-api-builder-init`](https://www.npmjs.com/package/json-api-builder-init) — backend starter boilerplate
- [`json-api-builder-templates-app-crud`](https://www.npmjs.com/package/json-api-builder-templates-app-crud) — CRUD handler templates
- [`js-hook-file`](https://www.npmjs.com/package/js-hook-file) — pure AST wiring (`raka` → `poka`)
- [`json-api-builder-templates-public`](https://www.npmjs.com/package/json-api-builder-templates-public) — compile `public/` from JSON specs

## License

MIT © [KeshavSoft](https://github.com/keshavsoft)
# json-api-builder-run
