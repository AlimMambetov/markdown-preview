"use client";

import { useEffect, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import {
	applyWideMode,
	getStoredWideMode,
	initWideMode,
	isWideAvailable,
	WIDE_EVENT,
} from "@/lib/wideMode";
import { useStorageValue } from "@/hooks";

export function WideToggle() {
	const [available, setAvailable] = useState(true);
	const [mounted, setMounted] = useState(false);
	const wideStored = useStorageValue<boolean>({
		read: () => getStoredWideMode(),
		event: WIDE_EVENT,
	});

	useEffect(() => {
		const update = () => {
			const ok = isWideAvailable();
			setAvailable(ok);
			if (!ok) {
				document.documentElement.dataset.wide = "false";
			} else {
				initWideMode();
			}
		};

		update();
		window.addEventListener("resize", update);
		setMounted(true);

		return () => {
			window.removeEventListener("resize", update);
		};
	}, []);

	const wide = mounted ? wideStored : false;

	const toggle = () => {
		if (!isWideAvailable()) return;
		applyWideMode(!wide);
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