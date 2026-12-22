"use client";

import { useEffect, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import {
	applyWideMode,
	getStoredWideMode,
	initWideMode,
	onWideModeChange,
} from "@/lib/wideMode";

export function WideToggle() {
	const [wide, setWide] = useState(false);
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		initWideMode();
		setWide(getStoredWideMode());
		setMounted(true);
		return onWideModeChange(() => setWide(getStoredWideMode()));
	}, []);

	const toggle = () => {
		const next = !wide;
		setWide(next);
		applyWideMode(next);
	};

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
				wide ? (
					<Minimize2 size={16} />
				) : (
					<Maximize2 size={16} />
				)
			) : (
				<Maximize2 size={16} />
			)}
		</button>
	);
}