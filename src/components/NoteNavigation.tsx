import Link from "next/link";
import type { NavLink } from "@/lib/nav";

export function NoteNavigation({
	prev,
	next,
	order,
	variant = "footer",
}: {
	prev?: NavLink;
	next?: NavLink;
	order?: number;
	variant?: "header" | "footer";
}) {
	if (!prev && !next && order === undefined) return null;

	return (
		<nav
			className={`note-nav note-nav--${variant}`}
			aria-label="Навигация по заметкам"
		>
			<div className="note-nav__side note-nav__side--left">
				{prev ? (
					<Link
						href={`/${prev.target}`}
						className="note-nav__link note-nav__link--prev"
						title={prev.label}
					>
						← Предыдущая
					</Link>
				) : null}
				{order !== undefined && (
					<span className="note-nav__order" title="Порядок">
						№{order}
					</span>
				)}
			</div>

			<div className="note-nav__side note-nav__side--right">
				{next ? (
					<Link
						href={`/${next.target}`}
						className="note-nav__link note-nav__link--next"
						title={next.label}
					>
						Следующая →
					</Link>
				) : null}
			</div>
		</nav>
	);
}