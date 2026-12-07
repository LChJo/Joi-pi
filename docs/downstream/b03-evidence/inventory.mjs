// Export the exact current downstream inventory for review; this does not authorize paths.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
const base = "baseline/v1.7.0";
const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const changes = new Map();
const fields = git("diff", "--name-status", "--no-renames", "-z", base).split("\0");
for (let i = 0; i < fields.length - 1; i += 2) changes.set(fields[i + 1], fields[i]);
for (const path of git("ls-files", "--others", "--exclude-standard", "-z").split("\0").filter(Boolean)) changes.set(path, "A");
const entries = [...changes].sort(([a], [b]) => a.localeCompare(b)).map(([path, type], index) => {
	let ticket = "B-03";
	if (/b02|plan-b-build|build.mjs|smoke.mjs/.test(path)) ticket = "B-02";
	else if (/b04|l3-baseline|tools\/l3/.test(path)) ticket = "B-04";
	else if (/baseline|branching|original-root/.test(path)) ticket = "B-01";
	const exception = path.startsWith("docs/plan-b-") || path.startsWith("tools/l3/");
	return {
		id: `PATCH-${String(index + 1).padStart(3, "0")}`, ticket, path, type,
		reason: ticket === "B-01" ? "固定真实官方源码基线及取源审计" : ticket === "B-02" ? "下游构建、安装、启动与未闭环检查证据" : ticket === "B-04" ? "L3 固定源与隔离环境及执行证据" : "B-03 门禁、票据与缺口审计及逐文件自证",
		status: "delivered-not-DONE",
		test: ticket === "B-04" ? "docs/downstream/b04-report.md" : ticket === "B-02" ? "docs/downstream/b02-closure.md" : ticket === "B-01" ? "docs/downstream/baseline.md" : "docs/downstream/b03-evidence/tests.txt; npm run check:patch-ledger",
		removal: "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
		upstream: "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
		authorization: exception ? "docs/downstream/b03-exception.md" : path === "package.json" || path === ".github/workflows/downstream-ci.yml" ? "本任务明确批准 CI 及最小 npm script" : "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）",
	};
});
writeFileSync("docs/downstream/patch-ledger.md", `# Plan B patch ledger\n\n逐文件账本；type=A/M/D 对应相对固定基线的净变更。包含未提交与未忽略文件。\n状态 delivered-not-DONE 不表示 ticket 验收通过。ledger 不是路径授权来源。\n维护及模板见 [B-03 流程](b03-report.md)。唯一 JSON 块为机器输入；禁止通配路径。\n\n\`\`\`json\n${JSON.stringify(entries, null, 2)}\n\`\`\`\n`);
console.log(`Exported ${entries.length} entries; review required`);
