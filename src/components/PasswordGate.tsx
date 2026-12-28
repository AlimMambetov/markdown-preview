"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Lock, ArrowRight, FileText, Link2, User } from "lucide-react";
import { NoteNavigation } from "@/components/NoteNavigation";
import { NoteActions } from "@/components/NoteActions";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Loader } from "@/components/Loader";
import type { NavLink } from "@/lib/nav";

type BacklinkItem = {
	slug: string;
	title: string;
	tags: string[];
};

type NoteData = {
	ok: true;
	html: string;
	title: string;
	description: string | null;
	authors: string[];
	date: string | null;
	time: string | null;
	updated: string | null;
	collection: string | null;
	tags: string[];
	order: number | null;
	prev: NavLink | null;
	next: NavLink | null;
	backlinks: BacklinkItem[];
	showBacklinks: boolean;
};

export function PasswordGate({
	slug,
	hint,
}: {
	slug: string;
	hint?: string;
}) {
	const [value, setValue] = useState("");
	const [error, setError] = useState(false);
	const [checking, setChecking] = useState(false);
	const [data, setData] = useState<NoteData | null>(null);

	const load = async (pw: string) => {
		setChecking(true);
		setError(false);
		try {
			const res = await fetch(
				`/api/note-content?slug=${encodeURIComponent(slug)}&password=${encodeURIComponent(pw)}`
			);
			if (!res.ok) {
				setError(true);
				return;
			}
			const json = await res.json();
			if (json.ok) {
				sessionStorage.setItem(`pw:${slug}`, pw);
				setData(json as NoteData);
			} else {
				setError(true);
			}
		} catch {
			setError(true);
		} finally {
			setChecking(false);
		}
	};

	useEffect(() => {
		const saved = sessionStorage.getItem(`pw:${slug}`);
		if (saved) load(saved);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [slug]);

	const onSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!value.trim()) return;
		load(value);
	};

	if (data) {
		return (
			<article className="container note">
				<NoteNavigation
					prev={data.prev ?? undefined}
					next={data.next ?? undefined}
					order={data.order ?? undefined}
					variant="header"
				/>

				<div className="note__head">
					<h1 className="note__title">{data.title}</h1>
					<NoteActions slug={slug} title={data.title} />
				</div>

				{data.description && (
					<p className="note__description">{data.description}</p>
				)}

				<div className="note__meta">
					{data.authors.length > 0 && (
						<span className="note__author">
							<User size={14} />
							{data.authors.map((a, i) => (
								<span key={a}>
									{i > 0 && ", "}
									<Link href={`/search?q=${encodeURIComponent(a)}`}>{a}</Link>
								</span>
							))}
						</span>
					)}
					{data.date && <span>Дата: {data.date}</span>}
					{data.time && <span>Время: {data.time}</span>}
					{data.updated && <span>Обновлено: {data.updated}</span>}
					{data.collection && (
						<span>
							Подборка:{" "}
							<Link
								href={`/collections/${encodeURIComponent(data.collection)}`}
							>
								{data.collection}
							</Link>
						</span>
					)}
				</div>

				{data.tags.length > 0 && (
					<ul className="note__tags">
						{data.tags.map((tag) => (
							<li key={tag}>
								<Link href={`/tags/${encodeURIComponent(String(tag))}`}>
									#{tag}
								</Link>
							</li>
						))}
					</ul>
				)}

				<div
					className="note__content"
					dangerouslySetInnerHTML={{ __html: data.html }}
				/>

				{data.showBacklinks && data.backlinks.length > 0 && (
					<section className="backlinks">
						<h2 className="backlinks__title">
							<Link2 size={16} />
							Обратные ссылки
							<span className="backlinks__count">{data.backlinks.length}</span>
						</h2>
						<ul className="backlinks__list">
							{data.backlinks.map((b) => (
								<li key={b.slug} className="backlinks__item">
									<Link href={`/${b.slug}`} className="backlinks__link">
										<FileText size={14} />
										{b.title}
									</Link>
									{b.tags.length > 0 && (
										<span className="backlinks__tags">
											{b.tags.map((t) => `#${t}`).join(" ")}
										</span>
									)}
								</li>
							))}
						</ul>
					</section>
				)}

				<NoteNavigation
					prev={data.prev ?? undefined}
					next={data.next ?? undefined}
					order={data.order ?? undefined}
					variant="footer"
				/>

				<ScrollToTop />
			</article>
		);
	}

	return (
		<main className="container">
			<div className="password-gate">
				<div className="password-gate__icon">
					<Lock size={28} />
				</div>
				<h1 className="password-gate__title">Страница защищена паролем</h1>
				{hint && <p className="password-gate__hint">{hint}</p>}

				{checking ? (
					<Loader label="Проверка пароля…" />
				) : (
					<>
						<form className="password-gate__form" onSubmit={onSubmit}>
							<input
								type="password"
								className="password-gate__input"
								placeholder="Введите пароль"
								value={value}
								onChange={(e) => setValue(e.target.value)}
								autoFocus
								aria-label="Пароль"
							/>
							<button
								type="submit"
								className="password-gate__submit"
								disabled={checking || !value.trim()}
							>
								Открыть
								<ArrowRight size={16} />
							</button>
						</form>

						{error && (
							<p className="password-gate__error">
								Неверный пароль. Попробуйте снова.
							</p>
						)}
					</>
				)}
			</div>
		</main>
	);
}