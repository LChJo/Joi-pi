// Built-in workflow commands: prompt templates that drive the subagent tool through a chain of agents.

export interface SubagentWorkflow {
	/** Command name, invoked as `/<name> <query>`. */
	name: string;
	description: string;
	/** Prompt template; `$@` is replaced with the command arguments. */
	template: string;
}

export const subagentWorkflows: readonly SubagentWorkflow[] = [
	{
		name: "implement",
		description: "Full implementation workflow - scout gathers context, planner creates plan, worker implements",
		template: `Use the subagent tool with the chain parameter to execute this workflow:

1. First, use the "scout" agent to find all code relevant to: $@
2. Then, use the "planner" agent to create an implementation plan for "$@" using the context from the previous step (use {previous} placeholder)
3. Finally, use the "worker" agent to implement the plan from the previous step (use {previous} placeholder)

Execute this as a chain, passing output between steps via {previous}.`,
	},
	{
		name: "scout-and-plan",
		description: "Scout gathers context, planner creates implementation plan (no implementation)",
		template: `Use the subagent tool with the chain parameter to execute this workflow:

1. First, use the "scout" agent to find all code relevant to: $@
2. Then, use the "planner" agent to create an implementation plan for "$@" using the context from the previous step (use {previous} placeholder)

Execute this as a chain, passing output between steps via {previous}. Do NOT implement - just return the plan.`,
	},
	{
		name: "implement-and-review",
		description: "Worker implements, reviewer reviews, worker applies feedback",
		template: `Use the subagent tool with the chain parameter to execute this workflow:

1. First, use the "worker" agent to implement: $@
2. Then, use the "reviewer" agent to review the implementation from the previous step (use {previous} placeholder)
3. Finally, use the "worker" agent to apply the feedback from the review (use {previous} placeholder)

Execute this as a chain, passing output between steps via {previous}.`,
	},
];
