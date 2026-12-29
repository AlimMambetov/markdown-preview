const STORAGE_KEY = "favs";
const EVENT = "favchange";

function safeGet(): string[] {
	if (typeof window === "undefined") return [];
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
	} catch {
		return [];
	}
}

function safeSet(list: string[]) {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
	} catch {
		// ignore
	}
}

export function getFavorites(): string[] {
	return safeGet();
}

export function isFavorite(slug: string): boolean {
	return safeGet().includes(slug);
}

export function toggleFavorite(slug: string): boolean {
	const list = safeGet();
	const idx = list.indexOf(slug);
	let next: string[];
	let added: boolean;
	if (idx === -1) {
		next = [...list, slug];
		added = true;
	} else {
		next = list.filter((s) => s !== slug);
		added = false;
	}
	safeSet(next);
	if (typeof window !== "undefined") {
		window.dispatchEvent(new Event(EVENT));
	}
	return added;
}

export function clearFavorites() {
	safeSet([]);
	if (typeof window !== "undefined") {
		window.dispatchEvent(new Event(EVENT));
	}
}

export function subscribeFavorites(cb: () => void): () => void {
	if (typeof window === "undefined") return () => { };
	const onChange = () => cb();
	window.addEventListener(EVENT, onChange);
	window.addEventListener("storage", onChange);
	return () => {
		window.removeEventListener(EVENT, onChange);
		window.removeEventListener("storage", onChange);
	};
}