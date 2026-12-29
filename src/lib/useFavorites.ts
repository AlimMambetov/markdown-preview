"use client";

import { useEffect, useState } from "react";
import { getFavorites, subscribeFavorites } from "./favorites";

export function useFavoriteSlugs(): Set<string> {
	const [set, setSet] = useState<Set<string>>(new Set());

	useEffect(() => {
		const update = () => setSet(new Set(getFavorites()));
		update();
		return subscribeFavorites(update);
	}, []);

	return set;
}