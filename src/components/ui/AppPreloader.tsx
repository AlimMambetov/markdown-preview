"use client";

import { useEffect, useState } from "react";
import { Loader } from "@/components/ui";

const MIN_SHOW = 400; // мс
const FADE = 200; // мс

export function AppPreloader() {
	const [visible, setVisible] = useState(true);
	const [fading, setFading] = useState(false);

	useEffect(() => {
		const minTimer = setTimeout(() => {
			setFading(true);
			const hideTimer = setTimeout(() => {
				setVisible(false);
			}, FADE);
			return () => clearTimeout(hideTimer);
		}, MIN_SHOW);

		return () => clearTimeout(minTimer);
	}, []);

	if (!visible) return null;

	return (
		<div className={`app-preloader${fading ? " app-preloader--fading" : ""}`}>
			<Loader label="Загрузка…" fullscreen={false} />
		</div>
	);
}