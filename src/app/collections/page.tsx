import { getAllNotes } from "@/lib/notes";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export default function CollectionsPage() {
	const notes = getAllNotes();
	const map = new Map<string, number>();
	for (const n of notes) {
		if (n.collection) {
			map.set(n.collection, (map.get(n.collection) ?? 0) + 1);
		}
	}

	const collections = Array.from(map.entries()).sort((a, b) =>
		a[0].localeCompare(b[0], "ru")
	);

	return (
		<main className="container">
			<Breadcrumbs
				items={[
					{ label: "Главная", href: "/" },
					{ label: "Подборки", href: "/collections" },
				]}
			/>
			<h1 className="home__title">Подборки</h1>

			{collections.length === 0 ? (
				<p className="empty">Подборок пока нет</p>
			) : (
				<ul className="node-list">
					{collections.map(([name, count]) => (
						<li key={name} className="node-list__item">
							<Link
								href={`/collections/${encodeURIComponent(name)}`}
								className="node-list__dir"
							>
								📚 {name}
							</Link>
							<span className="node-list__tags">{count} заметок</span>
						</li>
					))}
				</ul>
			)}
		</main>
	);
}