import { getAllNotes, getNote } from "@/lib/notes";
import {
	findNode,
	getBreadcrumbs,
	getTree,
	isVisibleInChildren,
} from "@/lib/tree";
import { checkAccess } from "@/lib/access";
import { renderMarkdown } from "@/lib/markdown";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { NodeList } from "@/components/NodeList";

export async function generateStaticParams() {
	const fileParams = getAllNotes().map((n) => ({
		slug: n.slug.split("/"),
	}));

	const dirParams: { slug: string[] }[] = [];

	function collectDirs(nodes: ReturnType<typeof getTree>) {
		for (const n of nodes) {
			if (n.type === "dir") {
				dirParams.push({ slug: n.slug.split("/") });
				collectDirs(n.children);
			}
		}
	}

	collectDirs(getTree());

	return [...fileParams, ...dirParams];
}

export default async function CatchAllPage({
	params,
	searchParams,
}: {
	params: Promise<{ slug: string[] }>;
	searchParams: Promise<{ code?: string }>;
}) {
	const { slug } = await params;
	const { code } = await searchParams;
	const slugStr = slug.join("/");

	const node = findNode(slugStr);
	if (!node) notFound();

	const access = checkAccess(node, code);
	if (!access.ok) notFound();

	const crumbs = getBreadcrumbs(slugStr);

	// ---------- Папка ----------
	if (node.type === "dir") {
		const indexFile = node.children.find(
			(c) => c.type === "file" && c.name === "index.md"
		);

		let indexHtml = "";
		if (indexFile) {
			const note = getNote(indexFile.slug);
			if (note) {
				indexHtml = await renderMarkdown(note.content, note.meta.slug, code);
			}
		}

		const otherChildren = node.children.filter(
			(c) =>
				!(c.type === "file" && c.name === "index.md") &&
				isVisibleInChildren(c)
		);

		return (
			<main className="container">
				<Breadcrumbs items={crumbs} />
				<h1 className="home__title">{node.title}</h1>

				{indexFile && (
					<div
						className="note__content"
						dangerouslySetInnerHTML={{ __html: indexHtml }}
					/>
				)}

				<NodeList nodes={otherChildren} />
			</main>
		);
	}

	// ---------- Файл ----------
	const note = getNote(node.slug);
	if (!note) notFound();

	const html = await renderMarkdown(note.content, note.meta.slug, code);

	return (
		<article className="container note">
			<Breadcrumbs items={crumbs} />
			<h1 className="note__title">{note.meta.title}</h1>

			{note.meta.tags.length > 0 && (
				<ul className="note__tags">
					{note.meta.tags.map((tag) => (
						<li key={tag}>#{tag}</li>
					))}
				</ul>
			)}

			<div
				className="note__content"
				dangerouslySetInnerHTML={{ __html: html }}
			/>
		</article>
	);
}