import { Link } from "next-view-transitions";
import { FileText, Folder, Lock, User } from "lucide-react";
import {
	isVisibleInChildren,
	isVisibleInList,
	type TreeNode,
} from "@/lib/tree";
import { FavStar } from "@/components/favorites";

function visibleChildrenCount(node: TreeNode): number {
	if (node.type !== "dir") return 0;
	return node.children.filter(
		(c) =>
			!(c.type === "file" && c.name === "index.md") &&
			isVisibleInChildren(c)
	).length;
}

export function NodeList({ nodes }: { nodes: TreeNode[] }) {
	const visibleNodes = nodes.filter(isVisibleInList);

	if (visibleNodes.length === 0) {
		return <p className="empty">Пусто</p>;
	}

	return (
		<ul className="node-list">
			{visibleNodes.map((node) => (
				<li
					key={node.slug}
					className={`node-list__item${node.pinned ? " node-list__item--pinned" : ""}`}
					style={
						node.color
							? ({ "--accent": node.color } as React.CSSProperties)
							: undefined
					}
				>
					{node.cover && (
						<picture className="node-list__cover">
							{node.cover.mobile && (
								<source media="(max-width: 640px)" srcSet={node.cover.mobile} />
							)}
							<img
								src={node.cover.desktop ?? node.cover.mobile}
								alt=""
								loading="lazy"
							/>
						</picture>
					)}

					{node.type === "dir" ? (
						<>
							<Link href={`/${node.slug}`} className="node-list__dir">
								<Folder size={16} />
								{node.title}
							</Link>
							<FavStar slug={node.slug} className="node-list__fav" />
							<span className="node-list__count">
								{visibleChildrenCount(node)} эл.
							</span>
							{node.order !== undefined && (
								<span className="node-list__order">№{node.order}</span>
							)}
							{node.collection && (
								<Link
									href={`/collections/${encodeURIComponent(node.collection)}`}
									className="node-list__collection"
								>
									{node.collection}
								</Link>
							)}
							{node.authors.length > 0 && (
								<span className="note__author">
									<User size={14} />
									{node.authors.map((a, i) => (
										<span key={a}>
											{i > 0 && ", "}
											<Link href={`/search?q=${encodeURIComponent(a)}`}>
												{a}
											</Link>
										</span>
									))}
								</span>
							)}
							{node.tags.length > 0 && (
								<span className="node-list__tags">
									{node.tags.map((t, i) => (
										<span key={t}>
											{i > 0 && " "}
											<Link
												href={`/tags/${encodeURIComponent(String(t))}`}
												className="node-list__tag-link"
											>
												#{t}
											</Link>
										</span>
									))}
								</span>
							)}
							{node.description && (
								<span className="node-list__desc">{node.description}</span>
							)}
						</>
					) : (
						<>
							<Link href={`/${node.slug}`} className="node-list__file">
								{node.password && (
									<Lock
										size={14}
										className="node-list__lock"
										aria-label="Защищено паролем"
									/>
								)}
								<FileText size={16} />
								{node.title}
							</Link>
							<FavStar slug={node.slug} className="node-list__fav" />
							{node.order !== undefined && (
								<span className="node-list__order">№{node.order}</span>
							)}
							{node.collection && (
								<Link
									href={`/collections/${encodeURIComponent(node.collection)}`}
									className="node-list__collection"
								>
									{node.collection}
								</Link>
							)}
							{node.authors.length > 0 && (
								<span className="note__author">
									<User size={14} />
									{node.authors.map((a, i) => (
										<span key={a}>
											{i > 0 && ", "}
											<Link href={`/search?q=${encodeURIComponent(a)}`}>
												{a}
											</Link>
										</span>
									))}
								</span>
							)}
							{node.tags.length > 0 && (
								<span className="node-list__tags">
									{node.tags.map((t, i) => (
										<span key={t}>
											{i > 0 && " "}
											<Link
												href={`/tags/${encodeURIComponent(String(t))}`}
												className="node-list__tag-link"
											>
												#{t}
											</Link>
										</span>
									))}
								</span>
							)}
							{node.description && (
								<span className="node-list__desc">{node.description}</span>
							)}
						</>
					)}
				</li>
			))}
		</ul>
	);
}