"use client";

import { useStorageValue } from "./useStorageValue";
import { FAVORITES_EVENT, getFavorites } from "@/lib/favorites";

export function useFavoriteSlugs(): Set<string> {
	const list = useStorageValue<string[]>({
		read: () => getFavorites(),
		event: FAVORITES_EVENT,
	});
	return new Set(list);
}