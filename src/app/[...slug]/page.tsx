import { getAllNotes, getNote } from "@/lib/notes";
import {
	findNode,
	getBreadcrumbs,
	getTree,
	isVisibleInChildren,
} from "@/lib/tree";
import { checkAccess } from "@/lib/access";
import { renderMarkdown } from "@/lib/markdown";
import { buildCollectionNav, resolveNoteNav } from "@/lib/collectionNav";
import { getBacklinks } from "@/lib/backlinks";
import { notFound } from "next/navigation";
import Link from "next/link";
import { User } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { NodeList } from "@/components/NodeList";
import { NoteNavigation } from "@/components/NoteNavigation";
import { Backlinks } from "@/components/Backlinks";
import { NoteActions } from "@/components/NoteActions";
import { ScrollToTop } from "@/components/ScrollToTop";
import { PasswordGate } from "@/components/PasswordGate";

export async function generateStaticParams() {
	const now = Date.now();

	const fileParams = getAllNotes()
		.filter((n) => {
			if (n.locked) return false;
			if (n.password) return false;
			if (n.expires) {
				const exp = new Date(n.expires);
				if (!isNaN(exp.getTime()) && now > exp.getTime()) return false;
			}
			return true;
		})
		.map((n) => ({
			slug: n.slug.split("/"),
		}));

	const dirParams: { slug: string[] }[] = [];
	function collectDirs(nodes: ReturnType<typeof getTree>) {
		for (const n of nodes) {
			if (n.type === "dir") {
				if (!n.locked) {
					dirParams.push({ slug: n.slug.split("/") });
					collectDirs(n.children);
				}
			}
		}
	}
	collectDirs(getTree());

	return [...fileParams, ...dirParams];
}

