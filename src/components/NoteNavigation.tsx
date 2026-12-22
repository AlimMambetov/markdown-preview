"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { NavLink } from "@/lib/nav";

function hasVerticalScroll(): boolean {
	if (typeof window === "undefined") return false;
	return (
		document.documentElement.scrollHeight > window.innerHeight + 1
	);
}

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
	const [show, setShow] = useState(true);

	useEffect(() => {
		if (variant !== "header") return;

		const update = () => setShow(hasVerticalScroll());

		update();
		window.addEventListener("resize", update);

		// следим за изменением контента (страница могла догрузить картинки и т.п.)
		const ro = new ResizeObserver(update);
		ro.observe(document.body);

		return () => {
			window.removeEventListener("resize", update);
			ro.disconnect();
		};
	}, [variant]);

	if (!prev && !next && order === undefined) return null;

	// верхняя навигация скрывается, если скролла нет
	if (variant === "header" && !show) return null;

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
						aria-label={`Предыдущая: ${prev.label}`}
					>
						<ChevronLeft size={16} />
						<span className="note-nav__text">Предыдущая</span>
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
						aria-label={`Следующая: ${next.label}`}
					>
						<span className="note-nav__text">Следующая</span>
						<ChevronRight size={16} />
					</Link>
				) : null}
			</div>
		</nav>
	);
}