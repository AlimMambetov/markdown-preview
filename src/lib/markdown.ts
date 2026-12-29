import path from "path";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeStringify from "rehype-stringify";
import { remarkWikiLinks } from "./wikilinks";
import { remarkAssets, buildAssetIndex } from "./assets";
import { remarkCallouts } from "./callouts";
import { getTree } from "./tree";
import { proxifyGithubRelease } from "./external";

function buildExistingSet(): {
	existing: Set<string>;
	passwordSlugs: Set<string>;
} {
	const existing = new Set<string>();
	const passwordSlugs = new Set<string>();

	function collect(nodes: ReturnType<typeof getTree>) {
		for (const n of nodes) {
			if (n.type === "file") {
				if (!n.locked) {
					existing.add(n.slug);
					if (n.password) passwordSlugs.add(n.slug);
				}
			} else {
				collect(n.children);
			}
		}
	}

	collect(getTree());
	return { existing, passwordSlugs };
}

const VIDEO_EXT = new Set([".mp4", ".webm", ".ogg", ".mov", ".m4v"]);
const AUDIO_EXT = new Set([".mp3", ".wav", ".ogg", ".m4a", ".flac", ".aac"]);
const PDF_EXT = new Set([".pdf"]);

function kindByExt(ext: string): "image" | "video" | "audio" | "pdf" {
	if (VIDEO_EXT.has(ext)) return "video";
	if (AUDIO_EXT.has(ext)) return "audio";
	if (PDF_EXT.has(ext)) return "pdf";
	return "image";
}

function preprocessExternalEmbeds(md: string): string {
	return md.replace(/!\[\[(https?:\/\/[^\]]+)\]\]/g, (_, rawUrl: string) => {
		const url = rawUrl.trim();
		let ext = "";
		try {
			ext = path.extname(new URL(url).pathname).toLowerCase();
		} catch {
			// ignore
		}

		const kind = kindByExt(ext);
		const src = proxifyGithubRelease(url);

		if (kind === "video") {
			return `<video controls preload="metadata" src="${src}"></video>`;
		}
		if (kind === "audio") {
			return `<audio controls preload="metadata" src="${src}"></audio>`;
		}
		if (kind === "pdf") {
			return `<iframe class="pdf-embed" src="${src}" loading="lazy"></iframe>`;
		}
		return `<img src="${src}" alt="" />`;
	});
}

function preprocessEmptyLines(md: string): string {
	return md.replace(/\n{2,}/g, (m) => "<br>".repeat(m.length - 1));
}

export async function renderMarkdown(
	md: string,
	currentSlug?: string,
	password?: string
): Promise<string> {
	const { existing, passwordSlugs } = buildExistingSet();
	const index = buildAssetIndex();

	const preprocessed = preprocessEmptyLines(
		preprocessExternalEmbeds(md)
	);

	const file = await unified()
		.use(remarkParse)
		.use(remarkBreaks)
		.use(remarkAssets, { index, currentSlug, password })
		.use(remarkGfm)
		.use(remarkWikiLinks, { existing, passwordSlugs })
		.use(remarkCallouts)
		.use(remarkRehype, { allowDangerousHtml: true })
		.use(rehypeRaw)
		.use(rehypeHighlight, { detect: true, ignoreMissing: true })
		.use(rehypeSlug)
		.use(rehypeAutolinkHeadings, {
			behavior: "append",
			properties: { className: ["heading-anchor"] },
		})
		.use(rehypeStringify, { allowDangerousHtml: true })
		.process(preprocessed);

	return String(file);
}