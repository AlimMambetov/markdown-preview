"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, FileText, Folder, Lock } from "lucide-react";
import type { TreeNode } from "@/lib/tree";

function TreeNodeItem({
	node,
	depth,
}: {
	node: TreeNode;
	depth: number;
}) {
	const [open, setOpen] = useState(depth === 0);

	if (node.type === "file") {
		return (
			<li className="sidebar-tree__item">
				<Link
					href={`/${node.slug}`}
					className="sidebar-tree__link sidebar-tree__link--file"
					style={{ paddingLeft: `${depth * 0.9 + 0.6}rem` }}
				>
					{node.password && (
						<Lock size={12} className="sidebar-tree__lock" aria-label="Защищено паролем" />
					)}
					<FileText size={14} />
					{node.title}
				</Link>
			</li>
		);
	}

	const hasChildren = node.children.length > 0;

	return (
		<li className="sidebar-tree__item">
			<div
				className="sidebar-tree__row"
				style={{ paddingLeft: `${depth * 0.9 + 0.3}rem` }}
			>
				<button
					type="button"
					className={`sidebar-tree__toggle${open ? " sidebar-tree__toggle--open" : ""}`}
					onClick={() => setOpen((v) => !v)}
					aria-expanded={open}
					aria-label={open ? "Свернуть" : "Развернуть"}
					disabled={!hasChildren}
				>
					<ChevronRight size={14} />
				</button>
				<Link href={`/${node.slug}`} className="sidebar-tree__link">
					<Folder size={14} />
					{node.title}
				</Link>
			</div>

			{hasChildren && (
				<div
					className={`sidebar-tree__collapse${open ? " sidebar-tree__collapse--open" : ""}`}
				>
					<div className="sidebar-tree__collapse-inner">
						<ul className="sidebar-tree__children">
							{node.children.map((child) => (
								<TreeNodeItem key={child.slug} node={child} depth={depth + 1} />
							))}
						</ul>
					</div>
				</div>
			)}
		</li>
	);
}

export function SidebarTree({ nodes }: { nodes: TreeNode[] }) {
	if (nodes.length === 0) {
		return <p className="sidebar-tree__empty">Пусто</p>;
	}
	return (
		<ul className="sidebar-tree">
			{nodes.map((node) => (
				<TreeNodeItem key={node.slug} node={node} depth={0} />
			))}
		</ul>
	);
}