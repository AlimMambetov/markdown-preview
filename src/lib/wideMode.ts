import { SITE, WIDE_MIN } from "@/config/site";

const STORAGE_KEY = "wide-mode";
export const WIDE_EVENT = "widemodechange";

export function isWideAvailable(): boolean {
	if (typeof window === "undefined") return false;
	return window.innerWidth >= WIDE_MIN;
}

export function getStoredWideMode(): boolean {
	if (typeof window === "undefined") return SITE.defaults.wide;
	const v = localStorage.getItem(STORAGE_KEY);
	if (v === null) return SITE.defaults.wide;
	return v === "true";
}

export function applyWideMode(wide: boolean) {
	if (typeof window === "undefined") return;
	localStorage.setItem(STORAGE_KEY, String(wide));
	document.documentElement.dataset.wide = wide ? "true" : "false";
	window.dispatchEvent(new Event(WIDE_EVENT));
}

export function initWideMode() {
	const wide = getStoredWideMode();
	document.documentElement.dataset.wide = wide ? "true" : "false";
}

export function onWideModeChange(cb: () => void) {
	window.addEventListener(WIDE_EVENT, cb);
	return () => window.removeEventListener(WIDE_EVENT, cb);
}