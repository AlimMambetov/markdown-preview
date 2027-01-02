import { visit } from "unist-util-visit";
import type { Root, Blockquote, RootContent } from "mdast";
import type { Plugin } from "unified";
import {
	StickyNote,
	Info,
	Lightbulb,
	CheckCircle2,
	HelpCircle,
	AlertTriangle,
	XCircle,
	OctagonAlert,
	Bug,
	Pin,
	Quote,
	FileText,
	ListChecks,
	CircleHelp,
	CircleAlert,
	ChevronRight,
} from "lucide-static";

const CALLOUT_RE = /^\[!([a-zA-Z]+)\]([+-]?)\s*([^\n]*)/;

const ICON_SVG: Record<string, string> = {
	note: StickyNote,
	info: Info,
	tip: Lightbulb,
	success: CheckCircle2,
	question: HelpCircle,
	warning: AlertTriangle,
	failure: XCircle,
	danger: OctagonAlert,
	bug: Bug,
	example: Pin,
	quote: Quote,
	abstract: FileText,
	todo: ListChecks,
	faq: CircleHelp,
	important: CircleAlert,
};

const DEFAULT_TITLES: Record<string, string> = {
	note: "Заметка",
	info: "Информация",
	tip: "Совет",
	success: "Успех",
	question: "Вопрос",
	warning: "Предупреждение",
	failure: "Ошибка",
	danger: "Опасность",
	bug: "Баг",
	example: "Пример",
	quote: "Цитата",
	abstract: "Аннотация",
	todo: "Задача",
	faq: "FAQ",
	important: "Важно",
};

function isCalloutType(t: string): boolean {
	return t in ICON_SVG;
}

function escapeHtml(s: string): string {
	return s
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}

function svgIcon(name: string): string {
	const svg = ICON_SVG[name] ?? Info;
	return svg.replace("<svg", '<svg class="callout__icon-svg"');
}

function svgChevron(): string {
	return ChevronRight.replace("<svg", '<svg class="callout__chevron"');
}

function firstParagraphText(node: Blockquote): string | null {
	const first = node.children[0];
	if (!first || first.type !== "paragraph") return null;
	let text = "";
	for (const c of first.children) {
		if (c.type === "text") text += c.value;
		else break;
	}
	return text;
}

function isBlankText(c: any): boolean {
	return c?.type === "text" && !c.value.replace(/\s+/g, "").trim();
}

function isEmptyParagraph(node: any): boolean {
	if (!node || node.type !== "paragraph") return false;
	if (!node.children || node.children.length === 0) return true;
	return node.children.every(
		(c: any) =>
			isBlankText(c) ||
			c.type === "break" ||
			(c.type === "html" && /^(<br\s*\/?>|\s*)$/i.test(c.value))
	);
}

function stripLeadingBlanks(para: any) {
	if (!para?.children) return;
	while (para.children.length > 0) {
		const c = para.children[0];
		if (isBlankText(c) || c.type === "break") {
			para.children.shift();
			continue;
		}
		if (c.type === "html" && /^(<br\s*\/?>|\s*)$/i.test(c.value)) {
			para.children.shift();
			continue;
		}
		break;
	}
}

function isQuoteSource(node: any): boolean {
	const cls = node?.data?.hProperties?.className;
	return Array.isArray(cls) && cls.includes("note__quote-source");
}

export const remarkCallouts: Plugin<[], Root> = () => {
	return (tree) => {
		visit(tree, "blockquote", (node: Blockquote, index, parent) => {
			if (!parent || index === undefined) return;
			if (node.children.length === 0) return;

			const rawText = firstParagraphText(node);
			if (rawText === null) return;

			const match = rawText.match(CALLOUT_RE);
			if (!match) return;

			const rawType = match[1].toLowerCase();
			if (!isCalloutType(rawType)) return;

			const collapse = match[2];
			const customTitle = (match[3] ?? "").trim();

			const icon = svgIcon(rawType);
			const title = customTitle || DEFAULT_TITLES[rawType] || rawType;

			const firstPara = node.children[0] as any;
			const consumed = match[0].length;

			const firstText = firstPara.children[0];
			if (firstText && firstText.type === "text") {
				const rest = firstText.value.slice(consumed).replace(/^\s+/, "");
				if (rest) {
					firstPara.children[0] = { type: "text", value: rest };
				} else {
					firstPara.children.shift();
				}
			}

			stripLeadingBlanks(firstPara);

			const bodyChildren = [...node.children];
			if (firstPara.children.length === 0 || isEmptyParagraph(firstPara)) {
				bodyChildren.shift();
			}

			const cleanedBody = bodyChildren.filter(
				(c) => !isEmptyParagraph(c) || isQuoteSource(c)
			);

			const isDetails = collapse === "-" || collapse === "+";
			const openAttr = collapse === "+" ? " open" : "";

			const headerHtml = `<div class="callout callout--${rawType}">`;

			if (isDetails) {
				const htmlNodes: RootContent[] = [
					{
						type: "html",
						value:
							headerHtml +
							`<details class="callout__details"${openAttr}>` +
							`<summary class="callout__summary">` +
							`<span class="callout__chevron-wrap" aria-hidden="true">${svgChevron()}</span>` +
							`<span class="callout__icon" aria-hidden="true">${icon}</span>` +
							`<span class="callout__title">${escapeHtml(title)}</span>` +
							`</summary>` +
							`<div class="callout__body">`,
					} as any,
					...cleanedBody,
					{ type: "html", value: `</div></details></div>` } as any,
				];
				parent.children.splice(index, 1, ...htmlNodes);
				return index + htmlNodes.length;
			}

			const htmlNodes: RootContent[] = [
				{
					type: "html",
					value:
						headerHtml +
						`<div class="callout__header">` +
						`<span class="callout__icon" aria-hidden="true">${icon}</span>` +
						`<span class="callout__title">${escapeHtml(title)}</span>` +
						`</div>` +
						`<div class="callout__body">`,
				} as any,
				...cleanedBody,
				{ type: "html", value: `</div></div>` } as any,
			];

			parent.children.splice(index, 1, ...htmlNodes);
			return index + htmlNodes.length;
		});
	};
};