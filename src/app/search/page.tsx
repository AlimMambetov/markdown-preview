import Link from "next/link";
import { FileText } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SearchInput } from "@/components/SearchInput";
import { searchNotes } from "@/lib/search";

export const metadata = {
	title: "Поиск",
};

function highlight(text: string, q: string): React.ReactNode {
	if (!q) return text;
	const lower = text.toLowerCase();
	const ql = q.toLowerCase();
	const parts: React.ReactNode[] = [];
	let i = 0;
	let idx = lower.indexOf(ql, i);

	while (idx !== -1) {
		if (idx > i) parts.push(text.slice(i, idx));
		parts.push(
			<mark key={`${idx}-${parts.length}`}>
				{text.slice(idx, idx + q.length)}
			</mark>
		);
		i = idx + q.length;
		idx = lower.indexOf(ql, i);
	}
	if (i < text.length) parts.push(text.slice(i));
	return parts;
}

export default async function SearchPage({
	searchParams,
}: {
	searchParams: Promise<{ q?: string }>;
}) {
	const { q = "" } = await searchParams;
	const query = q.trim();
	const hits = query.length >= 2 ? searchNotes(query) : [];

	return (
		<main className="container">
			<Breadcrumbs
				items={[
					{ label: "Главная", href: "/" },
					{ label: "Поиск", href: "/search" },
				]}
			/>
			<h1 className="home__title">Поиск</h1>

			<SearchInput initial={query} />

			{query.length < 2 && (
				<p className="search__hint">Введите минимум 2 символа для поиска.</p>
			)}

			{query.length >= 2 && hits.length === 0 && (
				<p className="empty">Ничего не найдено по запросу «{query}».</p>
			)}

			{hits.length > 0 && (
				<ul className="node-list search__results">
					{hits.map(({ note, snippet }) => (
						<li key={note.slug} className="node-list__item">
							<Link href={`/${note.slug}`} className="node-list__file">
								<FileText size={16} />
								{highlight(note.title, query)}
							</Link>

							{note.tags.length > 0 && (
								<span className="node-list__tags">
									{note.tags.map((t) => `#${t}`).join(" ")}
								</span>
							)}

							{note.description && (
								<span className="node-list__desc">
									{highlight(note.description, query)}
								</span>
							)}

							{snippet && (
								<span className="search__snippet">
									{highlight(snippet, query)}
								</span>
							)}
						</li>
					))}
				</ul>
			)}
		</main>
	);
}