import { Link } from "next-view-transitions";
import { notFound } from "next/navigation";
import { FileText, Lock } from "lucide-react";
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
			<h1 className="home__title">#{tag}</h1>

			<ul className="node-list">
				{notes.map((n) => (
					<li key={n.slug} className="node-list__item">
						<Link href={`/${n.slug}`} className="node-list__file">
							{n.password && (
								<Lock
									size={14}
									className="node-list__lock"
									aria-label="Защищено паролем"
								/>
							)}
							<FileText size={16} />
							{n.title}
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