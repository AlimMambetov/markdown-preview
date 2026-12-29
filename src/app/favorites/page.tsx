"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileText, Folder, Lock, Star, Trash2 } from "lucide-react";
import {
	clearFavorites,
	getFavorites,
	subscribeFavorites,
} from "@/lib/favorites";

type FavItem = {
	slug: string;
	title: string;
	type: "file" | "dir";
	description?: string;
	password?: boolean;
};

export default function FavoritesPage() {
	const [slugs, setSlugs] = useState<string[]>([]);
	const [items, setItems] = useState<FavItem[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const update = () => setSlugs(getFavorites());
		update();
		return subscribeFavorites(update);
	}, []);

	useEffect(() => {
		let cancelled = false;
		if (slugs.length === 0) {
			setItems([]);
			setLoading(false);
			return;
		}
		setLoading(true);
		fetch(`/api/favorites?slugs=${encodeURIComponent(slugs.join(","))}`)
			.then((r) => r.json())
			.then((json) => {
				if (cancelled) return;
				setItems(json.items ?? []);
			})
			.catch(() => {
				if (!cancelled) setItems([]);
			})
			.finally(() => {
				if (!cancelled) setLoading(false);
			});
		return () => {
			cancelled = true;
		};
	}, [slugs]);

	return (
		<main className="container">
			<div className="note__head">
				<h1 className="home__title">Избранное</h1>
				{slugs.length > 0 && (
					<button
						type="button"
						className="fav-clear"
						onClick={() => clearFavorites()}
					>
						<Trash2 size={16} />
						Очистить
					</button>
				)}
			</div>

			{loading && <p className="empty">Загрузка…</p>}

			{!loading && slugs.length === 0 && (
				<p className="empty">
					Пока ничего не добавлено. Нажмите{" "}
					<Star size={14} style={{ verticalAlign: "middle" }} /> на заметке или
					главе.
				</p>
			)}

			{!loading && items.length > 0 && (
				<ul className="node-list">
					{items.map((item) => (
						<li key={item.slug} className="node-list__item">
							<Link href={`/${item.slug}`} className="node-list__file">
								{item.password && (
									<Lock
										size={14}
										className="node-list__lock"
										aria-label="Защищено паролем"
									/>
								)}
								{item.type === "dir" ? (
									<Folder size={16} />
								) : (
									<FileText size={16} />
								)}
								{item.title}
							</Link>
							{item.description && (
								<span className="node-list__desc">{item.description}</span>
							)}
						</li>
					))}
				</ul>
			)}
		</main>
	);
}