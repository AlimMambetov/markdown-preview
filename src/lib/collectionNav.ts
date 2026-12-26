import { getAllNotes, type NoteMeta } from "./notes";
import type { NavLink } from "./nav";

export type CollectionNeighbors = {
	prev?: NavLink;
	next?: NavLink;
};

function isPublic(n: NoteMeta): boolean {
	return !n.locked && !n.password && n.visible !== false;
}

export function buildCollectionNav(): Map<string, CollectionNeighbors> {
	const notes = getAllNotes().filter((n) => n.collection && isPublic(n));

	const byCollection = new Map<string, NoteMeta[]>();
	for (const n of notes) {
		if (!n.collection) continue;
		const arr = byCollection.get(n.collection) ?? [];
		arr.push(n);
		byCollection.set(n.collection, arr);
	}

	const result = new Map<string, CollectionNeighbors>();

	for (const arr of byCollection.values()) {
		arr.sort((a, b) => {
			if (a.order !== undefined && b.order !== undefined) return a.order - b.order;
			if (a.order !== undefined) return -1;
			if (b.order !== undefined) return 1;
			return a.title.localeCompare(b.title, "ru");
		});

		for (let i = 0; i < arr.length; i++) {
			const cur = arr[i];
			const prev = i > 0 ? arr[i - 1] : undefined;
			const next = i < arr.length - 1 ? arr[i + 1] : undefined;

			result.set(cur.slug, {
				prev: prev ? { target: prev.slug, label: prev.title } : undefined,
				next: next ? { target: next.slug, label: next.title } : undefined,
			});
		}
	}

	return result;
}

export function resolveNoteNav(
	meta: NoteMeta,
	collectionNav?: Map<string, CollectionNeighbors>
): { prev?: NavLink; next?: NavLink } {
	const auto = collectionNav?.get(meta.slug);
	return {
		prev: meta.prev ?? auto?.prev,
		next: meta.next ?? auto?.next,
	};
}