"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import {
	applyTheme,
	getStoredTheme,
	getSystemTheme,
	THEME_EVENT,
	type Theme,
} from "@/lib/theme";
import { useStorageValue } from "@/hooks";
import { SITE } from "@/config/site";

function getDefaultTheme(): Theme {
	if (SITE.defaults.theme === "light" || SITE.defaults.theme === "dark") {
		return SITE.defaults.theme;
	}
	return getSystemTheme();
}

export function ThemeToggle() {
	const [mounted, setMounted] = useState(false);
	const stored = useStorageValue<Theme | null>({
		read: () => getStoredTheme() ?? getDefaultTheme(),
		event: THEME_EVENT,
	});

	useEffect(() => {
		setMounted(true);
		const initial = getStoredTheme() ?? getDefaultTheme();
		applyTheme(initial);
	}, []);

	const theme: Theme = mounted ? (stored ?? "light") : "light";

	const toggle = () => {
		const next: Theme = theme === "dark" ? "light" : "dark";
		applyTheme(next);
		window.dispatchEvent(new Event(THEME_EVENT));
	};

	return (
		<button
			type="button"
			className="theme-toggle"
			onClick={toggle}
			aria-label="Переключить тему"
			aria-pressed={theme === "dark"}
			title={theme === "dark" ? "Светлая тема" : "Тёмная тема"}
		>
			<span className="theme-toggle__icon" aria-hidden="true">
				{mounted ? (
					theme === "dark" ? (
						<Moon size={16} />
					) : (
						<Sun size={16} />
					)
				) : (
					<Sun size={16} />
				)}
			</span>
		</button>
	);
}