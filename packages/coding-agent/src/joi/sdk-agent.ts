// Public entry for the Joi SDK without HarnessL3. Importing it starts no services.
import { createJoiAgentBuiltInExtensions } from "../extensions/index.ts";
import { createJoiSdk } from "./sdk-common.ts";

export * from "../index.ts";

export const {
	createAgentSession,
	createAgentSessionServices,
	createAgentSessionFromServices,
	getJoiWebUrl,
	stopJoiWeb,
} = createJoiSdk(createJoiAgentBuiltInExtensions);
