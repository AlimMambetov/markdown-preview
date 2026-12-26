"use client";

import { useEffect, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import {
	applyWideMode,
	getStoredWideMode,
	initWideMode,
	isWideAvailable,
	onWideModeChange,
} from "@/lib/wideMode";

export function WideToggle() {
	const [wide, setWide] = useState(false);
	const [available, setAvailable] = useState(true);
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		const update = () => {
			const ok = isWideAvailable();
			setAvailable(ok);
			if (!ok) {
				// wide недоступен — принудительно выключаем (data-wide=false)
				document.documentElement.dataset.wide = "false";
			} else {
				initWideMode();
				setWide(getStoredWideMode());
			}
		};

		update();
		window.addEventListener("resize", update);
		const off = onWideModeChange(() => setWide(getStoredWideMode()));
		setMounted(true);

		return () => {
			window.removeEventListener("resize", update);
			off();
		};
	}, []);

	const toggle = () => {
		if (!isWideAvailable()) return;
		const next = !wide;
		setWide(next);
		applyWideMode(next);
	};

	if (!available) return null;

	return (
		<button
			type="button"
			className={`wide-toggle${wide ? " wide-toggle--on" : ""}`}
			onClick={toggle}
			aria-label="Широкий режим"
			aria-pressed={wide}
			title={wide ? "Обычная ширина" : "Широкий режим"}
		>
			{mounted ? (
				wide ? <Minimize2 size={16} /> : <Maximize2 size={16} />
			) : (
				<Maximize2 size={16} />
			)}
		</button>
	);
}