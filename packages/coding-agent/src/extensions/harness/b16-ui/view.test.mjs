import assert from "node:assert/strict";
import { test } from "node:test";
import { visibleWidth } from "@earendil-works/pi-tui";
import { getThemeByName } from "../../../modes/interactive/theme/theme.ts";
import { BindingMachine } from "../downstream/binding.ts";
import { openDetails, renderSummary, statusText } from "./view.ts";

const machine = new BindingMachine();
const binding = {
	schemaVersion: 1,
	piSessionId: "session-fixture",
	branchLeafId: "leaf-fixture",
	worktreeId: "worktree-fixture",
	taskId: "task-fixture",
	batchId: null,
	archiveHash: null,
	stateVersion: 1,
	requestId: "request-fixture",
};
const state = {
	phase: "selected",
	binding: { ...binding, batchId: "batch-fixture", archiveHash: "hash-fixture" },
	selection: [{ id: "skill-review", reason: "审查目标 ".repeat(40) + "END-OF-REASON" }],
	verification: "pending",
	issue: { kind: "error", message: "fixture error" },
};
const text = (lines) => lines.join("\n").replace(/\x1b\[[0-9;]*m/g, "");
const dark = getThemeByName("dark");
const light = getThemeByName("light");
assert.ok(dark && light);

test("actual B-12 unbound and catalog data never imply a selected skill or archive", () => {
	assert.match(text(renderSummary(machine, "unchanged", dark, 80)), /Binding: unbound/);
	assert.match(statusText(machine), /Task: — \/ Batch: —/);
	machine.binding = binding;
	machine.move("catalog");
	const result = text(renderSummary(machine, "unchanged", dark, 80));
	for (const value of [
		"Phase: catalog",
		"Binding: worktree-fixture",
		"Task: task-fixture / Batch: —",
		"Skills: unavailable",
		"Verify: unknown",
	])
		assert.ok(result.includes(value), value);
	assert.doesNotMatch(result, /archived|verified/);
	assert.equal(statusText(machine), "Harness Task: task-fixture / Batch: —");
});

for (const width of [80, 36, 16, 1])
	test(`summary is width-safe in dark and light at ${width} columns`, () => {
		const a = renderSummary(state, "ordinary-requested", dark, width);
		const b = renderSummary(state, "ordinary-requested", light, width);
		for (const lines of [a, b]) {
			assert.ok(lines.length <= 8);
			assert.ok(lines.every((line) => visibleWidth(line) <= width));
			if (width >= 36)
				for (const value of [
					"Phase: selected",
					"Verify: pending",
					"Skills: skill-review",
					"Reason:",
					"Error:",
					"Ordinary Pi requested; not applied",
				])
					assert.ok(text(lines).includes(value), value);
			if (width === 16) assert.match(text(lines), /Not applied/);
		}
		if (width >= 36) assert.notDeepEqual(a, b);
	});

test("unbound state does not display stale selection or verified metadata; cancellation remains visible", () => {
	const result = text(
		renderSummary(
			{
				...state,
				phase: "paused",
				binding: undefined,
				verification: "verified",
				issue: { kind: "cancelled", message: "fixture cancelled" },
			},
			"unchanged",
			dark,
			80,
		),
	);
	assert.match(result, /Verify: unknown/);
	assert.match(result, /Skills: unavailable/);
	assert.match(result, /Cancelled: fixture cancelled/);
	assert.doesNotMatch(result, /skill-review|Verify: verified/);
	assert.match(
		text(renderSummary({ phase: "failed", binding: undefined }, "unchanged", dark, 80)),
		/Error: details unavailable/,
	);
});

test("state text cannot insert control characters or extra widget rows", () => {
	const unsafe = {
		...state,
		binding: { ...binding, taskId: "task\n\x1b[31m\x07x" },
		selection: [{ id: "name\nsecond", reason: "reason\r\u009b31m" }],
		issue: { kind: "error", message: "failed\u202e\nagain" },
	};
	const output = renderSummary(unsafe, "unchanged", dark, 80);
	assert.ok(output.length <= 8);
	assert.doesNotMatch(text(output), /[\x00-\x09\x0b-\x1f\x7f-\x9f\u202e]/);
	assert.doesNotMatch(statusText(unsafe), /[\x00-\x1f\x7f-\x9f]/);
});

test("details use native custom focus API, bounded viewport and configured navigation", async () => {
	let component;
	let finish;
	let renders = 0;
	const ui = {
		theme: dark,
		custom(factory) {
			return new Promise((resolve) => {
				finish = resolve;
				component = factory(
					{
						terminal: { rows: 22 },
						requestRender() {
							renders++;
						},
					},
					dark,
					{ matches: (data, id) => data === id },
					resolve,
				);
			});
		},
	};
	const pending = openDetails(ui, state, "unchanged");
	const first = text(component.render(36));
	assert.match(first, /Harness details/);
	assert.ok(component.render(36).length <= 8);
	for (let i = 0; i < 100; i++) {
		component.handleInput("tui.select.down");
		component.render(36);
	}
	const end = text(component.render(36));
	assert.notEqual(end, first);
	assert.ok(end.includes("fixture error"));
	component.handleInput("tui.select.up");
	assert.notEqual(text(component.render(36)), end);
	assert.ok(renders > 0);
	component.handleInput("tui.select.cancel");
	assert.equal(await pending, undefined);
	assert.equal(typeof finish, "function");
});
