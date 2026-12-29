"use client";

import { Link } from "next-view-transitions";
import { usePathname } from "next/navigation";
import { Star } from "lucide-react";
import { FAVORITES_EVENT, getFavorites } from "@/lib/favorites";
import { useStorageValue } from "@/hooks";

export function FavoritesLink() {
	const pathname = usePathname();
	const list = useStorageValue<string[]>({
		read: () => getFavorites(),
		event: FAVORITES_EVENT,
	});
	const count = list.length;

	const active =
		pathname === "/favorites" || pathname?.startsWith("/favorites/");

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