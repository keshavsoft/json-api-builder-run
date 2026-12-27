import defaultSteps from "../steps.json" with { type: "json" };

/**
 * Stage 1: loadSteps
 * Reads the ordered step definitions and applies optional --only / --from filters.
 */
export function loadSteps({ steps = defaultSteps, from = null, only = null } = {}) {
    const allIds = steps.map((step) => step.id);

    if (only) {
        const match = steps.filter((step) => step.id === only);
        if (match.length === 0) {
            return {
                ok: false,
                allIds,
                steps: [],
                error: `Unknown step id "${only}". Available: ${allIds.join(", ")}`
            };
        }
        return { ok: true, allIds, steps: match };
    }

    if (from) {
        const startIndex = steps.findIndex((step) => step.id === from);
        if (startIndex === -1) {
            return {
                ok: false,
                allIds,
                steps: [],
                error: `Unknown --from step id "${from}". Available: ${allIds.join(", ")}`
            };
        }
        return { ok: true, allIds, steps: steps.slice(startIndex) };
    }

    return { ok: true, allIds, steps };
}
