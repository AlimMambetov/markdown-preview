import fs from "fs";
import path from "path";
import { visit } from "unist-util-visit";
import type { Root, Image } from "mdast";
import type { Plugin } from "unified";
import { memoize } from "./cache";
import { proxifyGithubRelease } from "./external";

const CONTENT_DIR = path.join(process.cwd(), "content");

const IMAGE_EXT = new Set([
	".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".avif",
]);
const VIDEO_EXT = new Set([".mp4", ".webm", ".ogg", ".mov", ".m4v"]);
const AUDIO_EXT = new Set([".mp3", ".wav", ".ogg", ".m4a", ".flac", ".aac"]);
const PDF_EXT = new Set([".pdf"]);

type MediaKind = "image" | "video" | "audio" | "pdf";

function kindByExt(ext: string): MediaKind | null {
	if (IMAGE_EXT.has(ext)) return "image";
	if (VIDEO_EXT.has(ext)) return "video";
	if (AUDIO_EXT.has(ext)) return "audio";
	if (PDF_EXT.has(ext)) return "pdf";
	return null;
}

export const buildAssetIndex = memoize<Map<string, string>>(() => {
	const index = new Map<string, string>();

	function walk(dir: string, rel: string) {
		if (!fs.existsSync(dir)) return;
		for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
			if (entry.name.startsWith(".")) continue;
			const full = path.join(dir, entry.name);
			const relPath = rel ? `${rel}/${entry.name}` : entry.name;

			if (entry.isDirectory()) {
				walk(full, relPath);
			} else {
				const ext = path.extname(entry.name).toLowerCase();
				if (kindByExt(ext)) {
					if (!index.has(entry.name)) {
						index.set(entry.name, relPath);
					}
				}
			}
		}
	}

	walk(CONTENT_DIR, "");
	return index;
});

const EMBED_RE = /!\[\[([^\]]+)\]\]/g;

function isExternalUrl(s: string): boolean {
	return /^https?:\/\//i.test(s);
}

function extractDriveId(url: string): string | null {
	const m = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
	return m ? m[1] : null;
}

function convertGoogleDriveUrl(url: string, kind: MediaKind): string {
	const id = extractDriveId(url);
	if (!id) return url;
	if (kind === "image") {
		return `https://lh3.googleusercontent.com/d/${id}`;
	}
	if (kind === "pdf") {
		return `https://drive.google.com/file/d/${id}/preview`;
	}
	return `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`;
}

type ParsedEmbed = {
	file: string;
	width?: number;
	height?: number;
	wrap?: "left" | "right";
	gap?: number;
};

function parseEmbed(raw: string): ParsedEmbed {
	const parts = raw.split("|").map((p) => p.trim()).filter(Boolean);
	const file = parts[0] ?? "";

	let width: number | undefined;
	let height: number | undefined;
	let wrap: "left" | "right" | undefined;
	let gap: number | undefined;

	for (const p of parts.slice(1)) {
		const size = p.match(/^(\d+)(?:x(\d+))?$/);
		if (size) {
			width = parseInt(size[1], 10);
			if (size[2]) height = parseInt(size[2], 10);
			continue;
		}

		if (p === "wrap-left") {
			wrap = "left";
			continue;
		}
		if (p === "wrap-right") {
			wrap = "right";
			continue;
		}

		const gapMatch = p.match(/^gap-(\d+)$/);
		if (gapMatch) {
			gap = parseInt(gapMatch[1], 10);
			continue;
		}
	}

	return { file, width, height, wrap, gap };
}

function resolveLocalPath(
	file: string,
	index: Map<string, string>,
	currentSlug?: string
): string | undefined {
	if (file.includes("/")) {
		return file;
	}

	const dir = currentSlug?.includes("/")
		? currentSlug.split("/").slice(0, -1).join("/")
		: "";

	const candidates: string[] = [];
	if (dir) {
		candidates.push(`${dir}/${file}`);
		candidates.push(`${dir}/_assets/${file}`);
		candidates.push(`${dir}/_resources/${file}`);
	}
	candidates.push(file);
	candidates.push(`_assets/${file}`);
	candidates.push(`_resources/${file}`);

	for (const c of candidates) {
		if (index.get(file) === c) return c;
	}
	return index.get(file);
}

export type AssetsOptions = {
	index: Map<string, string>;
	currentSlug?: string;
	password?: string;
};

export const remarkAssets: Plugin<[AssetsOptions], Root> = (options) => {
	const { index, currentSlug, password } = options;

	return (tree) => {
		visit(tree, "text", (node, idx, parent) => {
			if (!parent || idx === undefined) return;

			const text = node.value;
			if (!text.includes("![[")) return;

			const children: any[] = [];
			let last = 0;
			let m: RegExpExecArray | null;
			EMBED_RE.lastIndex = 0;

			while ((m = EMBED_RE.exec(text)) !== null) {
				const [full, inner] = m;
				const start = m.index;

				if (start > last) {
					children.push({ type: "text", value: text.slice(last, start) });
				}

				const { file, width, height, wrap, gap } = parseEmbed(inner);
				const alt = file;

				let src: string | undefined;
				let kind: MediaKind | null = null;

				if (isExternalUrl(file)) {
					let ext = "";
					try {
						ext = path.extname(new URL(file).pathname).toLowerCase();
					} catch {
						// ignore
					}
					kind = kindByExt(ext) ?? "image";
					src = proxifyGithubRelease(convertGoogleDriveUrl(file, kind));
				} else {
					const ext = path.extname(file).toLowerCase();
					kind = kindByExt(ext);
					if (kind) {
						const relPath = resolveLocalPath(file, index, currentSlug);
						if (relPath) {
							const qs = password
								? `?password=${encodeURIComponent(password)}`
								: "";
							src = `/api/assets/${relPath}${qs}`;
						}
					}
				}

				if (!src || !kind) {
					children.push({
						type: "emphasis",
						children: [
							{ type: "text", value: `[вложение не найдено: ${file}]` },
						],
					} as any);
				} else if (kind === "image") {
					const img: Image = {
						type: "image",
						url: src,
						alt,
						title: null,
					};

					const classes: string[] = [];
					if (wrap === "left") classes.push("embed-wrap-left");
					if (wrap === "right") classes.push("embed-wrap-right");
					if (gap !== undefined) classes.push(`embed-gap-${gap}`);

					const hProperties: Record<string, any> = {};
					if (width) hProperties.width = width;
					if (height) hProperties.height = height;
					if (classes.length > 0) hProperties.className = classes;

					if (Object.keys(hProperties).length > 0) {
						img.data = { hProperties };
					}

					children.push(img);
				} else if (kind === "video") {
					children.push({
						type: "html",
						value: `<video controls preload="metadata"${width ? ` width="${width}"` : ""
							}${height ? ` height="${height}"` : ""} src="${src}"></video>`,
					} as any);
				} else if (kind === "audio") {
					children.push({
						type: "html",
						value: `<audio controls preload="metadata" src="${src}"></audio>`,
					} as any);
				} else if (kind === "pdf") {
					children.push({
						type: "html",
						value: `<iframe class="pdf-embed" src="${src}" loading="lazy" title="${alt}"></iframe>`,
					} as any);
				}

				last = start + full.length;
			}

			if (last < text.length) {
				children.push({ type: "text", value: text.slice(last) });
			}

			parent.children.splice(idx, 1, ...children);
			return idx + children.length;
		});
	};
};