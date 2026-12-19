import { visit } from "unist-util-visit";
import type { Root, Text, Link, PhrasingContent } from "mdast";
import type { Plugin } from "unified";

export type WikiLinksOptions = {
	existing: Set<string>;
};

// negative lookbehind: не матчим ![[...]]
const WIKI_RE = /(?<!!)\[\[([^\]]+)\]\]/g;

type Parsed = {
	target: string;
	alias?: string;
	anchor?: string;
};

function parseWikiLink(raw: string): Parsed {
	const [targetPart, ...aliasParts] = raw.split("|");
	const alias = aliasParts.length > 0 ? aliasParts.join("|").trim() : undefined;

	const [target, ...anchorParts] = targetPart.split("#");
	const anchor = anchorParts.length > 0 ? anchorParts.join("#").trim() : undefined;

	return { target: target.trim(), alias, anchor };
}

function slugifyHeading(text: string): string {
	return text
		.toLowerCase()
		.trim()
		.replace(/[^\p{L}\p{N}\s-]/gu, "")
		.replace(/\s+/g, "-");
}

export const remarkWikiLinks: Plugin<[WikiLinksOptions], Root> = (options) => {
	const { existing } = options;

	return (tree) => {
		visit(tree, "text", (node: Text, index, parent) => {
			if (!parent || index === undefined) return;

			const text = node.value;
			if (!text.includes("[[")) return;

			const children: PhrasingContent[] = [];
			let lastIndex = 0;
			let match: RegExpExecArray | null;

			WIKI_RE.lastIndex = 0;

			while ((match = WIKI_RE.exec(text)) !== null) {
				const [full, inner] = match;
				const start = match.index;

				if (start > lastIndex) {
					children.push({ type: "text", value: text.slice(lastIndex, start) });
				}

				const { target, alias, anchor } = parseWikiLink(inner);

				const targetSlug = target.replace(/\.md$/, "");
				const exists = existing.has(targetSlug);

				const href =
					"/" + targetSlug + (anchor ? "#" + slugifyHeading(anchor) : "");

				const linkNode: Link = {
					type: "link",
					url: href,
					children: [
						{
							type: "text",
							value: alias ?? target,
						},
					],
					data: {
						hProperties: {
							className: exists
								? ["wikilink"]
								: ["wikilink", "wikilink--missing"],
						},
					},
				};

				children.push(linkNode);
				lastIndex = start + full.length;
			}

			if (lastIndex < text.length) {
				children.push({ type: "text", value: text.slice(lastIndex) });
			}

			parent.children.splice(index, 1, ...children);
			return index + children.length;
		});
	};
};