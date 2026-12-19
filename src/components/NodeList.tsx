import Link from "next/link";
import { isVisibleInList, type TreeNode } from "@/lib/tree";

export function NodeList({ nodes }: { nodes: TreeNode[] }) {
	const visibleNodes = nodes.filter(isVisibleInList);

	if (visibleNodes.length === 0) {
		return <p className="empty">Пусто</p>;
	}

	return (
		<ul className="node-list">
			{visibleNodes.map((node) => (
				<li key={node.slug} className="node-list__item">
					{node.type === "dir" ? (
						<Link href={`/${node.slug}`} className="node-list__dir">
							📁 {node.title}
						</Link>
					) : (
						<>
							<Link href={`/${node.slug}`} className="node-list__file">
								📄 {node.title}
							</Link>
							{node.tags.length > 0 && (
								<span className="node-list__tags">
									{node.tags.map((t) => `#${t}`).join(" ")}
								</span>
							)}
						</>
					)}
				</li>
			))}
		</ul>
	);
}