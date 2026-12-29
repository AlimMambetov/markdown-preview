"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { isFavorite, toggleFavorite, subscribeFavorites } from "@/lib/favorites";

export function FavButton({
	slug,
	variant = "icon",
}: {
	slug: string;
	variant?: "icon" | "sheet";
}) {
	const [active, setActive] = useState(false);
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		const update = () => setActive(isFavorite(slug));
		update();
		setMounted(true);
		return subscribeFavorites(update);
	}, [slug]);

	const onClick = () => {
		const added = toggleFavorite(slug);
		setActive(added);
	};

	const label = active ? "Убрать из избранного" : "В избранное";

	if (variant === "sheet") {
		return (
			<button
				type="button"
				className="note-actions__sheet-item"
				onClick={onClick}
			>
				<Star size={18} fill={active ? "currentColor" : "none"} />
				{label}
			</button>
		);
	}

	return (
		<button
			type="button"
			className={`note-actions__btn${active ? " note-actions__btn--active" : ""}`}
			onClick={onClick}
			title={label}
			aria-label={label}
			aria-pressed={mounted ? active : undefined}
		>
			<Star size={16} fill={active ? "currentColor" : "none"} />
		</button>
	);
}