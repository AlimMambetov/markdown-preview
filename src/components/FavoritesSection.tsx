"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { getFavorites, subscribeFavorites } from "@/lib/favorites";

export function FavoritesSection() {
	const [count, setCount] = useState(0);

	useEffect(() => {
		const update = () => setCount(getFavorites().length);
		update();
		return subscribeFavorites(update);
	}, []);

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