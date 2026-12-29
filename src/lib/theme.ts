export type Theme = "light" | "dark";

const STORAGE_KEY = "theme";
export const THEME_EVENT = "themechange";

export function getStoredTheme(): Theme | null {
	if (typeof window === "undefined") return null;
	const v = localStorage.getItem(STORAGE_KEY);
	return v === "light" || v === "dark" ? v : null;
}

export function getSystemTheme(): Theme {
	if (typeof window === "undefined") return "light";
	return window.matchMedia("(prefers-color-scheme: dark)").matches
		? "dark"
		: "light";
}

export function applyTheme(theme: Theme) {
	document.documentElement.dataset.theme = theme;
	localStorage.setItem(STORAGE_KEY, theme);
}