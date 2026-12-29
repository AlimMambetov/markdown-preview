"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Star } from "lucide-react";
import { useEffect, useState } from "react";
import { getFavorites, subscribeFavorites } from "@/lib/favorites";

export function FavoritesLink() {
	const pathname = usePathname();
	const [count, setCount] = useState(0);

	useEffect(() => {
		const update = () => setCount(getFavorites().length);
		update();
		return subscribeFavorites(update);
	}, []);

	const active = pathname === "/favorites" || pathname?.startsWith("/favorites/");

	return (
		<Link
			href="/favorites"
			className={`site-header__link${active ? " site-header__link--active" : ""}`}
			aria-current={active ? "page" : undefined}
		>
			<Star size={16} />
			Избранное
			{count > 0 && <span className="fav-count">{count}</span>}
		</Link>
	);
}