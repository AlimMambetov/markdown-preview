const STORAGE_KEY = "sidebar-tree-open";

function readMap(): Record<string, boolean> {
	if (typeof window === "undefined") return {};
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return {};
		const parsed = JSON.parse(raw);
		return parsed && typeof parsed === "object" ? parsed : {};
	} catch {
		return {};
	}
}

function writeMap(map: Record<string, boolean>) {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
	} catch {
		// ignore
	}
}

export function isTreeOpen(slug: string, fallback: boolean): boolean {
	const map = readMap();
	if (slug in map) return map[slug];
	return fallback;
}

export function setTreeOpen(slug: string, open: boolean) {
	const map = readMap();
	map[slug] = open;
	writeMap(map);
}