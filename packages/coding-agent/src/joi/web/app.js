// Exchange the local bootstrap capability for an HttpOnly same-site browser session.
const connection = document.getElementById("connection");
const result = document.getElementById("result");
const thinking = document.getElementById("thinking");
const save = document.getElementById("save");
let settings;
const settingsTab = document.getElementById("settings-tab");
const harnessTab = document.getElementById("harness-tab");
const harnessFrame = document.getElementById("harness-frame");
const harnessStatus = document.getElementById("harness-status");
const harnessReload = document.getElementById("harness-reload");
const harnessExternal = document.getElementById("harness-external");
const harnessToolbar = document.getElementById("harness-toolbar");
const harnessPlaceholder = document.getElementById("harness-placeholder");
const harnessMessage = document.getElementById("harness-message");
let harnessConnected = false;

function selectTab(harness) {
	settingsTab.setAttribute("aria-selected", String(!harness));
	harnessTab.setAttribute("aria-selected", String(harness));
	document.getElementById("settings-panel").hidden = harness;
	document.getElementById("harness-panel").hidden = !harness;
	harnessToolbar.hidden = !harness;
	document.body.classList.toggle("harness-view", harness);
}

async function connectHarness() {
	if (harnessReload.disabled) return;
	harnessReload.disabled = true;
	harnessStatus.textContent = "连接中…";
	harnessStatus.dataset.state = "loading";
	harnessStatus.removeAttribute("title");
	if (!harnessConnected) harnessMessage.textContent = "正在连接 HarnessL3 工作台…";
	try {
		const { url } = await request("/api/harness-web", { method: "POST" });
		harnessFrame.src = url;
		harnessFrame.hidden = false;
		harnessPlaceholder.hidden = true;
		harnessExternal.href = url;
		harnessExternal.hidden = false;
		harnessConnected = true;
		harnessStatus.textContent = "链接已就绪";
		harnessStatus.dataset.state = "ready";
	} catch (error) {
		harnessStatus.textContent = "连接失败";
		harnessStatus.dataset.state = "error";
		harnessStatus.title = error.message;
		if (!harnessConnected) harnessMessage.textContent = `${error.message}，请使用顶部的重新连接。`;
	} finally { harnessReload.disabled = false; }
}

settingsTab.addEventListener("click", () => selectTab(false));
function showHarness() {
	selectTab(true);
	if (!harnessConnected) void connectHarness();
}
harnessTab.addEventListener("click", showHarness);
harnessReload.addEventListener("click", connectHarness);

async function request(path, options = {}) {
	const response = await fetch(path, { ...options, credentials: "same-origin" });
	const body = await response.json();
	if (!response.ok) throw new Error(body.error || `HTTP ${response.status}`);
	return body;
}

