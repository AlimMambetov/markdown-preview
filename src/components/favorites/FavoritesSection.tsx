"use client";

import { useEffect, useState } from "react";
import { Link } from "next-view-transitions";
import { Star } from "lucide-react";
import { FAVORITES_EVENT, getFavorites } from "@/lib/favorites";
import { useStorageValue } from "@/hooks";

export function FavoritesSection() {
	const list = useStorageValue<string[]>({
		read: () => getFavorites(),
		event: FAVORITES_EVENT,
	});
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
	}, []);

	const count = mounted ? list.length : 0;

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