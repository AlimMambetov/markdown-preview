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

export function ThemeToggle() {
	const [mounted, setMounted] = useState(false);
	const stored = useStorageValue<Theme | null>({
		read: () => getStoredTheme() ?? getSystemTheme(),
		event: THEME_EVENT,
	});

	const theme: Theme = stored ?? "light";

	useEffect(() => {
		setMounted(true);
		const initial = getStoredTheme() ?? getSystemTheme();
		applyTheme(initial);
	}, []);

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