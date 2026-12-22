import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getAllTags, getNotesByTag } from "@/lib/tags";

export async function generateStaticParams() {
	return getAllTags().map(({ tag }) => ({ tag: encodeURIComponent(tag) }));
}

export default async function TagPage({
	params,
}: {
	params: Promise<{ tag: string }>;
}) {
	const { tag: rawTag } = await params;
	const tag = decodeURIComponent(rawTag);

	const notes = getNotesByTag(tag);
	if (notes.length === 0) notFound();

	return (
		<main className="container">
			<Breadcrumbs
				items={[
					{ label: "Главная", href: "/" },
					{ label: "Теги", href: "/tags" },
					{ label: `#${tag}`, href: `/tags/${encodeURIComponent(tag)}` },
				]}
			/>
			<h1 className="home__title">#{tag}</h1>

			<ul className="node-list">
				{notes.map((n) => (
					<li key={n.slug} className="node-list__item">
						<Link href={`/${n.slug}`} className="node-list__file">
							📄 {n.title}
						</Link>
						{n.description && (
							<span className="node-list__desc">{n.description}</span>
						)}
					</li>
				))}
			</ul>
		</main>
	);
}