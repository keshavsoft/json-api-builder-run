import fs from "node:fs";
import path from "node:path";
import { loadSteps } from "./loadSteps/index.js";
import { runStep } from "./runStep/index.js";
import { pausePrompt } from "./pausePrompt/index.js";

export { loadSteps, runStep, pausePrompt };

/**
 * Clean 3-stage orchestrator (v1):
 * 1. loadSteps   -> load ordered step list from steps.json and filter (--from / --only)
 * 2. runStep     -> execute each command 1-by-1 inside cwd (stop on first failure)
 * 3. pausePrompt -> optional interactive pause between steps (--pause)
 */
export async function runPipeline({
    cwd = process.cwd(),
    from = null,
    only = null,
    pause = false,
    dryRun = false,
    asJson = false,
    steps
} = {}) {
    const targetDir = path.resolve(cwd);
    const loaded = loadSteps({ steps, from, only });

    if (!loaded.ok) {
        return {
            ok: false,
            cwd: targetDir,
            dryRun,
            error: loaded.error,
            available: loaded.allIds,
            results: []
        };
    }

    if (!dryRun) {
        fs.mkdirSync(targetDir, { recursive: true });
    }

    const total = loaded.steps.length;
    const results = [];

    for (let i = 0; i < total; i++) {
        const step = loaded.steps[i];
        const prefix = `[${i + 1}/${total}]`;

        if (!asJson) {
            console.log(`\n${prefix} ${step.label}`);
            console.log(`    $ ${[step.command, ...(step.args ?? [])].join(" ")}`);
        }

        const outcome = runStep(step, {
            cwd: targetDir,
            dryRun,
            stdio: asJson ? "pipe" : "inherit"
        });
        results.push(outcome);

        if (!outcome.ok) {
            return {
                ok: false,
                cwd: targetDir,
                dryRun,
                failedStep: step.id,
                error: outcome.error || `Step "${step.id}" failed with exit code ${outcome.status}.`,
                results
            };
        }

        if (pause && !dryRun && !asJson && i < total - 1) {
            await pausePrompt(loaded.steps[i + 1].label);
        }
    }

    return {
        ok: true,
        cwd: targetDir,
        dryRun,
        results
    };
}