async function load() {
	const [token, tab] = location.hash.slice(1).split("&");
	history.replaceState(null, "", "/");
	if (token) await request("/api/session", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
	if (token && tab === "tab=harness") showHarness();
	const identity = await request("/api/identity");
	document.getElementById("identity-version").textContent = `${identity.package} · ${identity.version}`;
	document.getElementById("identity-listener").textContent = `本机监听 · ${identity.listener}`;
	const list = document.getElementById("identity");
	for (const [name, value] of [["实包", identity.package], ["版本", identity.version], ["实例", identity.instanceId], ["配置根标识", identity.rootId], ["监听", identity.listener], ["启动时间", identity.startedAt]]) {
		const label = document.createElement("dt");
		const content = document.createElement("dd");
		label.textContent = name;
		content.textContent = value;
		list.append(label, content);
	}
	settings = await request("/api/settings");
	thinking.value = settings.defaultThinkingLevel ?? "";
	thinking.disabled = false;
	save.disabled = !thinking.value;
	await loadNetworks();
	connection.textContent = "本机后台已连接";
	connection.dataset.state = "online";
}

thinking.addEventListener("change", () => { save.disabled = false; });
document.getElementById("settings").addEventListener("submit", async (event) => {
	event.preventDefault();
	save.disabled = true;
	result.textContent = "正在保存并读回确认…";
	try {
		settings = await request("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ version: settings.version, rootId: settings.rootId, revision: settings.revision, defaultThinkingLevel: thinking.value }) });
		result.textContent = "已保存并读回确认。下次启动 agent 生效。";
	} catch (error) {
		result.textContent = `${error.message}。请刷新后重试；本次未确认保存。`;
	} finally { save.disabled = false; }
});

const field = (id) => document.getElementById(`network-${id}`);
let networkSettings;
let networkPresets;
let defaultSelection;
let editingId;
let modelEditors = [];
let autoProtocol = true;
let protocolGeneration = 0;
let protocolPending;

// Match Joi's decimal context-window and binary output-token presets.
const contextTiers = [[3000000, "3M"], [2000000, "2M"], [1000000, "1M"], [500000, "500K"], [200000, "200K"], [128000, "128K"], [100000, "100K"], [64000, "64K"], [32000, "32K"]];
const outputTiers = [[524288, "512K"], [307200, "300K"], [262144, "256K"], [131072, "128K"], [65536, "64K"], [32768, "32K"], [16384, "16K"], [8192, "8K"], [4096, "4K"]];

function fillOptions(select, entries) {
	select.replaceChildren(...entries.map(([value, label]) => {
		const option = document.createElement("option");
		option.value = value;
		option.textContent = label;
		return option;
	}));
}

async function loadNetworks() {
	const [configuration, catalog] = await Promise.all([request("/api/model-networks"), request("/api/model-network-presets")]);
	networkSettings = configuration;
	networkPresets = catalog;
	defaultSelection = configuration.default;
	fillOptions(field("preset"), [["", "通用自定义"], ...catalog.presets.map((preset, index) => [String(index), `${preset.name} · ${preset.api}`])]);
	fillOptions(field("api"), catalog.protocols.map((api) => [api, api]));
	refreshNetworkList();
	for (const id of ["list", "new", "reload", "fields"]) field(id).disabled = false;
}

function refreshNetworkList(selected) {
	fillOptions(field("list"), networkSettings.networks.length
		? networkSettings.networks.map((network) => [network.id, network.name]) : [["", "尚无已保存网络"]]);
	const network = networkSettings.networks.find(({ id }) => id === selected) ?? networkSettings.networks[0];
	if (network) field("list").value = network.id;
	editNetwork(network);
}

function editNetwork(network) {
	protocolGeneration++;
	protocolPending = undefined;
	autoProtocol = !network;
	editingId = network?.id ?? crypto.randomUUID();
	field("id").textContent = editingId;
	field("name").value = network?.name ?? "";
	field("provider").value = network?.provider ?? "custom";
	field("url").value = network?.baseUrl ?? "";
	field("api").value = network?.api ?? "openai-responses";
	field("protocol-status").textContent = network ? "已保存协议" : "填写连接信息后自动侦测，未知时使用 openai-responses。";
	field("preset").value = "";
	field("auth").value = network?.auth.kind === "none" ? "api-key" : network?.auth.kind ?? "api-key";
	field("auth-details").open = ["env", "header"].includes(field("auth").value);
	field("variable").value = network?.auth.kind === "env" ? network.auth.variable : "";
	field("header").value = network?.auth.kind === "header" ? network.auth.name : "Authorization";
	field("secret").value = "";
	field("secret-state").textContent = network?.auth.secretConfigured
		? "已设置密钥；留空保留，填写将替换。" : "本机 OpenAI 兼容服务可留空。Anthropic 兼容接口自动适配 API Key / Bearer 认证。";
	field("delete").disabled = !network;
	field("models").replaceChildren();
	modelEditors = [];
	for (const model of network?.models ?? [{}]) addModel(model, !network);
	updateAuthFields();
	updateCatalog();
	renderDefaultStatus();
}

function renderDefaultStatus() {
	const status = field("default-status");
	if (!defaultSelection) {
		status.textContent = "未设置默认模型：未用 /llm 选择过模型时，启动后使用 Pi 的默认模型。";
		return;
	}
	const network = networkSettings?.networks.find(({ id }) => id === defaultSelection.networkId);
	status.textContent = `新会话默认模型：${network?.name ?? defaultSelection.networkId} / ${defaultSelection.modelId}。仅在未用 /llm 选择过模型时生效，随“保存网络”一并提交。`;
}

function updateAuthFields() {
	const kind = field("auth").value;
	field("variable-label").hidden = kind !== "env";
	field("variable").required = kind === "env";
	field("header-label").hidden = kind !== "header";
	field("header").required = kind === "header";
	field("secret-label").hidden = !["api-key", "header"].includes(kind);
	field("secret-label").firstChild.textContent = kind === "header" ? "完整认证头值" : "API Key";
}

function limitEditor(wrapper, tiers, current) {
	const select = document.createElement("select");
	const custom = document.createElement("input");
	custom.type = "number";
	custom.min = "1";
	custom.max = "10000000";
	custom.step = "1";
	custom.value = current;
	const selected = tiers.some(([value]) => value === current) ? String(current) : "custom";
	fillOptions(select, [...tiers, ["custom", "自定义"]]);
	select.value = selected;
	const update = () => { custom.hidden = select.value !== "custom"; custom.required = !custom.hidden; };
	select.addEventListener("change", update);
	update();
	wrapper.append(select, custom);
	return { read: () => Number(select.value === "custom" ? custom.value : select.value) };
}

function updateCatalog() {
	const preset = networkPresets.presets.find((entry) => entry.provider === field("provider").value && entry.api === field("api").value);
	fillOptions(field("catalog"), (preset?.models ?? []).map((model) => [model.id, `${model.name} (${model.id})`]));
	field("add-catalog").disabled = !preset?.models.length;
}

function catalogCapability(id, capability) {
	const matches = networkPresets.presets.flatMap((preset) => preset.models
		.filter((model) => model.id === id).map((model) => ({ preset, model })));
	const provider = field("provider").value.trim();
	const api = field("api").value;
	const exact = matches.filter((entry) => entry.preset.provider === provider && entry.preset.api === api);
	const sameProvider = matches.filter((entry) => entry.preset.provider === provider);
	const candidates = exact.length ? exact : sameProvider.length ? sameProvider : matches;
	const values = new Set(candidates.map(({ model }) => capability === "image" ? model.input.includes("image") : model.reasoning));
	return values.size === 1 ? values.values().next().value : undefined;
}

function draftConnection() {
	let kind = field("auth").value;
	const previous = networkSettings.networks.find(({ id }) => id === editingId);
	const baseUrl = field("url").value.trim();
	const api = field("api").value;
	if (kind === "api-key" && !field("secret").value && previous?.auth.kind !== "api-key") {
		const url = new URL(baseUrl);
		if (api.startsWith("openai-") && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) kind = "none";
	}
	const auth = { kind };
	if (kind === "env") auth.variable = field("variable").value.trim();
	if (kind === "header") auth.name = field("header").value.trim();
	if (["api-key", "header"].includes(kind) && field("secret").value) auth.secret = field("secret").value;
	return { id: editingId, baseUrl, api, auth };
}

function invalidateProtocol() {
	protocolGeneration++;
	protocolPending = undefined;
	if (autoProtocol) field("protocol-status").textContent = "连接信息已变更，等待侦测…";
}

function detectProtocol() {
	if (!autoProtocol) return;
	if (protocolPending) return protocolPending;
	if (!field("url").value.trim()) return;
	const generation = protocolGeneration;
	field("protocol-status").textContent = "正在侦测协议…";
	protocolPending = (async () => {
		let api = "openai-responses";
		let detected = false;
		try {
			const reply = await request("/api/model-network-protocol", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ revision: networkSettings.revision, connection: draftConnection() }) });
			api = reply.api;
			detected = reply.detected;
		} catch { /* No confirmed protocol: use the requested default. */ }
		if (generation !== protocolGeneration) return;
		field("api").value = api;
		field("protocol-status").textContent = detected ? `已侦测：${api}` : "未能确认协议，默认使用 openai-responses。";
		updateCatalog();
		for (const editor of modelEditors) editor.detectDefaults();
	})();
	return protocolPending;
}

