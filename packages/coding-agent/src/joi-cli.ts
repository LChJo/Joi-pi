#!/usr/bin/env node
import { setupCli } from "./cli/setup.ts";
import { runJoi } from "./joi/launcher.ts";

setupCli();
runJoi(process.argv.slice(2)).catch((error: unknown) => {
	console.error(`Joi: ${error instanceof Error ? error.message : String(error)}`);
	process.exitCode = 1;
});
