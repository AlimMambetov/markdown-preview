"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import {
	applyTheme,
	getStoredTheme,
	getSystemTheme,
	type Theme,
} from "@/lib/theme";

export function ThemeToggle() {
	const [theme, setTheme] = useState<Theme>("light");
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		const stored = getStoredTheme();
		const initial = stored ?? getSystemTheme();
		setTheme(initial);
		applyTheme(initial);
		setMounted(true);

		const onChange = () => {
			const t = getStoredTheme() ?? getSystemTheme();
			setTheme(t);
		};

		window.addEventListener("storage", onChange);
		window.addEventListener("themechange", onChange as EventListener);

		return () => {
			window.removeEventListener("storage", onChange);
			window.removeEventListener("themechange", onChange as EventListener);
		};
	}, []);

	const toggle = () => {
		const next: Theme = theme === "dark" ? "light" : "dark";
		setTheme(next);
		applyTheme(next);
		window.dispatchEvent(new Event("themechange"));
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