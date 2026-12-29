"use client";

import { Link } from "next-view-transitions";
import { Star } from "lucide-react";
import { FAVORITES_EVENT, getFavorites } from "@/lib/favorites";
import { useStorageValue } from "@/hooks";

export function FavoritesSection() {
	const list = useStorageValue<string[]>({
		read: () => getFavorites(),
		event: FAVORITES_EVENT,
	});
	const count = list.length;

	return (
		<div className="sidebar-favs">
			<Link href="/favorites" className="sidebar-favs__link">
				<Star size={14} />
				<span>Избранное</span>
				{count > 0 && <span className="sidebar-favs__count">{count}</span>}
			</Link>
		</div>
	);
}