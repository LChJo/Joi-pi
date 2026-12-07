/** The native Pi entry stays Pi; the Joi launcher selects its UI edition before starting main. */
export let agentEdition: "pi" | "joi" = "pi";

export function setAgentEdition(edition: "pi" | "joi"): void {
	agentEdition = edition;
}
