// Manage one authenticated loopback web service per canonical agent configuration root.
import { spawn } from "node:child_process";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import lockfile from "proper-lockfile";
import { getJoiServerPath, isJoiSdk, VERSION } from "../config.ts";

export interface WebDescriptor {
	protocol: "joi-web-v1";
	version: string;
	rootId: string;
	instanceId: string;
	port: number;
	pid: number;
	token: string;
}

/** Canonicalize existing roots, including junctions and Windows case, before choosing a service identity. */
export function canonicalRoot(path: string): string {
	const absolute = resolve(path);
	mkdirSync(absolute, { recursive: true, mode: 0o700 });
	const canonical = realpathSync.native(absolute);
	return process.platform === "win32" ? canonical.toLowerCase() : canonical;
}

/** Identify the configuration root without disclosing its filesystem path to the web page. */
export function rootIdentity(root: string): string {
	return createHash("sha256").update(root).digest("hex");
}

export function serviceDirectory(root: string): string {
	// The independently versioned SDK cannot authenticate a CLI descriptor with its own VERSION.
	return join(root, isJoiSdk ? "joi-sdk-web" : "joi-web");
}

/** Return a local bootstrap URL; the capability is never part of an HTTP URL query or server log. */
export function webUrl(descriptor: WebDescriptor): string {
	return `http://127.0.0.1:${descriptor.port}/#${descriptor.token}`;
}

function descriptorPath(root: string): string {
	return join(serviceDirectory(root), "service.json");
}

function readDescriptor(root: string): WebDescriptor | undefined {
	let bytes: string;
	try {
		bytes = readFileSync(descriptorPath(root), "utf8");
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
		throw error;
	}
	const value: unknown = JSON.parse(bytes);
	// The on-disk descriptor is a wire boundary and cannot authorize a different host or root.
	if (
		typeof value !== "object" ||
		value === null ||
		!("protocol" in value) ||
		value.protocol !== "joi-web-v1" ||
		!("version" in value) ||
		value.version !== VERSION ||
		!("rootId" in value) ||
		value.rootId !== rootIdentity(root) ||
		!("instanceId" in value) ||
		typeof value.instanceId !== "string" ||
		!/^[a-f0-9-]{36}$/.test(value.instanceId) ||
		!("port" in value) ||
		typeof value.port !== "number" ||
		!Number.isInteger(value.port) ||
		value.port < 1 ||
		value.port > 65535 ||
		!("pid" in value) ||
		typeof value.pid !== "number" ||
		!Number.isInteger(value.pid) ||
		value.pid < 1 ||
		!("token" in value) ||
		typeof value.token !== "string" ||
		!/^[a-f0-9]{64}$/.test(value.token)
	)
		throw new Error("Unrecognized Joi web descriptor; refusing to take over an unknown service");
	return value as WebDescriptor;
}

/** Publish the server's complete descriptor atomically after it starts listening. */
export function publishDescriptor(root: string, instanceId: string, port: number): WebDescriptor {
	const descriptor: WebDescriptor = {
		protocol: "joi-web-v1",
		version: VERSION,
		rootId: rootIdentity(root),
		instanceId,
		port,
		pid: process.pid,
		token: randomBytes(32).toString("hex"),
	};
	const temporary = join(serviceDirectory(root), `${instanceId}.json`);
	writeFileSync(temporary, JSON.stringify(descriptor), { mode: 0o600, flag: "wx" });
	renameSync(temporary, descriptorPath(root));
	return descriptor;
}

async function probe(descriptor: WebDescriptor): Promise<boolean> {
	let response: Response;
	try {
		response = await fetch(`http://127.0.0.1:${descriptor.port}/api/identity`, {
			headers: { Authorization: `Bearer ${descriptor.token}`, Connection: "close" },
			signal: AbortSignal.timeout(1000),
			redirect: "error",
		});
	} catch (error) {
		// Only a refused connection proves a stale endpoint. Timeouts leave ownership uncertain.
		const cause = typeof error === "object" && error !== null && "cause" in error ? error.cause : undefined;
		if (typeof cause === "object" && cause !== null && "code" in cause && cause.code === "ECONNREFUSED") return false;
		throw new Error("Joi web endpoint did not answer; ownership could not be verified");
	}
	if (!response.ok) throw new Error("Joi web identity rejected; refusing to take over an unknown service");
	const identity: unknown = await response.json();
	if (
		typeof identity !== "object" ||
		identity === null ||
		!("protocol" in identity) ||
		identity.protocol !== descriptor.protocol ||
		!("instanceId" in identity) ||
		identity.instanceId !== descriptor.instanceId ||
		!("rootId" in identity) ||
		identity.rootId !== descriptor.rootId ||
		!("version" in identity) ||
		identity.version !== descriptor.version
	)
		throw new Error("Joi web identity mismatch; refusing to take over an unknown service");
	return true;
}

/** Inspect and authenticate an existing service without starting or killing a process. */
export async function inspectWeb(root: string): Promise<WebDescriptor | undefined> {
	const descriptor = readDescriptor(root);
	return descriptor && (await probe(descriptor)) ? descriptor : undefined;
}

async function lifecycleLock(root: string): Promise<() => Promise<void>> {
	const directory = serviceDirectory(root);
	mkdirSync(directory, { recursive: true, mode: 0o700 });
	return lockfile.lock(directory, {
		stale: 10000,
		update: 2000,
		retries: { retries: 60, minTimeout: 200, maxTimeout: 200, factor: 1 },
	});
}

/** Start or reuse a verified background instance with bounded startup and serialized first launch. */
export async function ensureWeb(root: string): Promise<WebDescriptor> {
	const release = await lifecycleLock(root);
	try {
		const existing = await inspectWeb(root);
		if (existing) return existing;
		const instanceId = randomUUID();
		// Leave the SDK host's --eval, --test and loader arguments in the host process.
		const args = isJoiSdk ? [] : process.execArgv;
		const child = spawn(process.execPath, [...args, getJoiServerPath(), root, instanceId], {
			cwd: root,
			detached: true,
			windowsHide: true,
			stdio: "ignore",
		});
		let launchError: Error | undefined;
		child.on("error", (error) => {
			launchError = error;
		});
		child.unref();
		const deadline = Date.now() + 10000;
		while (Date.now() < deadline) {
			if (launchError) throw launchError;
			const descriptor = readDescriptor(root);
			if (descriptor?.instanceId === instanceId && (await probe(descriptor))) return descriptor;
			if (child.exitCode !== null) throw new Error(`Joi web process exited during startup (${child.exitCode})`);
			await delay(50);
		}
		throw new Error("Joi web startup timed out");
	} finally {
		await release();
	}
}

/** Stop only the instance whose complete identity and capability were just verified. */
export async function stopWeb(root: string): Promise<boolean> {
	const release = await lifecycleLock(root);
	try {
		const descriptor = await inspectWeb(root);
		if (!descriptor) return false;
		const response = await fetch(`http://127.0.0.1:${descriptor.port}/api/stop`, {
			method: "POST",
			headers: { Authorization: `Bearer ${descriptor.token}` },
			signal: AbortSignal.timeout(1000),
		});
		if (!response.ok) throw new Error("Joi web stop was rejected");
		for (let attempt = 0; attempt < 40; attempt++) {
			if (!(await probe(descriptor))) {
				if (readDescriptor(root)?.instanceId === descriptor.instanceId) rmSync(descriptorPath(root));
				return true;
			}
			await delay(50);
		}
		throw new Error("Joi web did not stop within the deadline");
	} finally {
		await release();
	}
}
