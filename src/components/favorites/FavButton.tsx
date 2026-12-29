"use client";

import { Star } from "lucide-react";
import {
	FAVORITES_EVENT,
	getFavorites,
	toggleFavorite,
} from "@/lib/favorites";
import { useStorageValue } from "@/hooks";

export function FavButton({
	slug,
	variant = "icon",
}: {
	slug: string;
	variant?: "icon" | "sheet";
}) {
	const list = useStorageValue<string[]>({
		read: () => getFavorites(),
		event: FAVORITES_EVENT,
	});
	const active = list.includes(slug);

	const onClick = () => {
		toggleFavorite(slug);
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
			aria-pressed={active}
		>
			<Star size={16} fill={active ? "currentColor" : "none"} />
		</button>
	);
}