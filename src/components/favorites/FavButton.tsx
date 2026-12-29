"use client";

import { useState } from "react";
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
	const [anim, setAnim] = useState(false);

	const onClick = () => {
		toggleFavorite(slug);
		setAnim(true);
		setTimeout(() => setAnim(false), 220);
	};

	const label = active ? "Убрать из избранного" : "В избранное";

	if (variant === "sheet") {
		return (
			<button
				type="button"
				className="note-actions__sheet-item"
				onClick={onClick}
			>
				<Star
					size={18}
					fill={active ? "currentColor" : "none"}
					className={`fav-star-icon${active ? " fav-star-icon--active" : ""}`}
				/>
				<span className="fav-label-swap">
					<span
						className={`fav-label-swap__item${anim ? " fav-label-swap__item--out" : ""}`}
					>
						{label}
					</span>
				</span>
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
			<Star
				size={16}
				fill={active ? "currentColor" : "none"}
				className={`fav-star-icon${active ? " fav-star-icon--active" : ""}`}
			/>
		</button>
	);
}