function addModel(model, auto = false) {
	const container = document.createElement("div");
	container.className = "model";
	const head = document.createElement("div");
	head.className = "model-head";
	const title = document.createElement("h4");
	title.textContent = model.name || "自定义模型";
	head.append(title);
	container.append(head);
	const inputs = {};
	for (const [key, label, type, value] of [
		["id", "模型 ID", "text", model.id ?? ""],
		["name", "显示名称", "text", model.name ?? ""],
		["contextWindow", "上下文窗口（tokens）", "limit", model.contextWindow ?? 1000000],
		["maxTokens", "最大输出（tokens）", "limit", model.maxTokens ?? 131072],
		["reasoning", "支持思考", "checkbox", model.reasoning ?? false],
		["image", "支持图片输入", "checkbox", model.input?.includes("image") ?? false],
	]) {
		const wrapper = document.createElement("label");
		wrapper.textContent = label;
		if (type === "checkbox") wrapper.className = "checkbox-field";
		if (type === "limit") {
			inputs[key] = limitEditor(wrapper, key === "contextWindow" ? contextTiers : outputTiers, value);
			container.append(wrapper);
			continue;
		}
		const input = document.createElement("input");
		input.type = type;
		if (type === "checkbox") input.checked = value;
		else { input.value = value; input.required = true; }
		if (type === "number") { input.min = "1"; input.max = "10000000"; input.step = "1"; }
		wrapper.append(input);
		container.append(wrapper);
		inputs[key] = input;
	}
	const defaultBox = document.createElement("input");
	defaultBox.type = "checkbox";
	defaultBox.name = "network-default";
	defaultBox.checked = Boolean(
		defaultSelection && defaultSelection.networkId === editingId && defaultSelection.modelId === model.id,
	);
	const defaultLabel = document.createElement("label");
	defaultLabel.className = "checkbox-field";
	defaultLabel.append(defaultBox, "设为新会话默认模型");
	const remove = document.createElement("button");
	remove.type = "button";
	remove.textContent = "移除此模型";
	remove.className = "danger";
	const detectButton = document.createElement("button");
	detectButton.type = "button";
	detectButton.textContent = "识别模型能力";
	const capabilityNote = document.createElement("p");
	capabilityNote.className = "note full-row";
	const capabilities = ["reasoning", "image"];
	const manual = new Set();
	const sources = {};
	let generation = 0;
	let lastId = model.id ?? "";
	let pending = Promise.resolve();
	function showCapabilities() {
		capabilityNote.textContent = capabilities.map((key) => `${key === "reasoning" ? "思考" : "图片"}：${manual.has(key) ? "手动设置" : sources[key] ?? "已保存配置"}`).join(" · ");
	}
	function applyCapability(key, value, source, retainUnknown = false) {
		if (manual.has(key)) return;
		if (value !== undefined || !retainUnknown) inputs[key].checked = value ?? false;
		inputs[key].indeterminate = value === undefined;
		sources[key] = value === undefined ? "未知，请手动确认" : source;
	}
	function detect(retainUnknown = false) {
		const current = ++generation;
		const id = inputs.id.value.trim();
		lastId = id;
		for (const key of capabilities) applyCapability(key, catalogCapability(id, key), "内置模型目录", retainUnknown);
		showCapabilities();
		if (!id || capabilities.every((key) => manual.has(key))) { pending = Promise.resolve(); return; }
		capabilityNote.textContent += " · 正在查询服务端…";
		pending = (async () => {
			try {
				const metadata = await request("/api/model-network-capabilities", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ revision: networkSettings.revision, connection: draftConnection(), modelId: id }) });
				if (current !== generation || inputs.id.value.trim() !== id) return;
				for (const key of capabilities) if (typeof metadata[key] === "boolean") applyCapability(key, metadata[key], "服务端元数据");
			} catch { /* The local catalog remains the fallback for unsupported or unreachable metadata APIs. */ }
			if (current === generation) showCapabilities();
		})();
	}
	for (const key of capabilities) inputs[key].addEventListener("change", () => {
		manual.add(key);
		inputs[key].indeterminate = false;
		showCapabilities();
	});
	inputs.id.addEventListener("input", () => {
		generation++; lastId = undefined;
		if (!defaultBox.checked) return;
		const id = inputs.id.value.trim();
		defaultSelection = id ? { networkId: editingId, modelId: id } : undefined;
		if (!id) defaultBox.checked = false;
		renderDefaultStatus();
	});
	defaultBox.addEventListener("change", () => {
		const id = inputs.id.value.trim();
		if (defaultBox.checked) {
			defaultSelection = { networkId: editingId, modelId: id };
			for (const entry of modelEditors) if (entry !== editor) entry.clearDefault();
		} else if (defaultSelection?.networkId === editingId && defaultSelection.modelId === id) {
			defaultSelection = undefined;
		}
		renderDefaultStatus();
	});
	inputs.id.addEventListener("change", () => { auto = true; detect(); });
	detectButton.addEventListener("click", () => { manual.clear(); detect(true); });
	inputs.name.addEventListener("input", () => { title.textContent = inputs.name.value.trim() || "自定义模型"; });
	const editor = { container, detectDefaults: () => { if (auto) detect(); }, settled: () => {
		if (lastId !== inputs.id.value.trim()) detect();
		return pending;
	}, isDefault: () => defaultBox.checked, clearDefault: () => { defaultBox.checked = false; }, read: () => ({
		...model, id: inputs.id.value.trim(), name: inputs.name.value.trim(),
		contextWindow: inputs.contextWindow.read(), maxTokens: inputs.maxTokens.read(),
		reasoning: inputs.reasoning.checked, input: inputs.image.checked ? ["text", "image"] : ["text"],
	}) };
	remove.addEventListener("click", () => {
		generation++; container.remove(); modelEditors = modelEditors.filter((entry) => entry !== editor);
		if (defaultBox.checked) { defaultSelection = undefined; renderDefaultStatus(); }
	});
	const actions = document.createElement("div");
	actions.className = "model-actions";
	actions.append(defaultLabel, detectButton, remove);
	head.append(actions);
	container.append(capabilityNote);
	field("models").append(container);
	modelEditors.push(editor);
	showCapabilities();
	if (auto) detect();
}

