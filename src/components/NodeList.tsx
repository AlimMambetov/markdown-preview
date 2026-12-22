import Link from "next/link";
import { FileText, Folder } from "lucide-react";
import { isVisibleInList, type TreeNode } from "@/lib/tree";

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
							<span className="node-list__count">
								{node.children.length} эл.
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
							{node.description && (
								<span className="node-list__desc">{node.description}</span>
							)}
						</>
					) : (
						<>
							<Link href={`/${node.slug}`} className="node-list__file">
								<FileText size={16} />
								{node.title}
							</Link>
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