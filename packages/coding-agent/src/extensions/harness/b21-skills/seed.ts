// Single-root seed publication following the pinned L3 seedSkills rule: existing roots, including empty ones, are user content and never merged or upgraded.
import { randomUUID } from "node:crypto";
import type { Stats } from "node:fs";
import { lstat, mkdir, readdir, readFile, realpath, rm, rmdir, symlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";

export type SeedOutcome = "created" | "already-present";

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** Publish the bundled seed once; any existing target entry is preserved byte for byte. */
export async function seedBuiltinSkills(seedRoot: string, targetRoot: string): Promise<SeedOutcome> {
	const target = path.resolve(targetRoot);
	if (await exists(target)) return "already-present";
	const parent = path.dirname(target);
	await mkdir(parent, { recursive: true });
	const lock = path.join(parent, `.${path.basename(target)}.seed-lock`);
	const token = randomUUID();
	const entity = path.join(parent, `.${path.basename(target)}-library-${token}`);
	let identity: { dev: number; ino: number } | undefined;
	let published = false;
	let locked = false;
	for (let attempt = 0; attempt < 200; attempt++) {
		if (await exists(target)) return "already-present";
		try {
			await mkdir(lock);
			locked = true;
			try {
				await writeFile(
					path.join(lock, "owner.json"),
					JSON.stringify({ version: 1, token, pid: process.pid, target }),
					{ flag: "wx" },
				);
			} catch (error) {
				locked = false;
				await rmdir(lock).catch(() => {});
				throw error;
			}
			break;
		} catch (error) {
			if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
			try {
				if ((await lstat(lock)).isSymbolicLink())
					throw new Error("The skill seed lock path is an unexpected symbolic link (BUSY)");
				// The lock owner file is written by another process: a wire boundary.
				const owner: unknown = JSON.parse(await readFile(path.join(lock, "owner.json"), "utf8"));
				if (
					record(owner) &&
					owner.version === 1 &&
					owner.target === target &&
					typeof owner.token === "string" &&
					Number.isInteger(owner.pid) &&
					(owner.pid as number) > 0 &&
					!alive(owner.pid as number)
				)
					await unlock(lock, owner.token);
			} catch (lockError) {
				if (lockError instanceof Error && lockError.message.includes("BUSY")) throw lockError;
			}
			await delay(25);
		}
	}
	if (!locked)
		throw new Error("Another process is still publishing this skill seed, or its lock could not be verified (BUSY)");
	try {
		if (await exists(target)) return "already-present";
		const base = await realpath(seedRoot);
		const actualTarget = path.join(await realpath(parent), path.basename(target));
		if (inside(base, actualTarget) || inside(actualTarget, base))
			throw new Error("Seed source and target directories must not overlap");
		await mkdir(entity);
		const metadata = await lstat(entity);
		identity = { dev: metadata.dev, ino: metadata.ino };
		await copy(base, base, entity);
		if (await exists(target)) return "already-present";
		// Exclusive link creation installs the logical entry without replacing a concurrent empty directory on POSIX.
		try {
			await symlink(
				process.platform === "win32" ? path.resolve(entity) : path.basename(entity),
				target,
				process.platform === "win32" ? "junction" : "dir",
			);
			published = true;
		} catch (error) {
			if (await exists(target)) return "already-present";
			throw error;
		}
		return "created";
	} finally {
		try {
			if (!published && identity) await discardUnpublishedEntity(entity, target, identity);
		} finally {
			await unlock(lock, token);
		}
	}
}

async function copy(base: string, dir: string, destination: string): Promise<void> {
	for (const entry of (await readdir(dir, { withFileTypes: true })).sort((a, b) => compare(a.name, b.name))) {
		const source = path.join(dir, entry.name);
		const output = path.join(destination, entry.name);
		if (entry.isSymbolicLink())
			throw new Error("The bundled skill seed must contain regular files and directories only");
		if (!inside(base, await realpath(source)))
			throw new Error("A bundled skill seed path resolves outside its source boundary");
		if (entry.isDirectory()) {
			await mkdir(output);
			await copy(base, source, output);
		} else if (entry.isFile()) await writeFile(output, await readFile(source), { flag: "wx" });
		else throw new Error("The bundled skill seed contains an unsupported file type");
	}
}

/** Remove only the exact private directory this invocation created, never a referenced or competing tree. */
async function discardUnpublishedEntity(
	entity: string,
	target: string,
	identity: { dev: number; ino: number },
): Promise<void> {
	let current: Stats;
	try {
		current = await lstat(entity);
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
		throw error;
	}
	if (
		!current.isDirectory() ||
		current.isSymbolicLink() ||
		current.dev !== identity.dev ||
		current.ino !== identity.ino
	)
		return;
	try {
		const actualTarget = await realpath(target);
		const actualEntity = await realpath(entity);
		if (inside(actualEntity, actualTarget) || inside(actualTarget, actualEntity)) return;
	} catch {
		// An existing but unresolved entry may still refer into this entity; preserve it.
		if (await exists(target)) return;
	}
	await rm(entity, { recursive: true, force: true });
}

async function unlock(lock: string, token: string): Promise<void> {
	try {
		const owner: unknown = JSON.parse(await readFile(path.join(lock, "owner.json"), "utf8"));
		if (!record(owner) || owner.token !== token) return;
		const contents = await readdir(lock);
		if (contents.length !== 1 || contents[0] !== "owner.json") return;
		await rm(path.join(lock, "owner.json"));
		await rmdir(lock);
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
	}
}

async function exists(file: string): Promise<boolean> {
	try {
		await lstat(file);
		return true;
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
		throw error;
	}
}

function alive(pid: number): boolean {
	try {
		process.kill(pid, 0);
		return true;
	} catch (error) {
		return (error as NodeJS.ErrnoException).code !== "ESRCH";
	}
}

function inside(root: string, file: string): boolean {
	const local = path.relative(root, file);
	return !path.isAbsolute(local) && local !== ".." && !local.startsWith(`..${path.sep}`);
}

function record(value: unknown): value is Record<string, unknown> {
	return value !== null && typeof value === "object" && !Array.isArray(value);
}
