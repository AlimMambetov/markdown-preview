import fs from "fs";
import path from "path";
import { getAllNotes, type NoteMeta } from "./notes";

const CONTENT_DIR = path.join(process.cwd(), "content");

export type SearchHit = {
	note: NoteMeta;
	snippet?: string;
	score: number;
};

function readContent(slug: string): string {
	const full = path.resolve(CONTENT_DIR, slug + ".md");
	if (!full.startsWith(CONTENT_DIR + path.sep)) return "";
	if (!fs.existsSync(full)) return "";
	try {
		const raw = fs.readFileSync(full, "utf8");
		const m = raw.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
		return m ? raw.slice(m[0].length) : raw;
	} catch {
		return "";
	}
}

function makeSnippet(content: string, q: string): string | undefined {
	const lower = content.toLowerCase();
	const idx = lower.indexOf(q.toLowerCase());
	if (idx === -1) return undefined;

	const radius = 60;
	const start = Math.max(0, idx - radius);
	const end = Math.min(content.length, idx + q.length + radius);

	let snippet = content.slice(start, end).replace(/\s+/g, " ").trim();
	if (start > 0) snippet = "…" + snippet;
	if (end < content.length) snippet = snippet + "…";
	return snippet;
}

function scoreNote(
	note: NoteMeta,
	content: string,
	q: string
): { score: number; snippet?: string } {
	const ql = q.toLowerCase();
	let score = 0;

	const title = note.title.toLowerCase();
	if (title === ql) score += 100;
	else if (title.includes(ql)) score += 50;

	if (note.description && note.description.toLowerCase().includes(ql)) {
		score += 20;
	}

	for (const t of note.tags) {
		if (String(t).toLowerCase().includes(ql)) {
			score += 30;
			break;
		}
	}

	for (const a of note.authors) {
		if (String(a).toLowerCase().includes(ql)) {
			score += 40;
			break;
		}
	}

	const cl = content.toLowerCase();
	const firstIdx = cl.indexOf(ql);
	if (firstIdx !== -1) {
		score += 10;
		const occurrences = cl.split(ql).length - 1;
		score += Math.min(10, occurrences);
	}

	const snippet = firstIdx !== -1 ? makeSnippet(content, q) : undefined;

	return { score, snippet };
}

export function searchNotes(rawQuery: string): SearchHit[] {
	const q = rawQuery.trim();
	if (!q || q.length < 2) return [];

	const notes = getAllNotes().filter(
		(n) => !n.locked && !n.password && n.visible !== false
	);

	const hits: SearchHit[] = [];

	for (const note of notes) {
		const content = readContent(note.slug);
		const { score, snippet } = scoreNote(note, content, q);
		if (score > 0) {
			hits.push({ note, snippet, score });
		}
	}

	hits.sort((a, b) => {
		if (b.score !== a.score) return b.score - a.score;
		return a.note.title.localeCompare(b.note.title, "ru");
	});

	return hits;
}