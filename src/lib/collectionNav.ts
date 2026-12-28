import { getAllNotes, type NoteMeta } from "./notes";
import { getTree, type DirNode, type TreeNode } from "./tree";
import { memoize } from "./cache";
import type { NavLink } from "./nav";

export type CollectionNeighbors = {
	prev?: NavLink;
	next?: NavLink;
};

type NavItem = {
	slug: string;
	title: string;
};

function isPublicFlat(n: NoteMeta): boolean {
	return !n.locked && !n.password && n.visible !== false;
}

function isPublicHier(n: TreeNode): boolean {
	return !n.locked && n.visible !== false;
}

function collectBookRoots(nodes: TreeNode[], out: DirNode[]) {
	for (const n of nodes) {
		if (n.type === "dir") {
			if (n.isCollectionRoot && n.collection) out.push(n);
			collectBookRoots(n.children, out);
		}
	}
}

function collectDirFiles(dir: DirNode, out: NavItem[]) {
	for (const child of dir.children) {
		if (child.type === "file") {
			if (child.name === "index.md") continue;
			if (!isPublicHier(child)) continue;
			out.push({ slug: child.slug, title: child.title });
		} else {
			if (!isPublicHier(child)) continue;
			collectDirFiles(child, out);
		}
	}
}

function chainToMap(
	items: NavItem[],
	map: Map<string, CollectionNeighbors>
) {
	for (let i = 0; i < items.length; i++) {
		const cur = items[i];
		const prev = i > 0 ? items[i - 1] : undefined;
		const next = i < items.length - 1 ? items[i + 1] : undefined;

		map.set(cur.slug, {
			prev: prev ? { target: prev.slug, label: prev.title } : undefined,
			next: next ? { target: next.slug, label: next.title } : undefined,
		});
	}
}

export const buildCollectionNav = memoize<
	Map<string, CollectionNeighbors>
>(() => {
	const result = new Map<string, CollectionNeighbors>();

	const roots: DirNode[] = [];
	collectBookRoots(getTree(), roots);
	const bookNames = new Set<string>();
	for (const r of roots) {
		if (r.collection) bookNames.add(r.collection);
	}

	for (const root of roots) {
		const items: NavItem[] = [];

		if (root.hasIndex) {
			items.push({ slug: root.slug, title: root.title });
		}

		const dirChildren: DirNode[] = [];
		for (const child of root.children) {
			if (child.type === "dir") {
				if (child.locked || child.visible === false) continue;
				dirChildren.push(child);
			}
		}

		const chapterItems: NavItem[] = dirChildren.map((d) => ({
			slug: d.slug,
			title: d.title,
		}));
		chainToMap(chapterItems, result);

		for (const chapter of dirChildren) {
			const files: NavItem[] = [];
			collectDirFiles(chapter, files);
			chainToMap(files, result);
		}

		if (root.hasIndex && dirChildren.length > 0) {
			const first = dirChildren[0];
			result.set(root.slug, {
				prev: undefined,
				next: { target: first.slug, label: first.title },
			});
		}
	}

	const notes = getAllNotes().filter(
		(n) => n.collection && isPublicFlat(n) && !bookNames.has(n.collection)
	);

	const byCollection = new Map<string, NoteMeta[]>();
	for (const n of notes) {
		const arr = byCollection.get(n.collection!) ?? [];
		arr.push(n);
		byCollection.set(n.collection!, arr);
	}

	for (const arr of byCollection.values()) {
		arr.sort((a, b) => {
			if (a.order !== undefined && b.order !== undefined) return a.order - b.order;
			if (a.order !== undefined) return -1;
			if (b.order !== undefined) return 1;
			return a.title.localeCompare(b.title, "ru");
		});

		chainToMap(
			arr.map((n) => ({ slug: n.slug, title: n.title })),
			result
		);
	}

	return result;
});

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