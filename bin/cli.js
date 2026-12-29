#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { runPipeline, loadSteps, getAvailableRuntimes } from "../src/index.js";

const rawArgs = process.argv.slice(2);

function readFlagValue(flag) {
    const idx = rawArgs.indexOf(flag);
    if (idx === -1) return null;
    const val = rawArgs[idx + 1];
    if (!val || val.startsWith("-")) {
        throw new Error(`Missing value after ${flag}.`);
    }
    return val;
}

function detectSchemaBanner(target) {
    const schemasDir = path.resolve(target, "schemas");
    if (fs.existsSync(schemasDir) && fs.statSync(schemasDir).isDirectory()) {
        const tables = fs
            .readdirSync(schemasDir, { withFileTypes: true })
            .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
            .map((entry) => path.basename(entry.name, ".json"))
            .sort((a, b) => a.localeCompare(b));
        if (tables.length > 0) {
            return `schemas  ./schemas/ (${tables.join(", ")}) -> per-table CRUD, data/, hooks, and public/ UI`;
        }
    }

    if (fs.existsSync(path.resolve(target, "schema.json"))) {
        return "schema   ./schema.json found -> public/ will build static table.simple + public/show/columns.json";
    }

    return "schema   no ./schemas/*.json or ./schema.json found -> using default columns from json-api-builder-input";
}

let target = process.cwd();
let from = null;
let only = null;
let stepsFile = null;
let runtime = "hono";
try {
    target = readFlagValue("--target") ?? process.cwd();
    from = readFlagValue("--from");
    only = readFlagValue("--only");
    stepsFile = readFlagValue("--steps");
    runtime = readFlagValue("--runtime") ?? (rawArgs.includes("--node") ? "node" : "hono");
} catch (err) {
    console.error(err.message);
    process.exit(1);
}

const HELP_ARGS = new Set(["help", "-help", "--help", "h", "-h", "--h"]);
const isHelp = rawArgs.some((arg) => HELP_ARGS.has(arg.toLowerCase()));
const isList = rawArgs[0]?.toLowerCase() === "list";

if (isHelp || isList) {
    const loaded = loadSteps({ runtime, stepsFile });
    if (!loaded.ok) {
        console.error(loaded.error);
        process.exit(1);
    }

    const width = loaded.steps.reduce((max, s) => Math.max(max, s.id.length), 0);
    const runtimes = getAvailableRuntimes();

    console.log("json-api-builder-run");
    console.log("Run the KeshavSoft JSON API Builder workflow from json-api-builder-input steps (or --steps <file>).");
    console.log("");
    if (isHelp) {
        console.log("Usage:");
        console.log("  json-api-builder-run                                 # default runtime (hono) in cwd");
        console.log("  json-api-builder-run --runtime node                  # run node steps from input");
        console.log("  json-api-builder-run --node                          # shorthand for --runtime node");
        console.log("  json-api-builder-run --steps ./my-steps.json         # run custom external steps file");
        console.log("  json-api-builder-run --target my-api --runtime node  # create/use my-api/");
        console.log("  json-api-builder-run --pause                         # wait for Enter between steps");
        console.log("  json-api-builder-run --dry-run                       # preview commands without running");
        console.log("  json-api-builder-run --from <id>                     # start from step <id>");
        console.log("  json-api-builder-run --only <id>                     # run only step <id>");
        console.log("  json-api-builder-run list [--runtime node]           # list configured steps");
        console.log("  json-api-builder-run --json                          # print JSON summary");
        console.log("");
    }
    console.log(`Available runtimes: ${runtimes.join(", ")}`);
    console.log(`Steps source: ${loaded.source}`);
    loaded.steps.forEach((step, i) => {
        const cmd = [step.command, ...(step.args ?? [])].join(" ");
        console.log(`  ${i + 1}. ${step.id.padEnd(width)}  ${cmd}`);
    });
    console.log("");
    console.log("Schema discovery (zero flags):");
    console.log("  - ./schemas/<table>.json  -> per-table CRUD, data/<table>.json, routes, and public/<table>/");
    console.log("  - ./schema.json           -> single-table public/show/columns.json");
    process.exit(0);
}

const pause = rawArgs.includes("--pause");
const dryRun = rawArgs.includes("--dry-run");
const asJson = rawArgs.includes("--json");

if (!asJson) {
    console.log(`runtime  ${stepsFile ? `custom (${stepsFile})` : runtime}`);
    console.log(detectSchemaBanner(target));
}

const report = await runPipeline({
    cwd: target,
    runtime,
    stepsFile,
    from,
    only,
    pause,
    dryRun,
    asJson
});

if (asJson) {
    console.log(JSON.stringify(report, null, 2));
} else if (!report.ok) {
    console.error(`\nFailed: ${report.error}`);
} else {
    const label = report.dryRun ? "Dry run complete" : "All steps completed";
    console.log(`\n${label}! (${report.results.length} step(s) in ${report.cwd})`);
}

process.exit(report.ok ? 0 : 1);
