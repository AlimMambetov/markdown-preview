import fs from "fs";
import path from "path";
import { getAllNotes, type NoteMeta } from "./notes";

const CONTENT_DIR = path.join(process.cwd(), "content");

// [[target]] / [[target|alias]] / [[target#anchor]] — но не ![[...]]
const WIKI_LINK_RE = /(?<!!)\[\[([^\]]+)\]\]/g;

function readRaw(slug: string): string {
	const full = path.resolve(CONTENT_DIR, slug + ".md");
	if (!full.startsWith(CONTENT_DIR + path.sep)) return "";
	if (!fs.existsSync(full)) return "";
	try {
		return fs.readFileSync(full, "utf8");
	} catch {
		return "";
	}
}

function extractLinks(raw: string): string[] {
	// убираем frontmatter
	const m = raw.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
	const body = m ? raw.slice(m[0].length) : raw;

	const targets = new Set<string>();
	let match: RegExpExecArray | null;
	WIKI_LINK_RE.lastIndex = 0;

	while ((match = WIKI_LINK_RE.exec(body)) !== null) {
		const inner = match[1];
		const [targetPart] = inner.split("|");
		const [target] = targetPart.split("#");
		const slug = target.trim().replace(/\.md$/, "");
		if (slug) targets.add(slug);
	}

	return Array.from(targets);
}

export type Backlink = {
	note: NoteMeta;
};

/**
 * Возвращает список заметок, которые ссылаются на `slug`.
 * Исключаются locked / password / visible:false (и как источники, и как цели).
 */
export function getBacklinks(slug: string): Backlink[] {
	const all = getAllNotes().filter(
		(n) => !n.locked && !n.password && n.visible !== false
	);

	const targetSet = new Set<string>();
	const bySlug = new Map<string, NoteMeta>();
	for (const n of all) {
		bySlug.set(n.slug, n);
		targetSet.add(n.slug);
	}

	if (!targetSet.has(slug)) return [];

	const result: Backlink[] = [];

	for (const note of all) {
		if (note.slug === slug) continue; // не считаем само-ссылки

		const raw = readRaw(note.slug);
		const links = extractLinks(raw);

		if (links.includes(slug)) {
			result.push({ note });
		}
	}

	result.sort((a, b) => a.note.title.localeCompare(b.note.title, "ru"));
	return result;
}