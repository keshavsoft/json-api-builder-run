import fs from "node:fs";
import path from "node:path";
import input from "json-api-builder-input";

export function getAvailableRuntimes() {
    return Object.keys(input?.steps || {});
}

function resolveStepsSource({ steps, stepsFile, runtime = "hono" }) {
    if (Array.isArray(steps)) {
        return { ok: true, source: "inline", runtime: null, steps };
    }

    if (stepsFile) {
        const absPath = path.resolve(stepsFile);
        if (!fs.existsSync(absPath)) {
            return { ok: false, error: `Steps file not found: ${absPath}` };
        }
        const parsed = JSON.parse(fs.readFileSync(absPath, "utf8"));
        if (!Array.isArray(parsed)) {
            return { ok: false, error: `Steps file must contain a JSON array: ${absPath}` };
        }
        return { ok: true, source: absPath, runtime: null, steps: parsed };
    }

    const inputSteps = input?.steps || {};
    const runtimes = Object.keys(inputSteps);
    if (!Object.hasOwn(inputSteps, runtime)) {
        const known = runtimes.length ? ` Available runtimes: ${runtimes.join(", ")}.` : "";
        return {
            ok: false,
            error: `Unknown runtime "${runtime}" in json-api-builder-input.${known}`
        };
    }

    return {
        ok: true,
        source: `json-api-builder-input/${input?.version ?? "latest"}/steps/${runtime}`,
        runtime,
        steps: inputSteps[runtime]
    };
}

/**
 * Stage 1 (v3): loadSteps
 * Loads steps from inline array, external --steps JSON file, or input.steps[runtime] (default: "hono"),
 * then applies optional --only / --from filters.
 */
export function loadSteps({ steps, stepsFile = null, runtime = "hono", from = null, only = null } = {}) {
    const resolved = resolveStepsSource({ steps, stepsFile, runtime });
    if (!resolved.ok) {
        return {
            ok: false,
            source: null,
            runtime,
            runtimes: getAvailableRuntimes(),
            allIds: [],
            steps: [],
            error: resolved.error
        };
    }

    const allSteps = resolved.steps;
    const allIds = allSteps.map((step) => step.id);

    if (only) {
        const match = allSteps.filter((step) => step.id === only);
        if (match.length === 0) {
            return {
                ok: false,
                source: resolved.source,
                runtime: resolved.runtime,
                runtimes: getAvailableRuntimes(),
                allIds,
                steps: [],
                error: `Unknown step id "${only}". Available: ${allIds.join(", ")}`
            };
        }
        return {
            ok: true,
            source: resolved.source,
            runtime: resolved.runtime,
            runtimes: getAvailableRuntimes(),
            allIds,
            steps: match
        };
    }

    if (from) {
        const startIndex = allSteps.findIndex((step) => step.id === from);
        if (startIndex === -1) {
            return {
                ok: false,
                source: resolved.source,
                runtime: resolved.runtime,
                runtimes: getAvailableRuntimes(),
                allIds,
                steps: [],
                error: `Unknown --from step id "${from}". Available: ${allIds.join(", ")}`
            };
        }
        return {
            ok: true,
            source: resolved.source,
            runtime: resolved.runtime,
            runtimes: getAvailableRuntimes(),
            allIds,
            steps: allSteps.slice(startIndex)
        };
    }

    return {
        ok: true,
        source: resolved.source,
        runtime: resolved.runtime,
        runtimes: getAvailableRuntimes(),
        allIds,
        steps: allSteps
    };
}