export default async function CatchAllPage({
	params,
}: {
	params: Promise<{ slug: string[] }>;
}) {
	const { slug } = await params;
	const slugStr = slug.join("/");

	const node = findNode(slugStr);
	if (!node) notFound();

	const access = checkAccess(node, undefined);
	if (!access.ok) {
		if (access.reason === "password") {
			return <PasswordGate slug={node.slug} />;
		}
		notFound();
	}

	const crumbs = getBreadcrumbs(slugStr);
	const collectionNav = buildCollectionNav();

	// ---------- Папка ----------
	if (node.type === "dir") {
		const indexFile = node.children.find(
			(c) => c.type === "file" && c.name === "index.md"
		);

		const indexNote = indexFile ? getNote(indexFile.slug) : null;
		const indexRaw = indexNote?.content?.trim() ?? "";
		const hasIndexContent = indexRaw.length > 0;

		let indexHtml = "";
		if (hasIndexContent && indexNote) {
			indexHtml = await renderMarkdown(indexNote.content, indexNote.meta.slug);
		}

		const otherChildren = node.children.filter(
			(c) =>
				!(c.type === "file" && c.name === "index.md") &&
				isVisibleInChildren(c)
		);

		const dirNav = collectionNav.get(node.slug);

		return (
			<main
				className="container"
				style={
					node.color
						? ({ "--accent": node.color } as React.CSSProperties)
						: undefined
				}
			>
				<Breadcrumbs items={crumbs} />

				<NoteNavigation
					prev={dirNav?.prev}
					next={dirNav?.next}
					order={node.order}
					variant="header"
				/>

				{node.cover && (
					<picture className="note__cover">
						{node.cover.mobile && (
							<source media="(max-width: 640px)" srcSet={node.cover.mobile} />
						)}
						<img src={node.cover.desktop ?? node.cover.mobile} alt="" />
					</picture>
				)}

				<div className="note__head">
					<h1 className="home__title">{node.title}</h1>
					<NoteActions slug={node.slug} title={node.title} />
				</div>

				{node.description && (
					<p className="note__description">{node.description}</p>
				)}

				{(node.authors.length > 0 ||
					node.date ||
					node.time ||
					node.updated ||
					node.collection) && (
						<div className="note__meta">
							{node.authors.length > 0 && (
								<span className="note__author">
									<User size={14} />
									{node.authors.map((a, i) => (
										<span key={a}>
											{i > 0 && ", "}
											<Link href={`/search?q=${encodeURIComponent(a)}`}>{a}</Link>
										</span>
									))}
								</span>
							)}
							{node.date && <span>Дата: {node.date}</span>}
							{node.time && <span>Время: {node.time}</span>}
							{node.updated && <span>Обновлено: {node.updated}</span>}
							{node.collection && (
								<span>
									Подборка:{" "}
									<Link
										href={`/collections/${encodeURIComponent(node.collection)}`}
									>
										{node.collection}
									</Link>
								</span>
							)}
						</div>
					)}

				{node.tags.length > 0 && (
					<ul className="note__tags">
						{node.tags.map((tag) => (
							<li key={tag}>
								<Link href={`/tags/${encodeURIComponent(String(tag))}`}>
									#{tag}
								</Link>
							</li>
						))}
					</ul>
				)}

				{hasIndexContent && (
					<>
						<div
							className="note__content"
							dangerouslySetInnerHTML={{ __html: indexHtml }}
						/>
						<hr className="folder-divider" />
					</>
				)}

				<NodeList nodes={otherChildren} />

				{node.backlinks === true && (
					<Backlinks backlinks={getBacklinks(node.slug)} />
				)}

				<NoteNavigation
					prev={dirNav?.prev}
					next={dirNav?.next}
					order={node.order}
					variant="footer"
				/>

				<ScrollToTop />
			</main>
		);
	}

	// ---------- Файл ----------
	const note = getNote(node.slug);
	if (!note) notFound();

	const html = await renderMarkdown(note.content, note.meta.slug);

	const nav = resolveNoteNav(note.meta, collectionNav);

	return (
		<article
			className="container note"
			style={
				note.meta.color
					? ({ "--accent": note.meta.color } as React.CSSProperties)
					: undefined
			}
		>
			<Breadcrumbs items={crumbs} />
			<NoteNavigation
				prev={nav.prev}
				next={nav.next}
				order={note.meta.order}
				variant="header"
			/>

			{note.meta.cover && (
				<picture className="note__cover">
					{note.meta.cover.mobile && (
						<source
							media="(max-width: 640px)"
							srcSet={note.meta.cover.mobile}
						/>
					)}
					<img src={note.meta.cover.desktop ?? note.meta.cover.mobile} alt="" />
				</picture>
			)}

			<div className="note__head">
				<h1 className="note__title">{note.meta.title}</h1>
				<NoteActions slug={note.meta.slug} title={note.meta.title} />
			</div>

			{note.meta.description && (
				<p className="note__description">{note.meta.description}</p>
			)}

			<div className="note__meta">
				{note.meta.authors.length > 0 && (
					<span className="note__author">
						<User size={14} />
						{note.meta.authors.map((a, i) => (
							<span key={a}>
								{i > 0 && ", "}
								<Link href={`/search?q=${encodeURIComponent(a)}`}>{a}</Link>
							</span>
						))}
					</span>
				)}
				{note.meta.date && <span>Дата: {note.meta.date}</span>}
				{note.meta.time && <span>Время: {note.meta.time}</span>}
				{note.meta.updated && <span>Обновлено: {note.meta.updated}</span>}
				{note.meta.collection && (
					<span>
						Подборка:{" "}
						<Link
							href={`/collections/${encodeURIComponent(note.meta.collection)}`}
						>
							{note.meta.collection}
						</Link>
					</span>
				)}
			</div>

			{note.meta.tags.length > 0 && (
				<ul className="note__tags">
					{note.meta.tags.map((tag) => (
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
				dangerouslySetInnerHTML={{ __html: html }}
			/>

			{note.meta.backlinks === true && (
				<Backlinks backlinks={getBacklinks(note.meta.slug)} />
			)}

			<NoteNavigation
				prev={nav.prev}
				next={nav.next}
				order={note.meta.order}
				variant="footer"
			/>

			<ScrollToTop />
		</article>
	);
}