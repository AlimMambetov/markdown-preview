import { getAllNotes, type NoteMeta } from "./notes";
import { isPublicNote } from "./visibility";

export type TagInfo = {
	tag: string;
	count: number;
};

export function getAllTags(): TagInfo[] {
	const counts = new Map<string, number>();

	for (const n of getAllNotes()) {
		if (!isPublicNote(n)) continue;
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
		.filter((n) => isPublicNote(n) && n.tags.includes(tag))
		.sort((a, b) => a.title.localeCompare(b.title, "ru"));
}