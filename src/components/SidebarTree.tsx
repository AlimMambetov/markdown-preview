"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, FileText, Folder, Lock, Star } from "lucide-react";
import type { TreeNode } from "@/lib/tree";
import { useFavoriteSlugs } from "@/lib/useFavorites";
import { isTreeOpen, setTreeOpen } from "@/lib/sidebarTreeState";

function TreeNodeItem({
	node,
	depth,
	favs,
}: {
	node: TreeNode;
	depth: number;
	favs: Set<string>;
}) {
	const [open, setOpen] = useState(depth === 0);
	const [ready, setReady] = useState(false);
	const fav = favs.has(node.slug);

	useEffect(() => {
		if (node.type !== "dir") return;
		const saved = isTreeOpen(node.slug, depth === 0);
		setOpen(saved);
		setReady(true);
	}, [node.slug, node.type, depth]);

	const toggle = () => {
		const next = !open;
		setOpen(next);
		if (node.type === "dir") setTreeOpen(node.slug, next);
	};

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
					{fav && <Star size={12} className="sidebar-tree__fav" fill="currentColor" />}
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
					onClick={toggle}
					aria-expanded={open}
					aria-label={open ? "Свернуть" : "Развернуть"}
					disabled={!hasChildren}
				>
					<ChevronRight size={14} />
				</button>
				<Link href={`/${node.slug}`} className="sidebar-tree__link">
					<Folder size={14} />
					{node.title}
					{fav && <Star size={12} className="sidebar-tree__fav" fill="currentColor" />}
				</Link>
			</div>

			{hasChildren && ready && (
				<div
					className={`sidebar-tree__collapse${open ? " sidebar-tree__collapse--open" : ""}`}
				>
					<div className="sidebar-tree__collapse-inner">
						<ul className="sidebar-tree__children">
							{node.children.map((child) => (
								<TreeNodeItem
									key={child.slug}
									node={child}
									depth={depth + 1}
									favs={favs}
								/>
							))}
						</ul>
					</div>
				</div>
			)}

			{hasChildren && !ready && (
				<div
					className={`sidebar-tree__collapse${open ? " sidebar-tree__collapse--open" : ""}`}
				>
					<div className="sidebar-tree__collapse-inner">
						<ul className="sidebar-tree__children">
							{node.children.map((child) => (
								<TreeNodeItem
									key={child.slug}
									node={child}
									depth={depth + 1}
									favs={favs}
								/>
							))}
						</ul>
					</div>
				</div>
			)}
		</li>
	);
}

export function SidebarTree({ nodes }: { nodes: TreeNode[] }) {
	const favs = useFavoriteSlugs();

	if (nodes.length === 0) {
		return <p className="sidebar-tree__empty">Пусто</p>;
	}
	return (
		<ul className="sidebar-tree">
			{nodes.map((node) => (
				<TreeNodeItem key={node.slug} node={node} depth={0} favs={favs} />
			))}
		</ul>
	);
}