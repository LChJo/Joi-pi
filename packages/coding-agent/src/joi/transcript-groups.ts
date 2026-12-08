// Joi projects consecutive quiet tool calls onto a compact, independently expandable transcript group.
import {
	type Component,
	Container,
	MouseRegion,
	Spacer,
	type TuiMouseEvent,
	truncateToWidth,
	visibleWidth,
} from "@earendil-works/pi-tui";
import { AssistantMessageComponent } from "../modes/interactive/components/assistant-message.ts";
import { ToolExecutionComponent } from "../modes/interactive/components/tool-execution.ts";
import { theme } from "../modes/interactive/theme/theme.ts";
import { callSummary, isQuietToolRenderer } from "./transcript.ts";

/** Keep the logical chat children flat so live updates, history replay and existing settings still reach them. */
export class JoiTranscriptContainer extends Container {
	private readonly view = new Container();
	private groups = new WeakMap<ToolExecutionComponent, ToolGroup>();
	private groupsExpanded = false;

	setGroupsExpanded(expanded: boolean): void {
		this.groupsExpanded = expanded;
		this.groups = new WeakMap();
	}

	override clear(): void {
		super.clear();
		this.view.clear();
		this.groups = new WeakMap();
	}

	override render(width: number): readonly string[] {
		const projected: Component[] = [];
		let run: ToolExecutionComponent[] = [];
		const flush = () => {
			const first = run[0];
			if (!first) return;
			let group = this.groups.get(first);
			if (!group) {
				group = new ToolGroup(this.groupsExpanded);
				this.groups.set(first, group);
			}
			group.setMembers(run);
			projected.push(group);
			run = [];
		};
		for (let i = 0; i < this.children.length; i++) {
			const child = this.children[i]!;
			if (
				child instanceof AssistantMessageComponent &&
				child.isHiddenToolPrelude() &&
				isGroupable(this.children[i + 1])
			) {
				continue;
			}
			if (isGroupable(child)) {
				run.push(child);
			} else {
				flush();
				projected.push(child);
			}
		}
		flush();
		this.view.children = projected;
		return this.view.render(width);
	}

	override handleMouse(event: TuiMouseEvent): ReturnType<Container["handleMouse"]> {
		return this.view.handleMouse(event);
	}
}

function isGroupable(component: Component | undefined): component is ToolExecutionComponent {
	if (!(component instanceof ToolExecutionComponent)) return false;
	const info = component.getTranscriptInfo();
	return isQuietToolRenderer(info.renderers) && !info.hasImages;
}

class ToolGroup extends Container {
	private members: ToolExecutionComponent[] = [];
	private readonly rows = new WeakMap<ToolExecutionComponent, GroupRow>();
	private readonly heading: MouseRegion;
	private readonly spacer = new Spacer(1);
	private expanded: boolean;

	constructor(expanded: boolean) {
		super();
		this.expanded = expanded;
		this.heading = new MouseRegion(
			{
				render: (width) => [this.renderHeader(width)],
				invalidate: () => {},
			},
			(event) => {
				if (event.type !== "click" || event.button !== "left") return undefined;
				this.expanded = !this.expanded;
				return { handled: true };
			},
		);
	}

	setMembers(members: ToolExecutionComponent[]): void {
		this.members = members;
	}

	override render(width: number): readonly string[] {
		this.children = [this.spacer, this.heading];
		if (this.expanded) {
			for (const member of this.members) {
				let row = this.rows.get(member);
				if (!row) {
					row = new GroupRow(member);
					this.rows.set(member, row);
				}
				this.children.push(row);
			}
		}
		return super.render(width);
	}

	private renderHeader(width: number): string {
		const last = this.members[this.members.length - 1]!.getTranscriptInfo();
		let pending = 0;
		let failed = 0;
		for (const member of this.members) {
			const info = member.getTranscriptInfo();
			if (info.pending) pending++;
			else if (info.error) failed++;
		}
		const count = this.members.length;
		const pad = Math.min(last.outputPad, Math.max(0, width - 1));
		const available = Math.max(1, width - pad);
		const label = theme.fg(
			"accent",
			theme.bold(`${this.expanded ? "▾" : "▸"} ${count} tool ${count === 1 ? "call" : "calls"}`),
		);
		const summary = callSummary(last.name, last.args);
		const latest = theme.fg("muted", ` · ${last.name}${summary ? ` ${summary}` : ""}`);
		const status =
			(failed ? theme.fg("error", ` · ${failed} failed`) : "") +
			(pending ? theme.fg("warning", ` · ${pending} running`) : "") +
			(!failed && !pending ? theme.fg("success", " · ✓") : "");
		const statusWidth = visibleWidth(status);
		const text =
			statusWidth >= available
				? truncateToWidth(status.trimStart(), available, "…")
				: truncateToWidth(label + latest, available - statusWidth, "…") + status;
		return " ".repeat(pad) + text;
	}
}

/** Remove only the native tool row's leading spacer; delegate its individual details and mouse handling. */
class GroupRow implements Component {
	private readonly member: ToolExecutionComponent;
	private skipped = 0;

	constructor(member: ToolExecutionComponent) {
		this.member = member;
	}

	render(width: number): readonly string[] {
		const lines = this.member.render(width);
		this.skipped = lines[0] === "" ? 1 : 0;
		return this.skipped ? lines.slice(1) : lines;
	}

	handleMouse(event: TuiMouseEvent): ReturnType<ToolExecutionComponent["handleMouse"]> {
		return this.member.handleMouse({ ...event, y: event.y + this.skipped, height: event.height + this.skipped });
	}

	invalidate(): void {
		this.member.invalidate();
	}
}
