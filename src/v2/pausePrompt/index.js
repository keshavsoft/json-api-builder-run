import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

/**
 * Stage 3: pausePrompt
 * Waits for Enter between steps when --pause is enabled (interactive TTY only).
 */
export async function pausePrompt(nextLabel) {
    if (!input.isTTY) return;

    const rl = readline.createInterface({ input, output });
    try {
        await rl.question(`Press Enter for next step (${nextLabel})... `);
    } finally {
        rl.close();
    }
}
