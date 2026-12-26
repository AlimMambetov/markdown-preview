import fs from "fs";
import path from "path";
import { memoize } from "./cache";

const CONTENT_DIR = path.join(process.cwd(), "content");

const IMAGE_EXT = new Set([
	".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".avif",
]);

export type CoverSet = {
	desktop?: string;
	mobile?: string;
};

export const buildImageIndex = memoize<Map<string, string>>(() => {
	const index = new Map<string, string>();

	function walk(dir: string, rel: string) {
		if (!fs.existsSync(dir)) return;
		for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
			if (entry.name.startsWith(".")) continue;
			const full = path.join(dir, entry.name);
			const relPath = rel ? `${rel}/${entry.name}` : entry.name;

			if (entry.isDirectory()) {
				walk(full, relPath);
			} else if (IMAGE_EXT.has(path.extname(entry.name).toLowerCase())) {
				if (!index.has(entry.name)) index.set(entry.name, relPath);
			}
		}
	}

	walk(CONTENT_DIR, "");
	return index;
});

function isExternal(s: string): boolean {
	return /^https?:\/\//i.test(s);
}

function extractDriveId(url: string): string | null {
	const m = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
	return m ? m[1] : null;
}

function resolveSingle(
	raw: string | undefined,
	currentSlug: string | undefined,
	password: string | undefined,
	index: Map<string, string>
): string | undefined {
	if (!raw) return undefined;
	let s = raw.trim();
	if (!s) return undefined;

	const wiki = s.match(/^\[\[([^\]]+)\]\]$/);
	if (wiki) s = wiki[1].trim();

	if (isExternal(s)) {
		const driveId = extractDriveId(s);
		if (driveId) return `https://lh3.googleusercontent.com/d/${driveId}`;
		return s;
	}

	if (s.includes("/")) {
		const rel = s.replace(/^\/+/, "");
		return `/api/assets/${rel}${password ? `?password=${encodeURIComponent(password)}` : ""}`;
	}

	const dir = currentSlug?.includes("/")
		? currentSlug.split("/").slice(0, -1).join("/")
		: "";

	const candidates: string[] = [];
	if (dir) {
		candidates.push(`${dir}/${s}`);
		candidates.push(`${dir}/_assets/${s}`);
		candidates.push(`${dir}/_resources/${s}`);
	}
	candidates.push(s);
	candidates.push(`_assets/${s}`);
	candidates.push(`_resources/${s}`);

	let relPath: string | undefined;
	for (const c of candidates) {
		if (index.get(s) === c) {
			relPath = c;
			break;
		}
	}
	relPath = relPath ?? index.get(s);

	if (!relPath) return undefined;
	return `/api/assets/${relPath}${password ? `?password=${encodeURIComponent(password)}` : ""}`;
}

/**
 * Резолвит cover: строка (одна ссылка) или массив из 1–2 строк (десктоп, мобилка).
 * Возвращает { desktop?, mobile? }.
 */
export function resolveCover(
	raw: unknown,
	currentSlug?: string,
	password?: string
): CoverSet | undefined {
	if (raw === undefined || raw === null) return undefined;

	const index = buildImageIndex();

	if (typeof raw === "string") {
		const url = resolveSingle(raw, currentSlug, password, index);
		if (!url) return undefined;
		return { desktop: url, mobile: url };
	}

	if (Array.isArray(raw)) {
		const items = raw.filter((x) => typeof x === "string") as string[];
		if (items.length === 0) return undefined;

		const desktop = resolveSingle(items[0], currentSlug, password, index);
		const mobile = resolveSingle(items[1] ?? items[0], currentSlug, password, index);

		if (!desktop && !mobile) return undefined;
		return {
			desktop: desktop ?? mobile,
			mobile: mobile ?? desktop,
		};
	}

	return undefined;
}