"use client";

import { useEffect, useState } from "react";
import { Loader } from "./Loader";
import { SITE } from "@/config/site";

export function AppPreloader() {
	const [visible, setVisible] = useState(true);
	const [fading, setFading] = useState(false);

	useEffect(() => {
		const minTimer = setTimeout(() => {
			setFading(true);
			const hideTimer = setTimeout(() => {
				setVisible(false);
			}, SITE.preloader.fade);
			return () => clearTimeout(hideTimer);
		}, SITE.preloader.minShow);

		return () => clearTimeout(minTimer);
	}, []);

	if (!visible) return null;

	return (
		<div className={`app-preloader${fading ? " app-preloader--fading" : ""}`}>
			<Loader label="Загрузка…" fullscreen={false} />
		</div>
	);
}