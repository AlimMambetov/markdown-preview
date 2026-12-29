import { getAllNotes } from "@/lib/notes";
import {
	getTree,
	isVisibleInChildren,
	type DirNode,
	type TreeNode,
} from "@/lib/tree";
import { NodeList } from "@/components/lists";
import { Link } from "next-view-transitions";
import { notFound } from "next/navigation";
import { FileText, Lock } from "lucide-react";

function findBookRoot(name: string): DirNode | null {
	function walk(nodes: TreeNode[]): DirNode | null {
		for (const n of nodes) {
			if (n.type === "dir") {
				if (n.isCollectionRoot && n.collection === name) return n;
				const found = walk(n.children);
				if (found) return found;
			}
		}
		return null;
	}
	return walk(getTree());
}

export async function generateStaticParams() {
	const notes = getAllNotes();
	const collections = new Set<string>();
	for (const n of notes) {
		if (n.collection && !n.locked && n.visible !== false)
			collections.add(n.collection);
	}

	function collectBookNames(nodes: TreeNode[]) {
		for (const n of nodes) {
			if (n.type === "dir") {
				if (n.isCollectionRoot && n.collection) {
					collections.add(n.collection);
				}
				collectBookNames(n.children);
			}
		}
	}
	collectBookNames(getTree());

	return Array.from(collections).map((name) => ({ name }));
}

export default async function CollectionPage({
	params,
}: {
	params: Promise<{ name: string }>;
}) {
	const { name } = await params;
	const decoded = decodeURIComponent(name);

	const bookRoot = findBookRoot(decoded);

	if (bookRoot) {
		const children = bookRoot.children.filter(
			(c) =>
				!(c.type === "file" && c.name === "index.md") &&
				isVisibleInChildren(c)
		);

		return (
			<main className="container">
				<h1 className="home__title">{decoded}</h1>
				<NodeList nodes={children} />
			</main>
		);
	}

	const notes = getAllNotes()
		.filter(
			(n) =>
				n.collection === decoded && !n.locked && n.visible !== false
		)
		.sort((a, b) => {
			if (a.order !== undefined && b.order !== undefined)
				return a.order - b.order;
			if (a.order !== undefined) return -1;
			if (b.order !== undefined) return 1;
			return a.title.localeCompare(b.title, "ru");
		});

	if (notes.length === 0) notFound();

	return (
		<main className="container">
			<h1 className="home__title">{decoded}</h1>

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
						{n.order !== undefined && (
							<span className="node-list__order">№{n.order}</span>
						)}
						{n.tags.length > 0 && (
							<span className="node-list__tags">
								{n.tags.map((t) => `#${t}`).join(" ")}
							</span>
						)}
						{n.description && (
							<span className="node-list__desc">{n.description}</span>
						)}
					</li>
				))}
			</ul>
		</main>
	);
}