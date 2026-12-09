import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createContext, runInContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { getJoiWebDir } from "../../src/config.ts";
import type { NetworkModel } from "../../src/joi/model-networks.ts";

// Drive the shipped browser script's actual editor events without a paid model or desktop session.
class Element {
	value = "";
	checked = false;
	indeterminate = false;
	textContent = "";
	children: Element[] = [];
	private listeners = new Map<string, (() => void)[]>();

	addEventListener(event: string, listener: () => void) {
		const listeners = this.listeners.get(event) ?? [];
		listeners.push(listener);
		this.listeners.set(event, listeners);
	}
	append(...children: Element[]) {
		this.children.push(...children);
	}
	replaceChildren(...children: Element[]) {
		this.children = children;
	}
	emit(event: string) {
		for (const listener of this.listeners.get(event) ?? []) listener();
	}
	find(text: string): Element {
		if (this.textContent === text) return this;
		for (const child of this.children) {
			try {
				return child.find(text);
			} catch {
				/* Continue searching sibling elements. */
			}
		}
		throw new Error(`Element not found: ${text}`);
	}
}

interface Editor {
	container: Element;
	settled(): Promise<void>;
	read(): NetworkModel;
}

function fixture() {
	const elements = new Map<string, Element>();
	const replies: ((response: Response) => void)[] = [];
	const get = (id: string) => {
		let element = elements.get(id);
		if (!element) {
			element = new Element();
			elements.set(id, element);
		}
		return element;
	};
	const context = createContext({
		document: { getElementById: get, createElement: () => new Element() },
		location: { hash: "" },
		history: { replaceState() {} },
		setInterval() {},
		URL,
		fetch: (path: string) =>
			new Promise<Response>((resolve) => {
				if (path === "/api/model-network-capabilities") replies.push(resolve);
			}),
	});
	runInContext(readFileSync(join(getJoiWebDir(), "app.js"), "utf8"), context);
	runInContext(
		`
		networkSettings = { revision: "initial", networks: [] };
		networkPresets = { presets: [{ provider: "fixture", api: "openai-responses", models: [
			{ id: "known", input: ["text", "image"], reasoning: true }
		]}] };
		editingId = "editor-fixture";
		field("provider").value = "custom";
		field("api").value = "openai-responses";
		field("url").value = "http://127.0.0.1:12345/v1";
		field("auth").value = "none";
	`,
		context,
	);
	return {
		add(model: Partial<NetworkModel> = {}) {
			context.fixtureModel = model;
			return runInContext("addModel(fixtureModel); modelEditors.at(-1)", context) as Editor;
		},
		reply(metadata: object) {
			const reply = replies.shift();
			if (!reply) throw new Error("No pending metadata request");
			reply(Response.json(metadata));
		},
		replies,
	};
}

function enterId(editor: Editor, id: string) {
	const input = editor.container.find("模型 ID").children[0];
	input.value = id;
	input.emit("input");
	input.emit("change");
}

describe("Joi model capability defaults", () => {
	it("uses exact catalog defaults while waiting, then applies explicit server values independently", async () => {
		const page = fixture();
		const editor = page.add();
		enterId(editor, "known");
		expect(editor.read()).toMatchObject({ reasoning: true, input: ["text", "image"] });
		page.reply({ image: false });
		await editor.settled();
		expect(editor.read()).toMatchObject({ reasoning: true, input: ["text"] });
	});
	it("keeps saved and manual choices, marks unknown, and ignores stale responses", async () => {
		const page = fixture();
		const editor = page.add({ id: "known", reasoning: false, input: ["text"] });
		expect(page.replies).toHaveLength(0);
		expect(editor.read()).toMatchObject({ reasoning: false, input: ["text"] });
		enterId(editor, "known");
		enterId(editor, "unknown");
		const thinking = editor.container.find("支持思考").children[0];
		const image = editor.container.find("支持图片输入").children[0];
		expect(image.indeterminate).toBe(true);
		thinking.checked = true;
		thinking.emit("change");
		page.reply({ image: true });
		page.reply({ reasoning: false });
		await editor.settled();
		expect(editor.read()).toMatchObject({ reasoning: true, input: ["text"] });
		expect(image.indeterminate).toBe(true);
		editor.container.find("识别模型能力").emit("click");
		page.reply({ reasoning: false, image: true });
		await editor.settled();
		expect(editor.read()).toMatchObject({ reasoning: false, input: ["text", "image"] });
	});
	it("does not clear a saved capability when explicit rediscovery finds no metadata or catalog entry", async () => {
		const page = fixture();
		const editor = page.add({ id: "unknown", reasoning: true, input: ["text", "image"] });
		editor.container.find("识别模型能力").emit("click");
		page.reply({});
		await editor.settled();
		expect(editor.read()).toMatchObject({ reasoning: true, input: ["text", "image"] });
	});
});
