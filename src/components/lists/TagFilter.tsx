"use client";

import { useMemo, useState } from "react";
import { Link } from "next-view-transitions";
import { Search } from "lucide-react";
import type { TagInfo } from "@/lib/tags";

export function TagFilter({ tags }: { tags: TagInfo[] }) {
	const [q, setQ] = useState("");

	const filtered = useMemo(() => {
		const query = q.trim().toLowerCase().replace(/^#/, "");
		if (!query) return tags;
		return tags.filter((t) => t.tag.toLowerCase().includes(query));
	}, [q, tags]);

	return (
		<>
			<div className="search__form tag-filter">
				<span className="search__icon" aria-hidden="true">
					<Search size={16} />
				</span>
				<input
					type="search"
					className="search__input"
					placeholder="Фильтр по тегам…"
					value={q}
					onChange={(e) => setQ(e.target.value)}
					aria-label="Фильтр по тегам"
				/>
			</div>

			{filtered.length === 0 ? (
				<p className="empty">Теги не найдены</p>
			) : (
				<ul className="tag-cloud">
					{filtered.map(({ tag, count }) => (
						<li key={tag} className="tag-cloud__item">
							<Link
								href={`/tags/${encodeURIComponent(tag)}`}
								className="tag-cloud__link"
							>
								#{tag}
								<span className="tag-cloud__count">{count}</span>
							</Link>
						</li>
					))}
				</ul>
			)}
		</>
	);
}