import path from "path";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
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

function extractDriveId(url: string): string | null {
	const m = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
	return m ? m[1] : null;
}

function driveVideoHtml(id: string): string {
	const driveUrl = `https://drive.google.com/file/d/${id}/view`;
	return `<div class="embed-drive-wrap"><video class="embed-drive-video" controls preload="metadata" src="/api/stream/${id}"></video><a class="embed-drive-open" href="${driveUrl}" target="_blank" rel="noopener noreferrer">Открыть в Google Drive</a></div>`;
}

function preprocessExternalEmbeds(md: string): string {
	return md.replace(/!\[\[(https?:\/\/[^\]]+)\]\]/g, (_, rawUrl: string) => {
		const url = rawUrl.trim();
		let ext = "";
		try {
			ext = path.extname(new URL(url).pathname).toLowerCase();
		} catch { }

		const driveId = extractDriveId(url);

		// Google Drive без расширения — видео через прокси /api/stream/ID
		if (driveId && !ext) {
			return driveVideoHtml(driveId);
		}

		const kind = kindByExt(ext);

		if (driveId && ext) {
			const src =
				kind === "image"
					? `https://lh3.googleusercontent.com/d/${driveId}`
					: kind === "pdf"
						? `https://drive.google.com/file/d/${driveId}/preview`
						: `https://drive.usercontent.google.com/download?id=${driveId}&export=download&confirm=t`;

			if (kind === "video") {
				return `<video controls preload="metadata" src="${src}"></video>`;
			}
			if (kind === "audio") {
				return `<audio controls preload="metadata" src="${src}"></audio>`;
			}
			if (kind === "pdf") {
				return `<iframe class="pdf-embed" src="${src}" loading="lazy"></iframe>`;
			}
			return `![](${src})`;
		}

		if (kind === "video") {
			return `<video controls preload="metadata" src="${url}"></video>`;
		}
		if (kind === "audio") {
			return `<audio controls preload="metadata" src="${url}"></audio>`;
		}
		if (kind === "pdf") {
			return `<iframe class="pdf-embed" src="${url}" loading="lazy"></iframe>`;
		}
		return `![](${url})`;
	});
}

export async function renderMarkdown(
	md: string,
	currentSlug?: string,
	password?: string
): Promise<string> {
	const { existing, passwordSlugs } = buildExistingSet();
	const index = buildAssetIndex();

	const preprocessed = preprocessExternalEmbeds(md);

	const file = await unified()
		.use(remarkParse)
		.use(remarkAssets, { index, currentSlug, password })
		.use(remarkGfm)
		.use(remarkWikiLinks, { existing, passwordSlugs })
		.use(remarkCallouts)
		.use(remarkRehype, { allowDangerousHtml: true })
		.use(rehypeRaw)
		.use(rehypeHighlight, { detect: false, ignoreMissing: true })
		.use(rehypeSlug)
		.use(rehypeAutolinkHeadings, {
			behavior: "append",
			properties: { className: ["heading-anchor"] },
		})
		.use(rehypeStringify, { allowDangerousHtml: true })
		.process(preprocessed);

	return String(file);
}