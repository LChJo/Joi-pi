// How a subagent child process is started: the running entry point when it is a real script, the executable itself for a compiled binary, or `pi` from PATH.
import { basename } from "node:path";

/** The facts about the running process that decide how a child is started. */
export interface PiEntry {
	/** The running entry point, `process.argv[1]`. */
	script?: string;
	/**
	 * Whether the file system reports the entry point as present. Bun resolves its virtual paths, so
	 * the embedded entry of a Bun-compiled binary is present as well.
	 */
	scriptExists: boolean;
	/** The running executable, `process.execPath`. */
	executable: string;
}

export interface PiInvocation {
	command: string;
	args: string[];
}

/**
 * Resolve the command that runs a subagent child. A Bun-compiled binary reports its embedded entry as
 * `script` ("/$bunfs/root/..." on POSIX, "<drive>:/~BUN/root/..." on Windows) and reports it as
 * present, so such a path is never re-executed as a script: the binary itself, or `pi` from PATH under
 * a generic runtime, runs instead.
 */
export function resolvePiInvocation(args: string[], entry: PiEntry): PiInvocation {
	const { script, scriptExists, executable } = entry;
	const isBunVirtualScript =
		script !== undefined && (script.startsWith("/$bunfs/root/") || /^[A-Za-z]:[\\/]~BUN[\\/]root[\\/]/.test(script));
	if (script && !isBunVirtualScript && scriptExists) {
		return { command: executable, args: [script, ...args] };
	}

	const execName = basename(executable).toLowerCase();
	const isGenericRuntime = /^(node|bun)(\.exe)?$/.test(execName);
	if (!isGenericRuntime) {
		return { command: executable, args };
	}

	return { command: "pi", args };
}
