"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { isFavorite, toggleFavorite, subscribeFavorites } from "@/lib/favorites";

export function FavStar({
	slug,
	className,
}: {
	slug: string;
	className?: string;
}) {
	const [active, setActive] = useState(false);
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		const update = () => setActive(isFavorite(slug));
		update();
		setMounted(true);
		return subscribeFavorites(update);
	}, [slug]);

	if (!mounted) {
		return (
			<span
				className={`fav-star${className ? " " + className : ""}`}
				aria-hidden="true"
			>
				<Star size={14} />
			</span>
		);
	}

	return (
		<button
			type="button"
			className={`fav-star${active ? " fav-star--active" : ""}${className ? " " + className : ""}`}
			onClick={(e) => {
				e.preventDefault();
				e.stopPropagation();
				const added = toggleFavorite(slug);
				setActive(added);
			}}
			aria-label={active ? "Убрать из избранного" : "В избранное"}
			aria-pressed={active}
			title={active ? "Убрать из избранного" : "В избранное"}
		>
			<Star size={14} fill={active ? "currentColor" : "none"} />
		</button>
	);
}