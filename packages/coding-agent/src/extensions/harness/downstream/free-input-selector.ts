// Select dialog whose last entry is typed in place, so free input needs no second dialog.
import { Container, type Focusable, getKeybindings, Input, Spacer, Text, type TUI } from "@earendil-works/pi-tui";
import { CountdownTimer } from "../../../modes/interactive/components/countdown-timer.ts";
import { DynamicBorder } from "../../../modes/interactive/components/dynamic-border.ts";
import { keyHint, rawKeyHint } from "../../../modes/interactive/components/keybinding-hints.ts";
import { theme } from "../../../modes/interactive/theme/theme.ts";

export interface FreeInputSelectorOptions {
	tui?: TUI;
	timeout?: number;
	onToggleToolsExpanded?: () => void;
}

/**
 * A selector whose last option is an inline text input: moving onto that row focuses the input, and Enter
 * submits what it holds. Enter on the input row with blank text submits nothing, so reaching the row never
 * answers by accident; Escape still cancels the whole dialog.
 */
export class FreeInputSelectorComponent extends Container implements Focusable {
	private readonly options: string[];
	private readonly onSelectCallback: (option: string) => void;
	private readonly onCancelCallback: () => void;
	private readonly onToggleToolsExpanded: (() => void) | undefined;
	private readonly input: Input;
	private readonly listContainer: Container;
	private readonly titleText: Text;
	private readonly hintText: Text;
	private readonly baseTitle: string;
	private readonly countdown: CountdownTimer | undefined;
	private selectedIndex = 0;
	private isFocused = false;

	constructor(
		title: string,
		options: string[],
		onSelect: (option: string) => void,
		onCancel: () => void,
		opts?: FreeInputSelectorOptions,
	) {
		super();

		this.options = options;
		this.onSelectCallback = onSelect;
		this.onCancelCallback = onCancel;
		this.onToggleToolsExpanded = opts?.onToggleToolsExpanded;
		this.baseTitle = title;

		this.addChild(new DynamicBorder());
		this.addChild(new Spacer(1));

		this.titleText = new Text(theme.fg("accent", theme.bold(title)), 1, 0);
		this.addChild(this.titleText);
		this.addChild(new Spacer(1));

		if (opts?.timeout && opts.timeout > 0 && opts.tui) {
			this.countdown = new CountdownTimer(
				opts.timeout,
				opts.tui,
				(s) => this.titleText.setText(theme.fg("accent", theme.bold(`${this.baseTitle} (${s}s)`))),
				() => this.onCancelCallback(),
			);
		}

		this.input = new Input({ prompt: "    ", placeholder: "输入后回车提交" });
		this.listContainer = new Container();
		this.addChild(this.listContainer);
		this.addChild(new Spacer(1));
		this.hintText = new Text("", 1, 0);
		this.addChild(this.hintText);
		this.addChild(new Spacer(1));
		this.addChild(new DynamicBorder());

		this.updateList();
	}

	get focused(): boolean {
		return this.isFocused;
	}

	set focused(value: boolean) {
		this.isFocused = value;
		this.input.focused = value && this.onInputRow();
	}

	private onInputRow(): boolean {
		return this.selectedIndex === this.options.length - 1;
	}

	private updateList(): void {
		this.listContainer.clear();

		const maxVisible = 10;
		// Center the window on the selection, then clamp it to the list boundaries.
		const startIndex = Math.max(
			0,
			Math.min(this.selectedIndex - Math.floor(maxVisible / 2), this.options.length - maxVisible),
		);
		const endIndex = Math.min(startIndex + maxVisible, this.options.length);

		for (let i = startIndex; i < endIndex; i++) {
			const isSelected = i === this.selectedIndex;
			const text = isSelected
				? theme.fg("accent", "→ ") + theme.fg("accent", this.options[i])
				: `  ${theme.fg("text", this.options[i])}`;
			this.listContainer.addChild(new Text(text, 1, 0));
			if (isSelected && this.onInputRow()) this.listContainer.addChild(this.input);
		}

		if (startIndex > 0 || endIndex < this.options.length) {
			const scrollInfo = theme.fg("muted", `  (${this.selectedIndex + 1}/${this.options.length})`);
			this.listContainer.addChild(new Text(scrollInfo, 0, 0));
		}

		const onInput = this.onInputRow();
		this.input.focused = this.isFocused && onInput;
		this.hintText.setText(
			rawKeyHint("↑↓", "navigate") +
				"  " +
				keyHint("tui.select.confirm", onInput ? "submit" : "select") +
				"  " +
				keyHint("tui.select.cancel", "cancel"),
		);
	}

	handleInput(keyData: string): void {
		const kb = getKeybindings();
		// On the input row every printable key is text, so the single-letter navigation keys stay off.
		const onInput = this.onInputRow();
		if (kb.matches(keyData, "app.tools.expand")) {
			this.onToggleToolsExpanded?.();
		} else if (kb.matches(keyData, "tui.select.cancel")) {
			this.onCancelCallback();
		} else if (kb.matches(keyData, "tui.select.up") || (!onInput && keyData === "k")) {
			this.selectedIndex = Math.max(0, this.selectedIndex - 1);
			this.updateList();
		} else if (kb.matches(keyData, "tui.select.down") || (!onInput && keyData === "j")) {
			this.selectedIndex = Math.min(this.options.length - 1, this.selectedIndex + 1);
			this.updateList();
		} else if (kb.matches(keyData, "tui.select.confirm") || keyData === "\n") {
			if (!onInput) {
				const selected = this.options[this.selectedIndex];
				if (selected) this.onSelectCallback(selected);
			} else if (this.input.getValue().trim()) {
				this.onSelectCallback(this.input.getValue());
			}
		} else if (onInput) {
			this.input.handleInput(keyData);
		}
	}

	dispose(): void {
		this.countdown?.dispose();
	}
}
