import { mkdirSync } from "node:fs";
import { startWebServer } from "./server.ts";
import { canonicalRoot, serviceDirectory } from "./service.ts";

const [directory, instanceId] = process.argv.slice(2);
if (!directory || !instanceId || !/^[a-f0-9-]{36}$/.test(instanceId))
	throw new Error("Invalid Joi server startup identity");
const root = canonicalRoot(directory);
mkdirSync(serviceDirectory(root), { recursive: true, mode: 0o700 });
startWebServer(root, instanceId).catch(() => {
	process.exitCode = 1;
});
