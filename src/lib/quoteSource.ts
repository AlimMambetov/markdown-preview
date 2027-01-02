import { visit } from "unist-util-visit";
import type { Root, Blockquote, Paragraph } from "mdast";
import type { Plugin } from "unified";
import type { Root as HastRoot, Element } from "hast";

const QUOTE_SOURCE_RE = /^(--|—|–)\s*/;

function firstText(node: Paragraph): { node: any; index: number } | null {
	for (let i = 0; i < node.children.length; i++) {
		const c = node.children[i];
		if (c.type === "text") return { node: c, index: i };
		if (c.type === "link" || c.type === "strong" || c.type === "emphasis") {
			continue;
		}
		break;
	}
	return null;
}

export const remarkQuoteSource: Plugin<[], Root> = () => {
	return (tree) => {
		visit(tree, "blockquote", (node: Blockquote) => {
			if (node.children.length === 0) return;
			const last = node.children[node.children.length - 1];
			if (!last || last.type !== "paragraph") return;

			const ft = firstText(last);
			if (!ft) return;
			if (!QUOTE_SOURCE_RE.test(ft.node.value)) return;

			ft.node.value = ft.node.value.replace(QUOTE_SOURCE_RE, "");
			if (!ft.node.value) {
				last.children.splice(ft.index, 1);
			}

			(last as any).data = {
				...((last as any).data ?? {}),
				hProperties: {
					...(((last as any).data?.hProperties) ?? {}),
					className: ["note__quote-source"],
				},
			};
		});
	};
};

export const rehypeQuoteSource: Plugin<[], HastRoot> = () => {
	return (tree) => {
		visit(tree, "element", (node: Element, index, parent) => {
			if (node.tagName !== "p") return;
			const cls = node.properties?.className;
			if (!Array.isArray(cls) || !cls.includes("note__quote-source")) return;
			node.tagName = "footer";
			if (index !== undefined && parent) {
				parent.children[index] = node;
			}
		});
	};
};