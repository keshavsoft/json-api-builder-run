#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { runPipeline, loadSteps } from "../src/index.js";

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

const HELP_ARGS = new Set(["help", "-help", "--help", "h", "-h", "--h"]);
const isHelp = rawArgs.some((arg) => HELP_ARGS.has(arg.toLowerCase()));
const isList = rawArgs[0]?.toLowerCase() === "list";

if (isHelp || isList) {
    const { steps } = loadSteps();
    const width = steps.reduce((max, s) => Math.max(max, s.id.length), 0);

    console.log("json-api-builder-run");
    console.log("Run the full KeshavSoft JSON API Builder workflow step-by-step from steps.json.");
    console.log("");
    if (isHelp) {
        console.log("Usage:");
        console.log("  json-api-builder-run                        # run all steps in cwd");
        console.log("  json-api-builder-run --target my-api        # create/use my-api/ folder");
        console.log("  json-api-builder-run --pause                # wait for Enter between steps");
        console.log("  json-api-builder-run --dry-run              # preview commands without running");
        console.log("  json-api-builder-run --from <id>            # start from step <id>");
        console.log("  json-api-builder-run --only <id>            # run only step <id>");
        console.log("  json-api-builder-run list                   # list configured steps");
        console.log("  json-api-builder-run --json                 # print JSON summary");
        console.log("");
    }
    console.log("Steps (from src/v2/steps.json):");
    steps.forEach((step, i) => {
        const cmd = [step.command, ...(step.args ?? [])].join(" ");
        console.log(`  ${i + 1}. ${step.id.padEnd(width)}  ${cmd}`);
    });
    console.log("");
    console.log("Optional schema.json (zero flags):");
    console.log("  Place ./schema.json in the target folder before running:");
    console.log("    [");
    console.log('      { "columnName": "date", "label": "Date", "type": "date", "width": "140px", "required": true },');
    console.log('      { "columnName": "patientName", "label": "Patient Name", "type": "text", "width": "260px", "required": true }');
    console.log("    ]");
    console.log('  Required per entry: non-empty "columnName" string.');
    console.log("  If present -> step 4 (public) copies it to public/show/columns.json and builds");
    console.log('                static table.simple headers + empty <tbody id="table-body-id">.');
    console.log("  If absent  -> falls back to default columns from json-api-builder-input.");
    process.exit(0);
}

let target = process.cwd();
let from = null;
let only = null;
try {
    target = readFlagValue("--target") ?? process.cwd();
    from = readFlagValue("--from");
    only = readFlagValue("--only");
} catch (err) {
    console.error(err.message);
    process.exit(1);
}

const pause = rawArgs.includes("--pause");
const dryRun = rawArgs.includes("--dry-run");
const asJson = rawArgs.includes("--json");

if (!asJson) {
    const schemaExists = fs.existsSync(path.resolve(target, "schema.json"));
    console.log(
        schemaExists
            ? "schema   ./schema.json found -> step 4 (public) will build static table.simple + public/show/columns.json"
            : "schema   no ./schema.json found -> step 4 (public) will use default columns from json-api-builder-input"
    );
    console.log("");
}

const report = await runPipeline({
    cwd: target,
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
