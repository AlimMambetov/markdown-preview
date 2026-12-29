import { Link } from "next-view-transitions";
import { FileText, Link2 } from "lucide-react";
import type { Backlink } from "@/lib/backlinks";

export function Backlinks({ backlinks }: { backlinks: Backlink[] }) {
	if (backlinks.length === 0) return null;

	return (
		<section className="backlinks">
			<h2 className="backlinks__title">
				<Link2 size={16} />
				Обратные ссылки
				<span className="backlinks__count">{backlinks.length}</span>
			</h2>

			<ul className="backlinks__list">
				{backlinks.map(({ note }) => (
					<li key={note.slug} className="backlinks__item">
						<Link href={`/${note.slug}`} className="backlinks__link">
							<FileText size={14} />
							{note.title}
						</Link>
						{note.tags.length > 0 && (
							<span className="backlinks__tags">
								{note.tags.map((t) => `#${t}`).join(" ")}
							</span>
						)}
					</li>
				))}
			</ul>
		</section>
	);
}