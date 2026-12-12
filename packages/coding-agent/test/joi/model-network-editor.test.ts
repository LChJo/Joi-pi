import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createContext, runInContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";
import { getJoiWebDir } from "../../src/config.ts";
import type { NetworkModel } from "../../src/joi/model-networks.ts";

// Drive the shipped browser script's actual editor events without a paid model or desktop session.
class Element {
	value = "";
	name = "";
	checked = false;
	removed = false;
	indeterminate = false;
	textContent = "";
	children: Element[] = [];
	get firstChild() {
		return this.children[0] ?? this;
	}
	private listeners = new Map<string, ((event: { preventDefault(): void }) => unknown)[]>();

	addEventListener(event: string, listener: (event: { preventDefault(): void }) => unknown) {
		const listeners = this.listeners.get(event) ?? [];
		listeners.push(listener);
		this.listeners.set(event, listeners);
	}
	append(...children: Element[]) {
		this.children.push(...children);
	}
	remove() {
		this.removed = true;
	}
	replaceChildren(...children: Element[]) {
		this.children = children;
	}
	emit(event: string) {
		return Promise.all((this.listeners.get(event) ?? []).map((listener) => listener({ preventDefault() {} })));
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
	findBy(matches: (element: Element) => boolean): Element {
		if (matches(this)) return this;
		for (const child of this.children) {
			if (typeof child !== "object") continue;
			try {
				return child.findBy(matches);
			} catch {
				/* Continue searching sibling elements. */
			}
		}
		throw new Error("Element not found by predicate");
	}
}

interface Editor {
	container: Element;
	settled(): Promise<void>;
	read(): NetworkModel;
}

const defaultBox = (editor: Editor) => editor.container.findBy((element) => element.name === "network-default");

function fixture() {
	const elements = new Map<string, Element>();
	const replies: ((response: Response) => void)[] = [];
	const protocolReplies: ((response: Response) => void)[] = [];
	const saves: { networks: { api: string }[]; default?: { networkId: string; modelId: string } }[] = [];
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
		crypto: { randomUUID },
		fetch: (path: string, options: RequestInit) =>
			new Promise<Response>((resolve) => {
				if (path === "/api/model-network-capabilities") replies.push(resolve);
				if (path === "/api/model-network-protocol") protocolReplies.push(resolve);
				if (path === "/api/model-networks" && options.method === "PUT") {
					const saved = JSON.parse(String(options.body));
					saves.push(saved);
					resolve(Response.json(saved));
				}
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
		get: (id: string) => get(`network-${id}`),
		newNetwork: () => runInContext("editNetwork()", context),
		settleProtocol: () => runInContext("protocolPending", context) as Promise<void> | undefined,
		protocolReplies,
		saves,
		protocolReply(api: string, detected: boolean) {
			const reply = protocolReplies.shift();
			if (!reply) throw new Error("No pending protocol request");
			reply(Response.json({ api, detected }));
		},
		add(model: Partial<NetworkModel> = {}) {
			context.fixtureModel = model;
			return runInContext("addModel(fixtureModel); modelEditors.at(-1)", context) as Editor;
		},
		lastEditor: () => runInContext("modelEditors.at(-1)", context) as Editor,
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

describe("Joi Web startup tabs", () => {
	it.each(["", "&tab=harness"])(
		"exchanges only the capability before loading the requested tab %s",
		async (suffix) => {
			const paths: string[] = [];
			const nodes = new Map<string, Element & { hidden: boolean }>();
			const get = (id: string) => {
				let node = nodes.get(id);
				if (!node) {
					node = Object.assign(new Element(), {
						hidden: id === "harness-panel",
						dataset: {},
						setAttribute() {},
						removeAttribute() {},
					});
					nodes.set(id, node);
				}
				return node;
			};
			const replaceState = vi.fn();
			const auth: string[] = [];
			const context = createContext({
				document: { getElementById: get, createElement: () => new Element(), body: { classList: { toggle() {} } } },
				crypto: { randomUUID },
				location: { hash: `#test-token${suffix}` },
				history: { replaceState },
				setInterval() {},
				fetch: async (path: string, options: RequestInit) => {
					paths.push(path);
					if (path === "/api/session") auth.push(new Headers(options.headers).get("Authorization") ?? "");
					if (path === "/api/model-networks") return Response.json({ networks: [] });
					if (path === "/api/model-network-presets") return Response.json({ presets: [], protocols: [] });
					if (path === "/api/harness-web") return Response.json({ url: "http://127.0.0.1:12345/" });
					return Response.json({});
				},
			});
			runInContext(readFileSync(join(getJoiWebDir(), "app.js"), "utf8"), context);
			await vi.waitFor(() => expect(get("connection").textContent).toBe("本机后台已连接"));
			if (suffix) expect(get("harness-status").textContent).toBe("链接已就绪");
			expect(replaceState).toHaveBeenCalledWith(null, "", "/");
			expect(auth).toEqual(["Bearer test-token"]);
			expect(paths[0]).toBe("/api/session");
			expect(paths.filter((path) => path === "/api/harness-web")).toHaveLength(suffix ? 1 : 0);
			expect(get("harness-panel").hidden).toBe(!suffix);
			expect(get("settings-panel").hidden).toBe(Boolean(suffix));
		},
	);
});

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

describe("Joi network default model", () => {
	it("submits the checked model as the startup default and clears it when that model leaves the list", async () => {
		const page = fixture();
		const editor = page.add({ id: "fixture", name: "Fixture", reasoning: false, input: ["text"] });
		const box = defaultBox(editor);
		expect(box.checked).toBe(false);
		box.checked = true;
		await box.emit("change");
		expect(page.get("default-status").textContent).toContain("editor-fixture / fixture");
		const saving = page.get("editor").emit("submit");
		page.protocolReply("openai-responses", true);
		await saving;
		expect(page.saves[0].default).toEqual({ networkId: "editor-fixture", modelId: "fixture" });
		const saved = page.lastEditor();
		expect(defaultBox(saved).checked).toBe(true);
		saved.container.find("移除此模型").emit("click");
		expect(page.get("default-status").textContent).toContain("未设置默认模型");
		await page.get("editor").emit("submit");
		expect(page.saves[1].default).toBeUndefined();
	});
});

describe("Joi network protocol defaults", () => {
	it("waits for automatic discovery before saving the selected protocol", async () => {
		const page = fixture();
		page.add({ id: "fixture", name: "Fixture", reasoning: false, input: ["text"] });
		page.get("url").emit("change");
		const saving = page.get("editor").emit("submit");
		expect(page.saves).toHaveLength(0);
		page.protocolReply("openai-completions", true);
		await saving;
		expect(page.saves[0].networks[0].api).toBe("openai-completions");
	});
	it("defaults new networks to Responses, auto detects on connection changes and falls back when unknown", async () => {
		const page = fixture();
		page.newNetwork();
		expect(page.get("api").value).toBe("openai-responses");
		page.get("url").value = "http://127.0.0.1:12345/v1";
		page.get("url").emit("change");
		page.protocolReply("openai-completions", true);
		await page.settleProtocol();
		expect(page.get("api").value).toBe("openai-completions");
		expect(page.get("protocol-status").textContent).toContain("已侦测");
		page.get("url").value += "/changed";
		page.get("url").emit("change");
		page.protocolReply("openai-responses", false);
		await page.settleProtocol();
		expect(page.get("api").value).toBe("openai-responses");
		expect(page.get("protocol-status").textContent).toContain("未能确认");
	});
	it("ignores stale protocol replies after a manual selection and allows explicit redetection", async () => {
		const page = fixture();
		page.get("url").emit("change");
		const pending = page.settleProtocol();
		page.get("api").value = "anthropic-messages";
		page.get("api").emit("change");
		page.protocolReply("openai-completions", true);
		await pending;
		expect(page.get("api").value).toBe("anthropic-messages");
		page.get("secret").emit("change");
		expect(page.protocolReplies).toHaveLength(0);
		page.get("detect-protocol").emit("click");
		page.protocolReply("google-generative-ai", true);
		await page.settleProtocol();
		expect(page.get("api").value).toBe("google-generative-ai");
	});
});
