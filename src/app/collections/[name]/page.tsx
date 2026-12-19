import { getAllNotes } from "@/lib/notes";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export async function generateStaticParams() {
	const notes = getAllNotes();
	const collections = new Set<string>();
	for (const n of notes) {
		if (n.collection) collections.add(n.collection);
	}
	return Array.from(collections).map((name) => ({ name }));
}

export default async function CollectionPage({
	params,
}: {
	params: Promise<{ name: string }>;
}) {
	const { name } = await params;
	const decoded = decodeURIComponent(name);

	const notes = getAllNotes().filter((n) => n.collection === decoded);

	if (notes.length === 0) notFound();

	notes.sort((a, b) => {
		if (a.order !== undefined && b.order !== undefined) return a.order - b.order;
		if (a.order !== undefined) return -1;
		if (b.order !== undefined) return 1;
		return a.title.localeCompare(b.title, "ru");
	});

	return (
		<main className="container">
			<Breadcrumbs
				items={[
					{ label: "Главная", href: "/" },
					{ label: "Подборки", href: "/collections" },
					{ label: decoded, href: `/collections/${encodeURIComponent(decoded)}` },
				]}
			/>
			<h1 className="home__title">{decoded}</h1>

			<ul className="node-list">
				{notes.map((n) => (
					<li key={n.slug} className="node-list__item">
						<Link href={`/${n.slug}`} className="node-list__file">
							📄 {n.title}
						</Link>
						{n.order !== undefined && (
							<span className="node-list__order">№{n.order}</span>
						)}
						{n.tags.length > 0 && (
							<span className="node-list__tags">
								{n.tags.map((t) => `#${t}`).join(" ")}
							</span>
						)}
						{n.description && (
							<span className="node-list__desc">{n.description}</span>
						)}
					</li>
				))}
			</ul>
		</main>
	);
}