function writableNetwork(network) {
	const { secretConfigured: _masked, ...auth } = network.auth;
	return { ...network, auth };
}

async function saveNetworks(networks, selected) {
	field("fields").disabled = true;
	for (const id of ["list", "new", "reload"]) field(id).disabled = true;
	field("result").textContent = "正在保存并读回确认…";
	const chosen = modelEditors.find((editor) => editor.isDefault());
	const selection = chosen ? { networkId: editingId, modelId: chosen.read().id } : defaultSelection;
	// A selection whose network or model left the submitted list is dropped here; the server refuses a dangling one.
	const kept = selection && networks.some((network) => network.id === selection.networkId && network.models.some((model) => model.id === selection.modelId)) ? selection : undefined;
	try {
		networkSettings = await request("/api/model-networks", {
			method: "PUT", headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ version: networkSettings.version, rootId: networkSettings.rootId, revision: networkSettings.revision, networks, ...(kept ? { default: kept } : {}) }),
		});
		defaultSelection = networkSettings.default;
		refreshNetworkList(selected);
		field("result").textContent = selection && !kept
			? "已保存并从文件读回确认；原默认模型已不在列表中，默认模型已清除。远端模型调用尚未验证。"
			: "已保存并从文件读回确认。远端模型调用尚未验证。";
	} catch (error) {
		field("result").textContent = `${error.message}。本次未确认保存；重新载入后可核查当前配置。`;
	} finally {
		// Secrets live only in the password field and the completed request, never in retained configuration state.
		field("secret").value = "";
		field("fields").disabled = false;
		for (const id of ["list", "new", "reload"]) field(id).disabled = false;
	}
}

