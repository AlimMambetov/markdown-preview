"use client";

import { useEffect, useState } from "react";
import { Link } from "next-view-transitions";
import { FileText, Folder, Lock, Star, Trash2 } from "lucide-react";
import { clearFavorites } from "@/lib/favorites";
import { useFavoriteSlugs } from "@/hooks";
import { ConfirmDialog } from "@/components/ui";

type FavItem = {
	slug: string;
	title: string;
	type: "file" | "dir";
	description?: string;
	password?: boolean;
};

export default function FavoritesPage() {
	const favs = useFavoriteSlugs();
	const [mounted, setMounted] = useState(false);
	const [items, setItems] = useState<FavItem[]>([]);
	const [loading, setLoading] = useState(true);
	const [confirmOpen, setConfirmOpen] = useState(false);

	useEffect(() => {
		setMounted(true);
	}, []);

	const slugs = mounted ? Array.from(favs) : [];
	const key = slugs.join(",");

	useEffect(() => {
		let cancelled = false;
		if (!mounted) return;
		if (!key) {
			setItems([]);
			setLoading(false);
			return;
		}
		setLoading(true);
		fetch(`/api/favorites?slugs=${encodeURIComponent(key)}`)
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
	}, [mounted, key]);

	return (
		<main className="container">
			<div className="note__head">
				<h1 className="home__title">Избранное</h1>
				{mounted && slugs.length > 0 && (
					<button
						type="button"
						className="fav-clear"
						onClick={() => setConfirmOpen(true)}
					>
						<Trash2 size={16} />
						Очистить
					</button>
				)}
			</div>

			{mounted && loading && <p className="empty">Загрузка…</p>}

			{mounted && !loading && slugs.length === 0 && (
				<p className="empty">
					Пока ничего не добавлено. Нажмите{" "}
					<Star size={14} style={{ verticalAlign: "middle" }} /> на заметке или
					главе.
				</p>
			)}

			{mounted && !loading && items.length > 0 && (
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

			<ConfirmDialog
				open={confirmOpen}
				title="Очистить избранное?"
				message="Все отмеченные заметки и главы будут удалены из избранного."
				confirmLabel="Очистить"
				cancelLabel="Отмена"
				onConfirm={() => {
					clearFavorites();
					setConfirmOpen(false);
				}}
				onCancel={() => setConfirmOpen(false)}
			/>
		</main>
	);
}