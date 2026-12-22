import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getAllTags } from "@/lib/tags";

export default function TagsPage() {
	const tags = getAllTags();

	return (
		<main className="container">
			<Breadcrumbs
				items={[
					{ label: "Главная", href: "/" },
					{ label: "Теги", href: "/tags" },
				]}
			/>
			<h1 className="home__title">Теги</h1>

			{tags.length === 0 ? (
				<p className="empty">Тегов пока нет</p>
			) : (
				<ul className="tag-cloud">
					{tags.map(({ tag, count }) => (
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
		</main>
	);
}