field("auth").addEventListener("change", () => { field("secret").value = ""; updateAuthFields(); });
for (const id of ["url", "secret", "variable", "header", "auth"]) {
	field(id).addEventListener("input", invalidateProtocol);
	field(id).addEventListener("change", () => { invalidateProtocol(); void detectProtocol(); });
}
field("detect-protocol").addEventListener("click", () => { autoProtocol = true; invalidateProtocol(); void detectProtocol(); });
field("api").addEventListener("change", () => {
	autoProtocol = false;
	invalidateProtocol();
	field("protocol-status").textContent = "手动选择协议";
});
for (const id of ["auth", "provider", "api", "url", "secret", "variable", "header"]) {
	field(id).addEventListener("change", () => { for (const editor of modelEditors) editor.detectDefaults(); });
}
field("api").addEventListener("change", updateCatalog);
field("provider").addEventListener("input", updateCatalog);
field("list").addEventListener("change", () => editNetwork(networkSettings.networks.find(({ id }) => id === field("list").value)));
field("new").addEventListener("click", () => { editNetwork(); field("result").textContent = "新网络尚未保存。"; });
field("reload").addEventListener("click", () => loadNetworks().then(() => { field("result").textContent = "已重新载入。"; }).catch((error) => { field("result").textContent = error.message; }));
field("add-model").addEventListener("click", () => addModel({}, true));
field("add-catalog").addEventListener("click", () => {
	const preset = networkPresets.presets.find((entry) => entry.provider === field("provider").value && entry.api === field("api").value);
	const model = preset?.models.find(({ id }) => id === field("catalog").value);
	if (model) {
		if (modelEditors.length === 1 && !modelEditors[0].read().id && !modelEditors[0].read().name) {
			modelEditors[0].container.remove();
			modelEditors = [];
		}
		addModel(model, true);
	}
});
field("preset").addEventListener("change", () => {
	const preset = networkPresets.presets[Number(field("preset").value)];
	if (field("preset").value === "" || !preset) { autoProtocol = true; invalidateProtocol(); void detectProtocol(); return; }
	autoProtocol = false;
	invalidateProtocol();
	field("protocol-status").textContent = "供应商预设协议";
	field("provider").value = preset.provider;
	field("url").value = preset.baseUrl;
	field("api").value = preset.api;
	if (!field("name").value) field("name").value = preset.name;
	updateCatalog();
	for (const editor of modelEditors) editor.detectDefaults();
});
field("editor").addEventListener("submit", async (event) => {
	event.preventDefault();
	field("fields").disabled = true;
	for (const id of ["list", "new", "reload"]) field(id).disabled = true;
	await detectProtocol();
	await Promise.all(modelEditors.map((editor) => editor.settled()));
	const network = { ...draftConnection(), name: field("name").value.trim(), provider: field("provider").value.trim(), models: modelEditors.map((editor) => editor.read()) };
	const networks = networkSettings.networks.filter(({ id }) => id !== editingId).map(writableNetwork);
	networks.push(network);
	void saveNetworks(networks, editingId);
});
field("delete").addEventListener("click", () => {
	if (confirm("删除此网络及其保存的凭据？")) void saveNetworks(networkSettings.networks.filter(({ id }) => id !== editingId).map(writableNetwork));
});

load().catch((error) => { connection.textContent = `网页不可用：${error.message}`; connection.dataset.state = "error"; });
setInterval(async () => {
	try { await request("/api/identity"); }
	catch { connection.textContent = "后台连接已断开"; connection.title = "请运行 joi web start 并重新打开认证地址。"; connection.dataset.state = "error"; save.disabled = true; }
}, 15000);
