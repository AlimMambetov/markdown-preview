"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import {
	FAVORITES_EVENT,
	getFavorites,
	toggleFavorite,
} from "@/lib/favorites";
import { useStorageValue } from "@/hooks";

export function FavStar({
	slug,
	className,
}: {
	slug: string;
	className?: string;
}) {
	const list = useStorageValue<string[]>({
		read: () => getFavorites(),
		event: FAVORITES_EVENT,
	});
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
	}, []);

	const active = mounted && list.includes(slug);

	return (
		<button
			type="button"
			className={`fav-star${active ? " fav-star--active" : ""}${className ? " " + className : ""}`}
			onClick={(e) => {
				e.preventDefault();
				e.stopPropagation();
				toggleFavorite(slug);
			}}
			aria-label={active ? "Убрать из избранного" : "В избранное"}
			aria-pressed={active}
			title={active ? "Убрать из избранного" : "В избранное"}
		>
			<Star
				size={14}
				fill={active ? "currentColor" : "none"}
				className={`fav-star-icon${active ? " fav-star-icon--active" : ""}`}
			/>
		</button>
	);
}