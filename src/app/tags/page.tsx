import { TagFilter } from "@/components/TagFilter";
import { getAllTags } from "@/lib/tags";

export default function TagsPage() {
	const tags = getAllTags();

	return (
		<main className="container">
			<h1 className="home__title">Теги</h1>

			{tags.length === 0 ? (
				<p className="empty">Тегов пока нет</p>
			) : (
				<TagFilter tags={tags} />
			)}
		</main>
	);
}