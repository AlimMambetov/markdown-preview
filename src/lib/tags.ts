import { getAllNotes, type NoteMeta } from "./notes";

export type TagInfo = {
	tag: string;
	count: number;
};

function isPublic(n: NoteMeta): boolean {
	return !n.locked && n.visible !== false;
}

export function getAllTags(): TagInfo[] {
	const counts = new Map<string, number>();

	for (const n of getAllNotes()) {
		if (!isPublic(n)) continue;
		for (const t of n.tags) {
			const tag = String(t).trim();
			if (!tag) continue;
			counts.set(tag, (counts.get(tag) ?? 0) + 1);
		}
	}

	return Array.from(counts.entries())
		.map(([tag, count]) => ({ tag, count }))
		.sort((a, b) => a.tag.localeCompare(b.tag, "ru"));
}

export function getNotesByTag(tag: string): NoteMeta[] {
	return getAllNotes()
		.filter((n) => isPublic(n) && n.tags.includes(tag))
		.sort((a, b) => a.title.localeCompare(b.title, "ru"));
}