const STORAGE_KEY = "wide-mode";
const EVENT = "widemodechange";
import { WIDE_MIN } from "@/config/site";

export function isWideAvailable(): boolean {
	if (typeof window === "undefined") return false;
	return window.innerWidth >= WIDE_MIN;
}

export function getStoredWideMode(): boolean {
	if (typeof window === "undefined") return false;
	return localStorage.getItem(STORAGE_KEY) === "true";
}

export function applyWideMode(wide: boolean) {
	if (typeof window === "undefined") return;
	localStorage.setItem(STORAGE_KEY, String(wide));
	document.documentElement.dataset.wide = wide ? "true" : "false";
	window.dispatchEvent(new Event(EVENT));
}

export function initWideMode() {
	const wide = getStoredWideMode();
	document.documentElement.dataset.wide = wide ? "true" : "false";
}

export function onWideModeChange(cb: () => void) {
	window.addEventListener(EVENT, cb);
	return () => window.removeEventListener(EVENT, cb);
}