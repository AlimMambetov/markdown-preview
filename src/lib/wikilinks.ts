import { visit } from "unist-util-visit";
import type { Root, Text, Link, PhrasingContent } from "mdast";
import type { Plugin } from "unified";
import { Lock } from "lucide-static";

export type WikiLinksOptions = {
	existing: Set<string>;
	passwordSlugs: Set<string>;
};

const WIKI_RE = /(?<!!)\[\[([^\]]+)\]\]/g;

const LOCK_SVG = Lock.replace(
	"<svg",
	'<svg class="wikilink__lock" width="12" height="12"'
);

type Parsed = {
	target: string;
	alias?: string;
	anchor?: string;
};

function parseWikiLink(raw: string): Parsed {
	const [targetPart, ...aliasParts] = raw.split("|");
	const alias = aliasParts.length > 0 ? aliasParts.join("|").trim() : undefined;

	const [target, ...anchorParts] = targetPart.split("#");
	const anchor =
		anchorParts.length > 0 ? anchorParts.join("#").trim() : undefined;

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
	const { existing, passwordSlugs } = options;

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
				const isPassword = passwordSlugs.has(targetSlug);

				const href =
					"/" + targetSlug + (anchor ? "#" + slugifyHeading(anchor) : "");

				const linkChildren: PhrasingContent[] = [];

				if (isPassword) {
					linkChildren.push({
						type: "html",
						value: LOCK_SVG,
					} as any);
				}

				linkChildren.push({
					type: "text",
					value: alias ?? target,
				});

				const classes = exists
					? isPassword
						? ["wikilink", "wikilink--password"]
						: ["wikilink"]
					: ["wikilink", "wikilink--missing"];

				const linkNode: Link = {
					type: "link",
					url: href,
					children: linkChildren,
					data: {
						hProperties: {
							className: classes,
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