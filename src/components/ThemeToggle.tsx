"use client";

import { useEffect, useState } from "react";
import {
	applyTheme,
	getStoredTheme,
	getSystemTheme,
	type Theme,
} from "@/lib/theme";

const LABEL: Record<Theme, string> = {
	light: "☀️",
	dark: "🌙",
};

export function ThemeToggle() {
	const [theme, setTheme] = useState<Theme>("light");
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		// при первом входе — берём системную; иначе — сохранённую
		const stored = getStoredTheme();
		const initial = stored ?? getSystemTheme();
		setTheme(initial);
		applyTheme(initial);
		setMounted(true);
	}, []);

	const toggle = () => {
		const next: Theme = theme === "dark" ? "light" : "dark";
		setTheme(next);
		applyTheme(next);
	};

	return (
		<button
			type="button"
			className="theme-toggle"
			onClick={toggle}
			aria-label="Переключить тему"
			title={theme === "dark" ? "Светлая тема" : "Тёмная тема"}
		>
			{mounted ? LABEL[theme] : "☀️"}
		</button>
	);
}